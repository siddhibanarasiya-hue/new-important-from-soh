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
    ("hero", "Find the best savings path. Every rupee matters.",
     "YuktiCart compares gift card discounts and cashback, then calculates the path that gives you the highest saving, before you pay."),
    ("wallet", "Your savings, all in one place",
     "See pending and confirmed cashback, saved gift card picks and Order ID claims."),
    ("why-we-built", "Every rupee has a story behind it.",
     "YuktiCart puts the smart way in one place: a discounted gift card, cashback on top, and your real price shown clearly before you pay."),
]


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def check_image_url(v):
    v = (v or "").strip()
    if v and not (v.startswith(MEDIA_PREFIX) or re.fullmatch(r"https://[^\s\"'<>]+", v)):
        raise ValueError("Image must be an uploaded file or an https:// link")
    return v


class BrandUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=60)
    category: Optional[str] = None
    gift_card_discount_pct: Optional[float] = Field(default=None, ge=0, le=50)
    cashback_pct: Optional[float] = Field(default=None, ge=0, le=50)
    stackable: Optional[bool] = None
    active: Optional[bool] = None
    trackier_url: Optional[str] = Field(default=None, max_length=1000)
    logo_url: Optional[str] = Field(default=None, max_length=1000)
    gift_card_art_url: Optional[str] = Field(default=None, max_length=1000)

    @field_validator("category")
    @classmethod
    def valid_category(cls, v):
        if v is not None and v not in BRAND_CATEGORIES:
            raise ValueError("Choose a valid category")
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


class ContentUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    title: Optional[str] = Field(default=None, max_length=200)
    subtitle: Optional[str] = Field(default=None, max_length=400)
    image_url: Optional[str] = Field(default=None, max_length=1000)
    active: Optional[bool] = None
    order: Optional[int] = Field(default=None, ge=0, le=100)

    @field_validator("image_url")
    @classmethod
    def valid_image(cls, v):
        return check_image_url(v)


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
        doc = await db[coll].find_one_and_update({field: key}, {"$set": data}, projection=no_id, return_document=True)
        if not doc:
            raise HTTPException(404, "Not found")
        return doc

    @r.get("/catalog")
    async def catalog():
        brands = await db.brands.find({"active": True}, {**no_id, "trackier_url": 0}).sort("order", 1).to_list(500)
        categories = await db.categories.find({"active": True}, no_id).sort("order", 1).to_list(100)
        return {"brands": brands, "categories": categories}

    @r.get("/banners")
    async def banners():
        items = await db.banners.find({"active": True}, no_id).to_list(50)
        return {b["key"]: b for b in items}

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
        return {"brands": await db.brands.find({}, no_id).sort("order", 1).to_list(500),
                "categories": await db.categories.find({}, no_id).sort("order", 1).to_list(100),
                "banners": await db.banners.find({}, no_id).to_list(50),
                "brand_categories": list(BRAND_CATEGORIES)}

    @r.put("/admin/brands/{slug}")
    async def update_brand(slug: str, body: BrandUpdate, user=Depends(admin_user)):
        return await update_one("brands", "slug", slug, body)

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
    for key, title, sub in SEED_BANNERS:
        await db.banners.update_one({"key": key}, {"$setOnInsert": {
            "key": key, "title": title, "subtitle": sub, "image_url": "", "active": True, "created_at": now_iso()}}, upsert=True)
