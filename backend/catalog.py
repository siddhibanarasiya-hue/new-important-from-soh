import json
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional, List

import requests
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from pydantic import BaseModel, Field, field_validator
from pymongo import ASCENDING, IndexModel
from starlette.concurrency import run_in_threadpool

from storage import APP_NAME, get_object, put_object

MEDIA_TYPES = {"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg"}
MEDIA_MAX_BYTES = 2 * 1024 * 1024
MEDIA_PREFIX = "/api/media/"
SVG_BLOCK = re.compile(rb"<script|<foreignobject|<iframe|<embed|<object|<!entity|<use[\s/>]|@import|javascript:|data:|xlink:href|[\s/\"']on[a-z]+\s*=", re.I)
BRAND_CATEGORIES = ("Beauty", "Clothing", "Finance", "Electronics", "Groceries", "Fashion", "Healthcare", "Other")

CATALOG_INDEXES = {
    "brands": [IndexModel([("slug", ASCENDING)], name="slug", unique=True)],
    "categories": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
    "banners": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
    "spotlight": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
    "media": [IndexModel([("storage_path", ASCENDING)], name="storage_path", unique=True)],
}

SEED_CATEGORIES = [
    ("most-loved", "Most Loved", "Top picks shoppers save on most"),
    ("beauty", "Beauty", "Skincare, makeup & more"),
    ("fashion", "Fashion", "Clothes, shoes & accessories"),
    ("health-personal-care", "Health & Personal Care", "Medicines, wellness & self-care"),
    ("grocery", "Grocery", "Daily needs, delivered"),
    ("electronics", "Electronics", "Phones, laptops & appliances"),
    ("finance-credit-cards", "Finance & Credit Cards", "Card offers like SBI Cashback & Zet"),
]

SEED_BANNERS = [
    ("hero", "Best savings path, calculated", "Find the best savings path. Every rupee matters.",
     "YuktiCart compares gift card discounts and cashback, then calculates the path that gives you the highest saving, before you pay.", "How it works"),
    ("spotlight", "Brand Spotlight", "Top deals right now", "Partner offers and the biggest stacked savings, in one place.", ""),
    ("categories", "Categories", "Shop by category", "", ""),
    ("brands", "Brands", "Brands you already shop", "Open any brand to see its gift card values, cashback and your real price.", "View all"),
    ("how-it-works", "How YuktiCart works", "Pay less upfront, get more back later",
     "One loop, five steps. Hover the orbit, tap a step, or let it play. The receipt on the right builds up as you go.", ""),
    ("wallet", "", "Your savings, all in one place",
     "See pending and confirmed cashback, saved gift card picks and Order ID claims.", "Open Wallet"),
    ("why-we-built", "Why we built YuktiCart", "Every rupee has a story behind it.",
     "YuktiCart puts the smart way in one place: a discounted gift card, cashback on top, and your real price shown clearly before you pay.", ""),
    ("reviews", "Kind words", "In Our Shoppers' Words", "", "Leave a review"),
]
HOME_BRANDS = ["amazon", "flipkart", "myntra", "nykaa", "ajio", "swiggy", "croma", "emergent", "bigbasket", "bookmyshow"]
SPOTLIGHT_THEMES = ("mint", "peach", "mist")
SEED_SPOTLIGHT = [
    ("emergent", "Emergent", "100%", "cashback", "On Emergent, when you go via YuktiCart", "Partner offer", "mint", "/brands/emergent", ""),
    ("sbi", "SBI Cashback Card", "₹1,200", "cashback", "When you get and use an SBI Cashback Card", "Card offer", "peach", "", ""),
    ("timesprime", "TimesPrime", "₹400", "cashback", "On a TimesPrime membership", "Membership", "mist", "/brands/timesprime", ""),
    ("zet", "Zet FD-based Credit Card", "Flat ₹2,500", "cashback", "On FD funding above ₹50,000", "Card offer", "mint", "", ""),
    ("swiggy", "Swiggy", "", "saved", "", "Stackable", "peach", "/brands/swiggy", "swiggy"),
    ("myntra", "Myntra", "", "saved", "", "Stackable", "mist", "/brands/myntra", "myntra"),
]


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def check_image_url(v):
    v = (v or "").strip()
    if v and not (v.startswith(MEDIA_PREFIX) or v.startswith("/api/brand-logos/") or re.fullmatch(r"https://[^\s\"'<>]+", v)):
        raise ValueError("Image must be an uploaded file or an https:// link")
    return v


def check_link(v):
    v = (v or "").strip()
    if v and not (re.fullmatch(r"/(?!/)[A-Za-z0-9/_\-?=&#.]*", v) or re.fullmatch(r"https://[^\s\"'<>]+", v)):
        raise ValueError("Button link must be a site path like /brands/swiggy or an https:// link")
    return v


class BrandUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=60)
    category: Optional[str] = None
    gift_card_discount_pct: Optional[float] = Field(default=None, ge=0, le=50)
    cashback_pct: Optional[float] = Field(default=None, ge=0, le=50)
    stackable: Optional[bool] = None
    active: Optional[bool] = None
    featured: Optional[bool] = None
    image_fit: Optional[str] = None
    trackier_url: Optional[str] = Field(default=None, max_length=1000)
    logo_url: Optional[str] = Field(default=None, max_length=1000)
    gift_card_art_url: Optional[str] = Field(default=None, max_length=1000)

    @field_validator("category")
    @classmethod
    def valid_category(cls, v):
        if v is not None and v not in BRAND_CATEGORIES:
            raise ValueError("Choose a valid category")
        return v

    @field_validator("image_fit")
    @classmethod
    def valid_fit(cls, v):
        if v is not None and v not in ("cover", "contain"):
            raise ValueError("Image fit must be cover or contain")
        return v

    @field_validator("trackier_url")
    @classmethod
    def valid_trackier(cls, v):
        v = (v or "").strip()
        if v and not re.fullmatch(r"https://[^\s\"'<>]+", v):
            raise ValueError("Tracking link must start with https://")
        return v

    @field_validator("logo_url", "gift_card_art_url")
    @classmethod
    def valid_images(cls, v):
        return check_image_url(v)


class BrandCreate(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    category: str
    gift_card_discount_pct: float = Field(ge=0, le=50)
    cashback_pct: float = Field(ge=0, le=50)
    stackable: bool = True

    @field_validator("category")
    @classmethod
    def valid_category(cls, v):
        if v not in BRAND_CATEGORIES:
            raise ValueError("Choose a valid category")
        return v


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:40]


class ContentUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    title: Optional[str] = Field(default=None, max_length=200)
    overline: Optional[str] = Field(default=None, max_length=60)
    button_label: Optional[str] = Field(default=None, max_length=40)
    subtitle: Optional[str] = Field(default=None, max_length=400)
    image_url: Optional[str] = Field(default=None, max_length=1000)
    active: Optional[bool] = None
    order: Optional[int] = Field(default=None, ge=0, le=100)

    @field_validator("image_url")
    @classmethod
    def valid_image(cls, v):
        return check_image_url(v)


class SpotlightIn(BaseModel):
    partner: Optional[str] = Field(default=None, min_length=1, max_length=60)
    value: Optional[str] = Field(default=None, max_length=20)
    unit: Optional[str] = Field(default=None, max_length=20)
    line: Optional[str] = Field(default=None, max_length=140)
    tag: Optional[str] = Field(default=None, max_length=30)
    theme: Optional[str] = None
    logo_url: Optional[str] = Field(default=None, max_length=1000)
    image_url: Optional[str] = Field(default=None, max_length=1000)
    button_label: Optional[str] = Field(default=None, max_length=30)
    button_link: Optional[str] = Field(default=None, max_length=500)
    brand_slug: Optional[str] = Field(default=None, max_length=40)
    image_only: Optional[bool] = None
    active: Optional[bool] = None
    order: Optional[int] = Field(default=None, ge=0, le=100)

    @field_validator("theme")
    @classmethod
    def valid_theme(cls, v):
        if v is not None and v not in SPOTLIGHT_THEMES:
            raise ValueError("Choose a valid colour theme")
        return v

    @field_validator("logo_url", "image_url")
    @classmethod
    def valid_images(cls, v):
        return check_image_url(v)

    @field_validator("button_link")
    @classmethod
    def valid_link(cls, v):
        return check_link(v)


def sniff_ok(ext: str, data: bytes) -> bool:
    if ext == "png":
        return data.startswith(b"\x89PNG")
    if ext == "jpg":
        return data.startswith(b"\xff\xd8\xff")
    if ext == "webp":
        return data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    head = data[:1024].lstrip().lower()
    return (head.startswith(b"<?xml") or head.startswith(b"<svg")) and b"<svg" in data[:4096].lower() and not SVG_BLOCK.search(data)


def storage_error(exc: Exception) -> HTTPException:
    code = getattr(getattr(exc, "response", None), "status_code", None)
    msg = {402: "Storage is out of credits, try again later", 439: "Storage quota reached",
           403: "File storage is turned off for this account"}.get(code, "Could not reach file storage, try again")
    return HTTPException(503, msg)


def build_catalog_router(db, admin_user) -> APIRouter:
    r = APIRouter(prefix="/api")
    no_id = {"_id": 0}

    async def update_one(coll: str, field: str, key: str, body: BaseModel):
        data = body.model_dump(exclude_unset=True)
        if not data:
            raise HTTPException(400, "Nothing to update")
        data["updated_at"] = now_iso()
        doc = await db[coll].find_one_and_update({field: key, "deleted": {"$ne": True}}, {"$set": data}, projection=no_id, return_document=True)
        if not doc:
            raise HTTPException(404, "Not found")
        return doc

    @r.get("/catalog")
    async def catalog():
        brands = await db.brands.find({"active": True, "deleted": {"$ne": True}}, {**no_id, "trackier_url": 0}).sort("order", 1).to_list(500)
        categories = await db.categories.find({"active": True}, no_id).sort("order", 1).to_list(100)
        return {"brands": brands, "categories": categories}

    @r.get("/banners")
    async def banners():
        items = await db.banners.find({}, no_id).to_list(50)
        return {b["key"]: b for b in items}

    @r.get("/spotlight")
    async def spotlight():
        return await db.spotlight.find({"active": True}, no_id).sort("order", 1).to_list(50)

    @r.get("/admin/spotlight")
    async def admin_spotlight(user=Depends(admin_user)):
        return await db.spotlight.find({}, no_id).sort("order", 1).to_list(50)

    @r.post("/admin/spotlight")
    async def create_spotlight(body: SpotlightIn, user=Depends(admin_user)):
        if not body.partner:
            raise HTTPException(400, "Give the offer a name")
        last = await db.spotlight.find_one({}, {"order": 1}, sort=[("order", -1)])
        count = (last or {}).get("order", -1) + 1
        doc = {"partner": "", "value": "", "unit": "cashback", "line": "", "tag": "", "theme": "mint", "logo_url": "", "image_url": "",
               "button_label": "Grab Deal", "button_link": "", "brand_slug": "", "active": True, "order": count,
               **body.model_dump(exclude_unset=True), "key": uuid.uuid4().hex[:10], "created_at": now_iso()}
        await db.spotlight.insert_one(doc.copy())
        return doc

    @r.put("/admin/spotlight/{key}")
    async def update_spotlight(key: str, body: SpotlightIn, user=Depends(admin_user)):
        return await update_one("spotlight", "key", key, body)

    @r.delete("/admin/spotlight/{key}")
    async def delete_spotlight(key: str, user=Depends(admin_user)):
        res = await db.spotlight.delete_one({"key": key})
        if not res.deleted_count:
            raise HTTPException(404, "Not found")
        return {"ok": True}

    @r.get("/media/{path:path}")
    async def media(path: str):
        rec = await db.media.find_one({"storage_path": path, "is_deleted": False}, no_id)
        if not rec:
            raise HTTPException(404, "File not found")
        try:
            data, _ = await run_in_threadpool(get_object, path)
        except (requests.RequestException, RuntimeError) as exc:
            raise storage_error(exc)
        return Response(content=data, media_type=rec["content_type"], headers={
            "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"})

    @r.post("/admin/media/upload")
    async def upload_media(file: UploadFile = File(...), user=Depends(admin_user)):
        ext = MEDIA_TYPES.get(file.content_type or "")
        if not ext:
            raise HTTPException(400, "Upload a PNG, JPG, WEBP or SVG image")
        data = await file.read(MEDIA_MAX_BYTES + 1)
        if len(data) > MEDIA_MAX_BYTES:
            raise HTTPException(413, "Image must be under 2 MB")
        if not sniff_ok(ext, data):
            raise HTTPException(400, "This file is not a valid image")
        try:
            res = await run_in_threadpool(put_object, f"{APP_NAME}/media/{uuid.uuid4()}.{ext}", data, file.content_type)
        except (requests.RequestException, RuntimeError) as exc:
            raise storage_error(exc)
        rec = {"id": str(uuid.uuid4()), "storage_path": res["path"], "content_type": file.content_type,
               "size": res.get("size", len(data)), "original_filename": file.filename, "owner_id": user["phone"],
               "is_deleted": False, "created_at": now_iso()}
        await db.media.insert_one(rec.copy())
        return {"url": MEDIA_PREFIX + rec["storage_path"], "storage_path": rec["storage_path"],
                "content_type": rec["content_type"], "size": rec["size"]}

    @r.get("/admin/catalog")
    async def admin_catalog(user=Depends(admin_user)):
        return {"brands": await db.brands.find({"deleted": {"$ne": True}}, no_id).sort("order", 1).to_list(500),
                "categories": await db.categories.find({}, no_id).sort("order", 1).to_list(100),
                "banners": await db.banners.find({}, no_id).to_list(50),
                "spotlight_themes": list(SPOTLIGHT_THEMES),
                "brand_categories": list(BRAND_CATEGORIES)}

    @r.put("/admin/brands/{slug}")
    async def update_brand(slug: str, body: BrandUpdate, user=Depends(admin_user)):
        if body.featured and await db.brands.count_documents({"featured": True, "active": True, "deleted": {"$ne": True}, "slug": {"$ne": slug}}) >= 10:
            raise HTTPException(400, "All 10 home slots are used. Turn one brand off the home page first")
        return await update_one("brands", "slug", slug, body)

    @r.post("/admin/brands")
    async def create_brand(body: BrandCreate, user=Depends(admin_user)):
        slug = slugify(body.name)
        if len(slug) < 2:
            raise HTTPException(400, "Brand name needs at least 2 letters or numbers")
        existing = await db.brands.find_one({"slug": slug}, {"_id": 0, "deleted": 1})
        if existing and not existing.get("deleted"):
            raise HTTPException(409, "A brand with this name already exists")
        last = await db.brands.find_one({"deleted": {"$ne": True}}, {"order": 1}, sort=[("order", -1)])
        doc = {**body.model_dump(), "slug": slug, "color": "#172536", "denoms": [500, 1000, 2000, 5000],
               "order": (last or {}).get("order", -1) + 1, "trackier_url": "", "logo_url": "", "gift_card_art_url": "",
               "image_fit": "cover", "featured": False, "active": True, "deleted": False, "created_at": now_iso()}
        await db.brands.replace_one({"slug": slug}, doc.copy(), upsert=True)
        return doc

    @r.delete("/admin/brands/{slug}")
    async def delete_brand(slug: str, user=Depends(admin_user)):
        res = await db.brands.update_one({"slug": slug, "deleted": {"$ne": True}},
                                         {"$set": {"deleted": True, "active": False, "featured": False, "deleted_at": now_iso()}})
        if not res.matched_count:
            raise HTTPException(404, "Not found")
        return {"ok": True}

    @r.put("/admin/categories/{key}")
    async def update_category(key: str, body: ContentUpdate, user=Depends(admin_user)):
        return await update_one("categories", "key", key, body)

    @r.put("/admin/banners/{key}")
    async def update_banner(key: str, body: ContentUpdate, user=Depends(admin_user)):
        return await update_one("banners", "key", key, body)

    @r.get("/admin/order-claims")
    async def admin_claims(status: Optional[str] = None, user=Depends(admin_user)):
        q = {"status": status} if status else {}
        return await db.order_claims.find(q, no_id).sort("created_at", -1).to_list(300)

    @r.post("/admin/order-claims/{claim_id}/{action}")
    async def act_claim(claim_id: str, action: str, user=Depends(admin_user)):
        status = {"approve": "Approved", "reject": "Rejected"}.get(action)
        if not status:
            raise HTTPException(400, "Unknown action")
        if not await db.order_claims.find_one({"id": claim_id}, {"_id": 1}):
            raise HTTPException(404, "Claim not found")
        doc = await db.order_claims.find_one_and_update(
            {"id": claim_id, "status": "Under review"}, {"$set": {"status": status, "reviewed_at": now_iso(), "reviewed_by": user["phone"]}},
            projection=no_id, return_document=True)
        if not doc:
            raise HTTPException(409, "This claim was already reviewed")
        return doc

    return r


async def seed_catalog(db):
    brands = json.loads((Path(__file__).parent / "catalog_seed.json").read_text())
    for b in brands:
        await db.brands.update_one({"slug": b["slug"]}, {"$setOnInsert": {
            **b, "trackier_url": "", "logo_url": "", "gift_card_art_url": "", "active": True, "created_at": now_iso()}}, upsert=True)
    for i, (key, name, sub) in enumerate(SEED_CATEGORIES):
        await db.categories.update_one({"key": key}, {"$setOnInsert": {
            "key": key, "name": name, "subtitle": sub, "image_url": "", "order": i, "active": True, "created_at": now_iso()}}, upsert=True)
    await db.brands.update_many({"featured": {"$exists": False}}, [{"$set": {"featured": {"$in": ["$slug", HOME_BRANDS]}}}])
    for key, over, title, sub, btn in SEED_BANNERS:
        await db.banners.update_one({"key": key}, {"$setOnInsert": {
            "key": key, "title": title, "subtitle": sub, "image_url": "", "active": True, "created_at": now_iso()}}, upsert=True)
        await db.banners.update_one({"key": key, "overline": {"$exists": False}}, {"$set": {"overline": over, "button_label": btn}})
    if not await db.spotlight.count_documents({}):
        for i, (key, partner, value, unit, line, tag, theme, link, slug) in enumerate(SEED_SPOTLIGHT):
            logo = await db.brand_logos.find_one({"brand_key": key, "is_deleted": False})
            await db.spotlight.update_one({"key": key}, {"$setOnInsert": {
                "key": key, "partner": partner, "value": value, "unit": unit, "line": line, "tag": tag, "theme": theme,
                "logo_url": f"/api/brand-logos/{key}" if logo else "", "image_url": "", "button_label": "Grab Deal" if link else "",
                "button_link": link, "brand_slug": slug, "active": True, "order": i, "created_at": now_iso()}}, upsert=True)
