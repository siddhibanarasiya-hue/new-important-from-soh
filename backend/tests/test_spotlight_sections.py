# Iteration 13: Brand Spotlight admin CRUD, home sections (banners) active flag, brand featured flag + single brand image
import io
import os
import random
import struct
import zlib

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
ADMIN_PHONE = "9999999999"
T = 60
BANNER_KEYS = {"hero", "spotlight", "categories", "brands", "how-it-works", "wallet", "why-we-built", "reviews"}


def png_bytes(w=16, h=9):
    raw = b"".join(b"\x00" + bytes((46, 147, 106)) * w for _ in range(h))
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + \
        chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")


def login(phone):
    otp = requests.post(f"{BASE_URL}/api/auth/otp/request", json={"phone": phone}, timeout=T).json()["demo_otp"]
    r = requests.post(f"{BASE_URL}/api/auth/otp/verify", json={"phone": phone, "otp": otp}, timeout=T)
    assert r.status_code == 200
    return r.json()["token"]


@pytest.fixture(scope="module")
def admin():
    return {"Authorization": f"Bearer {login(ADMIN_PHONE)}"}


@pytest.fixture(scope="module")
def shopper():
    phone = "7" + "".join(random.choice("0123456789") for _ in range(9))
    h = {"Authorization": f"Bearer {login(phone)}"}
    requests.post(f"{BASE_URL}/api/auth/signup", headers=h, timeout=T, json={
        "name": "TEST_Shopper", "email": "test_shopper@example.com", "age": 30, "gender": "Other"})
    return h


@pytest.fixture(scope="module")
def created_keys(admin):
    keys = []
    yield keys
    for k in keys:
        requests.delete(f"{BASE_URL}/api/admin/spotlight/{k}", headers=admin, timeout=T)


# ---- Public spotlight / banners / catalog ----
class TestPublic:
    def test_spotlight_active_sorted(self):
        r = requests.get(f"{BASE_URL}/api/spotlight", timeout=T)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and items
        assert all(i["active"] for i in items)
        orders = [i["order"] for i in items]
        assert orders == sorted(orders)
        assert all("_id" not in i for i in items)

    def test_banners_all_keys_with_active(self):
        r = requests.get(f"{BASE_URL}/api/banners", timeout=T)
        assert r.status_code == 200
        d = r.json()
        assert BANNER_KEYS <= set(d.keys())
        for k in BANNER_KEYS:
            assert "active" in d[k] and "title" in d[k] and "overline" in d[k]

    def test_catalog_brands_have_featured(self):
        brands = requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()["brands"]
        assert all("featured" in b for b in brands)
        assert all("trackier_url" not in b for b in brands)
        assert sum(1 for b in brands if b["featured"]) >= 10


# ---- Admin spotlight auth ----
class TestSpotlightAuth:
    def test_no_auth_401(self):
        assert requests.get(f"{BASE_URL}/api/admin/spotlight", timeout=T).status_code == 401
        assert requests.post(f"{BASE_URL}/api/admin/spotlight", json={"partner": "x"}, timeout=T).status_code == 401

    def test_shopper_403(self, shopper):
        assert requests.get(f"{BASE_URL}/api/admin/spotlight", headers=shopper, timeout=T).status_code == 403
        assert requests.post(f"{BASE_URL}/api/admin/spotlight", headers=shopper, json={"partner": "x"}, timeout=T).status_code == 403
        assert requests.put(f"{BASE_URL}/api/admin/spotlight/sbi", headers=shopper, json={"tag": "x"}, timeout=T).status_code == 403
        assert requests.delete(f"{BASE_URL}/api/admin/spotlight/sbi", headers=shopper, timeout=T).status_code == 403


# ---- Admin spotlight CRUD + validation ----
class TestSpotlightCRUD:
    def test_create_update_delete(self, admin, created_keys):
        r = requests.post(f"{BASE_URL}/api/admin/spotlight", headers=admin, timeout=T, json={"partner": "TEST_Card", "active": False})
        assert r.status_code == 200, r.text
        d = r.json()
        key = d["key"]
        created_keys.append(key)
        assert d["partner"] == "TEST_Card" and d["active"] is False and d["theme"] == "mint" and d["button_label"] == "Grab Deal"
        all_items = requests.get(f"{BASE_URL}/api/admin/spotlight", headers=admin, timeout=T).json()
        assert any(i["key"] == key for i in all_items)
        assert not any(i["key"] == key for i in requests.get(f"{BASE_URL}/api/spotlight", timeout=T).json())
        # update -> visible
        u = requests.put(f"{BASE_URL}/api/admin/spotlight/{key}", headers=admin, timeout=T, json={
            "value": "₹999", "line": "TEST line", "theme": "peach", "button_link": "/brands/swiggy", "active": True, "order": 99})
        assert u.status_code == 200, u.text
        assert u.json()["value"] == "₹999" and u.json()["theme"] == "peach"
        pub = requests.get(f"{BASE_URL}/api/spotlight", timeout=T).json()
        mine = [i for i in pub if i["key"] == key]
        assert mine and mine[0]["line"] == "TEST line"
        assert pub[-1]["key"] == key  # order 99 → last
        # delete
        assert requests.delete(f"{BASE_URL}/api/admin/spotlight/{key}", headers=admin, timeout=T).status_code == 200
        created_keys.remove(key)
        assert not any(i["key"] == key for i in requests.get(f"{BASE_URL}/api/admin/spotlight", headers=admin, timeout=T).json())
        assert requests.delete(f"{BASE_URL}/api/admin/spotlight/{key}", headers=admin, timeout=T).status_code == 404

    def test_create_requires_name(self, admin):
        r = requests.post(f"{BASE_URL}/api/admin/spotlight", headers=admin, timeout=T, json={"value": "x"})
        assert r.status_code == 400

    @pytest.mark.parametrize("body", [
        {"theme": "neon"},
        {"button_link": "javascript:alert(1)"},
        {"button_link": "http://evil.com"},
        {"button_link": "//evil.com"},
        {"logo_url": "http://x.com/a.png"},
        {"image_url": "javascript:alert(1)"},
    ])
    def test_validation(self, admin, body):
        r = requests.put(f"{BASE_URL}/api/admin/spotlight/sbi", headers=admin, timeout=T, json=body)
        assert r.status_code == 422, r.text

    def test_valid_https_link_accepted_then_restored(self, admin):
        orig = next(i for i in requests.get(f"{BASE_URL}/api/admin/spotlight", headers=admin, timeout=T).json() if i["key"] == "sbi")
        r = requests.put(f"{BASE_URL}/api/admin/spotlight/sbi", headers=admin, timeout=T, json={"button_link": "https://example.com/sbi"})
        assert r.status_code == 200 and r.json()["button_link"] == "https://example.com/sbi"
        requests.put(f"{BASE_URL}/api/admin/spotlight/sbi", headers=admin, timeout=T, json={"button_link": orig["button_link"]})

    def test_update_missing_404(self, admin):
        assert requests.put(f"{BASE_URL}/api/admin/spotlight/nope_xyz", headers=admin, timeout=T, json={"tag": "x"}).status_code == 404


# ---- Banners active flag ----
class TestBanners:
    def test_toggle_reviews_section(self, admin):
        orig = requests.get(f"{BASE_URL}/api/banners", timeout=T).json()["reviews"]
        try:
            r = requests.put(f"{BASE_URL}/api/admin/banners/reviews", headers=admin, timeout=T, json={"active": False, "overline": "TEST_over"})
            assert r.status_code == 200
            b = requests.get(f"{BASE_URL}/api/banners", timeout=T).json()["reviews"]
            assert b["active"] is False and b["overline"] == "TEST_over"
        finally:
            requests.put(f"{BASE_URL}/api/admin/banners/reviews", headers=admin, timeout=T,
                         json={"active": orig["active"], "overline": orig["overline"]})
        assert requests.get(f"{BASE_URL}/api/banners", timeout=T).json()["reviews"]["overline"] == orig["overline"]


# ---- Brand featured flag + single image ----
class TestBrandFeatured:
    def test_featured_and_image(self, admin):
        cat = requests.get(f"{BASE_URL}/api/admin/catalog", headers=admin, timeout=T).json()
        b = next(x for x in cat["brands"] if x["slug"] == "vzy")
        up = requests.post(f"{BASE_URL}/api/admin/media/upload", headers=admin, timeout=120,
                           files={"file": ("TEST_1600x900.png", io.BytesIO(png_bytes()), "image/png")})
        assert up.status_code == 200, up.text
        url = up.json()["url"]
        on_home = [x for x in cat["brands"] if x["featured"] and x["active"]]
        if len(on_home) >= 10:
            cap = requests.put(f"{BASE_URL}/api/admin/brands/vzy", headers=admin, timeout=T, json={"featured": True})
            assert cap.status_code == 400 and "10 home slots" in cap.text
        spare = on_home[-1]["slug"] if len(on_home) >= 10 else None
        if spare:
            requests.put(f"{BASE_URL}/api/admin/brands/{spare}", headers=admin, timeout=T, json={"featured": False})
        try:
            r = requests.put(f"{BASE_URL}/api/admin/brands/vzy", headers=admin, timeout=T, json={"featured": True, "gift_card_art_url": url})
            assert r.status_code == 200 and r.json()["featured"] is True
            pub = next(x for x in requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()["brands"] if x["slug"] == "vzy")
            assert pub["featured"] is True and pub["gift_card_art_url"] == url
            img = requests.get(f"{BASE_URL}{url}", timeout=T)
            assert img.status_code == 200 and img.headers["content-type"] == "image/png"
        finally:
            requests.put(f"{BASE_URL}/api/admin/brands/vzy", headers=admin, timeout=T,
                         json={"featured": b["featured"], "gift_card_art_url": b["gift_card_art_url"]})
            if spare:
                requests.put(f"{BASE_URL}/api/admin/brands/{spare}", headers=admin, timeout=T, json={"featured": True})
        pub = next(x for x in requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()["brands"] if x["slug"] == "vzy")
        assert pub["featured"] == b["featured"] and pub["gift_card_art_url"] == b["gift_card_art_url"]
