import asyncio
import os
import re
import uuid
import logging
import secrets
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Optional, List

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, File, UploadFile, Response
import requests
from starlette.concurrency import run_in_threadpool
from storage import APP_NAME, get_object, put_object
from catalog import CATALOG_INDEXES, build_catalog_router, seed_catalog
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, field_validator
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
ADMIN_PHONES = {p.strip() for p in os.environ.get('ADMIN_PHONES', '').split(',') if p.strip()}

INDEXES: dict[str, list[IndexModel]] = {
    "otps": [IndexModel([("phone", ASCENDING)], name="phone", unique=True)],
    "sessions": [IndexModel([("token", ASCENDING)], name="token", unique=True)],
    "users": [IndexModel([("phone", ASCENDING)], name="phone", unique=True)],
    "reviews": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("status", ASCENDING), ("created_at", DESCENDING)], name="status_created"),
        IndexModel([("user_phone", ASCENDING)], name="user_phone"),
    ],
    "wallet_selections": [IndexModel([("user_phone", ASCENDING), ("created_at", DESCENDING)], name="user_created")],
    "wallet_cashback": [IndexModel([("user_phone", ASCENDING), ("created_at", DESCENDING)], name="user_created")],
    "giftcard_orders": [IndexModel([("user_phone", ASCENDING), ("created_at", DESCENDING)], name="user_created")],
    "brand_logos": [IndexModel([("brand_key", ASCENDING), ("created_at", DESCENDING)], name="brand_created")],
    "order_claims": [IndexModel([("user_phone", ASCENDING), ("created_at", DESCENDING)], name="user_created")],
}


async def ensure_indexes() -> None:
    for collection, models in {**INDEXES, **CATALOG_INDEXES}.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


SEED_REVIEWS = [
    {"name": "Ananya Sharma", "city": "Bengaluru", "store": "Myntra", "rating": 5, "savings": "₹820 saved on a festive haul",
     "comment": "Bought an 8% off gift card and the cashback still tracked on top. I finally saw my real price before paying."},
    {"name": "Rahul Venkatesh", "city": "Chennai", "store": "Croma", "rating": 5, "savings": "₹2,150 saved on a refrigerator",
     "comment": "Big purchases are where this matters. The upfront gift card cut plus cashback felt like a proper discount, not a gimmick."},
    {"name": "Pooja Mehta", "city": "Mumbai", "store": "Swiggy", "rating": 4, "savings": "₹340 saved on a family dinner",
     "comment": "No juggling ten tabs or hunting for codes that expired yesterday. One screen showed exactly what I would save."},
    {"name": "Imran Qureshi", "city": "Hyderabad", "store": "BigBasket", "rating": 5, "savings": "₹410 saved on monthly groceries",
     "comment": "Monthly groceries are the same every time, so a steady 6–7% back adds up. My mother now asks me to check YuktiCart first."},
]


async def seed_reviews():
    if await db.reviews.count_documents({"seed": True}) == 0:
        now = datetime.now(timezone.utc)
        docs = [{**r, "id": str(uuid.uuid4()), "status": "approved", "seed": True, "user_phone": None,
                 "created_at": (now - timedelta(days=i + 2)).isoformat()} for i, r in enumerate(SEED_REVIEWS)]
        await db.reviews.insert_many(docs)


app = FastAPI()
api = APIRouter(prefix="/api")


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def clean(doc):
    doc.pop("_id", None)
    return doc


# ---------- Auth (demo OTP) ----------
class OtpRequest(BaseModel):
    phone: str

    @field_validator("phone")
    @classmethod
    def valid_phone(cls, v):
        v = re.sub(r"\D", "", v)
        if not re.fullmatch(r"[6-9]\d{9}", v):
            raise ValueError("Enter a valid 10-digit Indian mobile number")
        return v


class OtpVerify(OtpRequest):
    otp: str


async def session_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Sign in required")
    session = await db.sessions.find_one({"token": authorization[7:]})
    if not session:
        raise HTTPException(401, "Session expired, please sign in again")
    user = await db.users.find_one({"phone": session["phone"]}, {"_id": 0})
    if not user:
        raise HTTPException(401, "Sign in required")
    user["is_admin"] = user["phone"] in ADMIN_PHONES
    return user


async def current_user(user=Depends(session_user)):
    if not user.get("signup_completed_at"):
        raise HTTPException(403, "Please complete sign-up first")
    return user


async def admin_user(user=Depends(current_user)):
    if not user["is_admin"]:
        raise HTTPException(403, "Admin only")
    return user


@api.post("/auth/otp/request")
async def request_otp(body: OtpRequest):
    otp = f"{secrets.randbelow(10000):04d}"
    await db.otps.update_one({"phone": body.phone}, {"$set": {"otp": otp, "attempts": 0, "created_at": now_iso()}}, upsert=True)
    return {"phone": body.phone, "demo_otp": otp}


def card_code():
    return " ".join(f"{secrets.randbelow(10000):04d}" for _ in range(4))


async def seed_giftcard_orders(phone: str):
    now = datetime.now(timezone.utc)
    orders = [
        {"brand": "Myntra", "face_value": 2000, "paid": 1840, "discount_pct": 8, "cashback": 92, "status": "Delivered",
         "card_number": card_code(), "pin": f"{secrets.randbelow(1000000):06d}", "valid_till": (now + timedelta(days=365)).date().isoformat()},
        {"brand": "Nykaa", "face_value": 1000, "paid": 930, "discount_pct": 7, "cashback": 47, "status": "Issuing at launch",
         "card_number": None, "pin": None, "valid_till": None},
    ]
    await db.giftcard_orders.insert_many([{**o, "id": str(uuid.uuid4()), "order_ref": f"YC-GC-{secrets.randbelow(900000) + 100000}",
                                           "user_phone": phone, "preview": True, "created_at": (now - timedelta(days=i + 1)).isoformat()}
                                          for i, o in enumerate(orders)])


async def seed_wallet(phone: str):
    now = datetime.now(timezone.utc)
    entries = [
        {"store": "Myntra", "amount": 92, "status": "Pending", "note": "Preview: tracked from a sample order"},
        {"store": "BigBasket", "amount": 45, "status": "Confirmed", "note": "Preview: sample confirmed cashback"},
    ]
    await db.wallet_cashback.insert_many([{**e, "id": str(uuid.uuid4()), "user_phone": phone, "preview": True,
                                           "created_at": (now - timedelta(days=i + 1)).isoformat()} for i, e in enumerate(entries)])


@api.post("/auth/otp/verify")
async def verify_otp(body: OtpVerify):
    rec = await db.otps.find_one({"phone": body.phone})
    if not rec or datetime.fromisoformat(rec["created_at"]) < datetime.now(timezone.utc) - timedelta(minutes=10) \
            or rec.get("attempts", 0) >= 5:
        raise HTTPException(400, "Code expired, please request a new OTP")
    if rec["otp"] != body.otp.strip():
        await db.otps.update_one({"phone": body.phone}, {"$inc": {"attempts": 1}})
        raise HTTPException(400, "Incorrect OTP, please try again")
    await db.otps.delete_one({"phone": body.phone})
    existing = await db.users.find_one({"phone": body.phone})
    if not existing:
        await db.users.insert_one({"phone": body.phone, "created_at": now_iso()})
        await seed_wallet(body.phone)
    token = secrets.token_urlsafe(32)
    await db.sessions.insert_one({"token": token, "phone": body.phone, "created_at": now_iso()})
    user = await db.users.find_one({"phone": body.phone}, {"_id": 0})
    return {"token": token, "user": user_out(user)}


PROFILE_FIELDS = ("name", "email", "city", "upi_id", "gender", "referral_code")
GENDERS = ("Female", "Male", "Other", "Prefer not to say")


def user_out(user):
    return {"phone": user["phone"], "is_admin": user["phone"] in ADMIN_PHONES,
            **{k: user.get(k, "") for k in PROFILE_FIELDS}, "age": user.get("age"),
            "profile_complete": bool(user.get("signup_completed_at")), "created_at": user.get("created_at")}


def check_email(v):
    v = (v or "").strip()
    if v and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", v):
        raise ValueError("Enter a valid email address")
    return v


def check_gender(v):
    if v is not None and v not in GENDERS:
        raise ValueError("Choose a gender option")
    return v


class SignupIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    email: str = Field(max_length=120)
    age: int
    gender: str
    referral_code: Optional[str] = Field(default="", max_length=20)

    @field_validator("email")
    @classmethod
    def valid_email(cls, v):
        if not (v or "").strip():
            raise ValueError("Enter a valid email address")
        return check_email(v)

    @field_validator("gender")
    @classmethod
    def valid_gender(cls, v):
        return check_gender(v)

    @field_validator("age")
    @classmethod
    def valid_age(cls, v):
        if not 13 <= v <= 100:
            raise ValueError("Age must be between 13 and 100")
        return v

    @field_validator("referral_code")
    @classmethod
    def valid_ref(cls, v):
        v = (v or "").strip().upper()
        if v and not re.fullmatch(r"[A-Z0-9]{4,20}", v):
            raise ValueError("Referral code should be 4-20 letters or numbers")
        return v


class ProfileIn(BaseModel):
    name: Optional[str] = Field(default=None, max_length=60)
    email: Optional[str] = Field(default=None, max_length=120)
    city: Optional[str] = Field(default=None, max_length=60)
    upi_id: Optional[str] = Field(default=None, max_length=60)
    age: Optional[int] = Field(default=None, ge=13, le=100)
    gender: Optional[str] = None

    @field_validator("email")
    @classmethod
    def valid_email(cls, v):
        return check_email(v)

    @field_validator("gender")
    @classmethod
    def valid_gender(cls, v):
        return check_gender(v)

    @field_validator("upi_id")
    @classmethod
    def valid_upi(cls, v):
        v = (v or "").strip()
        if v and not re.fullmatch(r"[\w.\-]{2,}@[a-zA-Z]{2,}", v):
            raise ValueError("Enter a valid UPI ID, e.g. name@okaxis")
        return v


@api.get("/auth/me")
async def me(user=Depends(session_user)):
    return user_out(user)


@api.post("/auth/signup")
async def complete_signup(body: SignupIn, user=Depends(session_user)):
    if user.get("signup_completed_at"):
        raise HTTPException(400, "Sign-up already completed")
    data = {**body.model_dump(), "name": body.name.strip(), "signup_completed_at": now_iso()}
    await db.users.update_one({"phone": user["phone"]}, {"$set": data})
    return user_out({**user, **data})


@api.put("/profile")
async def update_profile(body: ProfileIn, user=Depends(current_user)):
    data = {k: v if k == "age" else (v or "").strip() for k, v in body.model_dump(exclude_unset=True).items()}
    await db.users.update_one({"phone": user["phone"]}, {"$set": {**data, "updated_at": now_iso()}})
    return user_out({**user, **data})


@api.post("/auth/logout")
async def logout(authorization: Optional[str] = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        await db.sessions.delete_one({"token": authorization[7:]})
    return {"ok": True}


# ---------- Reviews ----------
class ReviewIn(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    city: str = Field(default="", max_length=60)
    store: str = Field(min_length=1, max_length=60)
    rating: int = Field(ge=1, le=5)
    savings: str = Field(default="", max_length=80)
    comment: str = Field(min_length=10, max_length=600)


@api.get("/reviews")
async def list_reviews():
    docs = await db.reviews.find({"status": "approved"}, {"_id": 0, "user_phone": 0}).sort("created_at", -1).to_list(100)
    return docs


@api.get("/reviews/mine")
async def my_reviews(user=Depends(current_user)):
    return await db.reviews.find({"user_phone": user["phone"]}, {"_id": 0}).sort("created_at", -1).to_list(50)


@api.post("/reviews")
async def create_review(body: ReviewIn, user=Depends(current_user)):
    doc = {**body.model_dump(), "id": str(uuid.uuid4()), "status": "pending", "seed": False,
           "user_phone": user["phone"], "created_at": now_iso()}
    await db.reviews.insert_one(doc)
    return clean(doc)


@api.get("/admin/reviews")
async def admin_reviews(status: str = "pending", user=Depends(admin_user)):
    return await db.reviews.find({"status": status}, {"_id": 0}).sort("created_at", -1).to_list(200)


@api.post("/admin/reviews/{review_id}/{action}")
async def moderate_review(review_id: str, action: str, user=Depends(admin_user)):
    if action not in ("approve", "reject"):
        raise HTTPException(400, "Unknown action")
    status = "approved" if action == "approve" else "rejected"
    res = await db.reviews.update_one({"id": review_id}, {"$set": {"status": status, "moderated_at": now_iso()}})
    if res.matched_count == 0:
        raise HTTPException(404, "Review not found")
    return {"id": review_id, "status": status}


# ---------- Wallet ----------
class SelectionIn(BaseModel):
    brand: str = Field(min_length=1, max_length=60)
    face_value: int = Field(gt=0, le=100000)
    discount_pct: float = Field(ge=0, le=50)
    cashback_pct: float = Field(ge=0, le=50)
    stackable: bool = True


class OrderClaimIn(BaseModel):
    store: str = Field(min_length=1, max_length=60)
    order_id: str = Field(min_length=4, max_length=60)
    amount: float = Field(gt=0, le=1000000)


@api.get("/wallet")
async def wallet(user=Depends(current_user)):
    q = {"user_phone": user["phone"]}
    proj = {"_id": 0, "user_phone": 0}
    cashback = await db.wallet_cashback.find(q, proj).sort("created_at", -1).to_list(200)
    selections = await db.wallet_selections.find(q, proj).sort("created_at", -1).to_list(200)
    claims = await db.order_claims.find(q, proj).sort("created_at", -1).to_list(200)
    if not user.get("gc_seeded"):
        claim = await db.users.update_one({"phone": user["phone"], "gc_seeded": {"$ne": True}}, {"$set": {"gc_seeded": True}})
        if claim.modified_count == 1:
            await seed_giftcard_orders(user["phone"])
    orders = await db.giftcard_orders.find(q, proj).sort("created_at", -1).to_list(200)
    pending = sum(c["amount"] for c in cashback if c["status"] == "Pending")
    confirmed = sum(c["amount"] for c in cashback if c["status"] == "Confirmed")
    return {"pending_total": round(pending, 2), "confirmed_total": round(confirmed, 2),
            "cashback": cashback, "selections": selections, "order_claims": claims, "giftcard_orders": orders}


@api.post("/wallet/selections")
async def add_selection(body: SelectionIn, user=Depends(current_user)):
    pay = body.face_value * (1 - body.discount_pct / 100)
    cb = round(pay * body.cashback_pct / 100, 2) if body.stackable else 0
    doc = {**body.model_dump(), "id": str(uuid.uuid4()), "user_phone": user["phone"], "you_pay": round(pay, 2),
           "est_cashback": cb, "status": "Saved · Pre-live", "created_at": now_iso()}
    await db.wallet_selections.insert_one(doc)
    doc.pop("user_phone")
    return clean(doc)


@api.delete("/wallet/selections/{sel_id}")
async def delete_selection(sel_id: str, user=Depends(current_user)):
    res = await db.wallet_selections.delete_one({"id": sel_id, "user_phone": user["phone"]})
    if res.deleted_count == 0:
        raise HTTPException(404, "Selection not found")
    return {"ok": True}


@api.post("/wallet/order-claims")
async def add_claim(body: OrderClaimIn, user=Depends(current_user)):
    doc = {**body.model_dump(), "id": str(uuid.uuid4()), "user_phone": user["phone"],
           "status": "Under review", "created_at": now_iso()}
    await db.order_claims.insert_one(doc)
    doc.pop("user_phone")
    return clean(doc)



LOGO_TYPES = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp"}
LOGO_MAX_BYTES = 2 * 1024 * 1024
SPOTLIGHT_KEYS = {"emergent", "sbi", "timesprime", "zet", "swiggy", "myntra"}
MAGIC = {"png": (b"\x89PNG",), "jpg": (b"\xff\xd8\xff",), "webp": (b"RIFF",)}


def storage_error(exc: Exception) -> HTTPException:
    code = getattr(getattr(exc, "response", None), "status_code", None)
    msg = {402: "Storage is out of credits, try again later", 439: "Storage quota reached",
           403: "File storage is turned off for this account"}.get(code, "Could not reach file storage, try again")
    return HTTPException(503, msg)


@api.get("/brand-logos")
async def list_brand_logos():
    latest = {}
    async for d in db.brand_logos.find({"is_deleted": False}, {"_id": 0}).sort("created_at", ASCENDING):
        latest[d["brand_key"]] = d["id"]
    return latest


@api.get("/brand-logos/{brand_key}")
async def get_brand_logo(brand_key: str):
    rec = await db.brand_logos.find_one({"brand_key": brand_key, "is_deleted": False}, {"_id": 0}, sort=[("created_at", DESCENDING)])
    if not rec:
        raise HTTPException(404, "No logo uploaded")
    try:
        data, _ = await run_in_threadpool(get_object, rec["storage_path"])
    except (requests.RequestException, RuntimeError) as exc:
        raise storage_error(exc)
    return Response(content=data, media_type=rec["content_type"], headers={"Cache-Control": "public, max-age=86400"})


@api.post("/admin/brand-logos/{brand_key}")
async def upload_brand_logo(brand_key: str, file: UploadFile = File(...), user=Depends(admin_user)):
    if brand_key not in SPOTLIGHT_KEYS:
        raise HTTPException(400, "Invalid brand")
    ext = LOGO_TYPES.get(file.content_type or "")
    if not ext:
        raise HTTPException(400, "Upload a PNG, JPG or WEBP image")
    data = await file.read()
    if len(data) > LOGO_MAX_BYTES:
        raise HTTPException(413, "Logo must be under 2 MB")
    if not data.startswith(MAGIC[ext]) or (ext == "webp" and data[8:12] != b"WEBP"):
        raise HTTPException(400, "Upload a PNG, JPG or WEBP image")
    try:
        result = await run_in_threadpool(put_object, f"{APP_NAME}/brand-logos/{brand_key}/{uuid.uuid4()}.{ext}", data, file.content_type)
    except (requests.RequestException, RuntimeError) as exc:
        raise storage_error(exc)
    rec = {"id": str(uuid.uuid4()), "brand_key": brand_key, "owner_id": user["phone"], "storage_path": result["path"],
           "original_filename": file.filename, "content_type": file.content_type, "size": result.get("size", len(data)),
           "is_deleted": False, "created_at": now_iso()}
    await db.brand_logos.update_many({"brand_key": brand_key, "is_deleted": False}, {"$set": {"is_deleted": True}})
    await db.brand_logos.insert_one(rec.copy())
    return {"brand_key": brand_key, "id": rec["id"]}


app.include_router(api)
app.include_router(build_catalog_router(db, admin_user))

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_reviews()
    await seed_catalog(db)


@app.on_event("shutdown")
async def shutdown():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
