# Admin panel + catalog/media intermediary tests (iteration 12)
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


def png_bytes(color=(46, 147, 106)):
    raw = b"".join(b"\x00" + bytes(color) * 4 for _ in range(4))
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 4, 4, 8, 2, 0, 0, 0)) + \
        chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")


JPG = b"\xff\xd8\xff\xe0" + b"\x00" * 64 + b"\xff\xd9"
WEBP = b"RIFF\x24\x00\x00\x00WEBPVP8 " + b"\x00" * 32
SVG = b'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle cx="5" cy="5" r="5" fill="#2E936A"/></svg>'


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
    r = requests.post(f"{BASE_URL}/api/auth/signup", headers=h, timeout=T, json={
        "name": "TEST_Shopper", "email": "test_shopper@example.com", "age": 30, "gender": "Other"})
    assert r.status_code == 200, r.text
    return h


@pytest.fixture(scope="module")
def baseline(admin):
    return requests.get(f"{BASE_URL}/api/admin/catalog", headers=admin, timeout=T).json()


def upload(h, name, data, ctype):
    return requests.post(f"{BASE_URL}/api/admin/media/upload", headers=h, timeout=120,
                         files={"file": (name, io.BytesIO(data), ctype)})


# ---- Public catalog / banners ----
class TestPublic:
    def test_catalog(self):
        d = requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()
        assert len(d["brands"]) == 22
        assert all("trackier_url" not in b for b in d["brands"])
        assert all("_id" not in b for b in d["brands"])
        assert len(d["categories"]) == 7
        orders = [c["order"] for c in d["categories"]]
        assert orders == sorted(orders)

    def test_banners(self):
        d = requests.get(f"{BASE_URL}/api/banners", timeout=T).json()
        for k in ("hero", "wallet", "why-we-built"):
            assert k in d and d[k]["title"]


# ---- Auth guards on /api/admin/* ----
ADMIN_ROUTES = [
    ("get", "/api/admin/catalog", None), ("put", "/api/admin/brands/myntra", {"cashback_pct": 5}),
    ("put", "/api/admin/categories/beauty", {"name": "Beauty"}), ("put", "/api/admin/banners/hero", {"active": True}),
    ("get", "/api/admin/order-claims", None), ("post", "/api/admin/order-claims/x/approve", None),
    ("get", "/api/admin/reviews", None), ("post", "/api/admin/media/upload", None),
]


class TestGuards:
    @pytest.mark.parametrize("method,path,body", ADMIN_ROUTES)
    def test_no_token_401(self, method, path, body):
        r = getattr(requests, method)(f"{BASE_URL}{path}", json=body, timeout=T)
        assert r.status_code == 401, (path, r.status_code)

    @pytest.mark.parametrize("method,path,body", ADMIN_ROUTES)
    def test_shopper_403(self, shopper, method, path, body):
        if path.endswith("upload"):
            r = upload(shopper, "a.png", png_bytes(), "image/png")
        else:
            r = getattr(requests, method)(f"{BASE_URL}{path}", json=body, headers=shopper, timeout=T)
        assert r.status_code == 403, (path, r.status_code)


# ---- Media upload ----
class TestMedia:
    @pytest.mark.parametrize("name,data,ctype,ext", [
        ("a.png", png_bytes(), "image/png", "png"), ("a.jpg", JPG, "image/jpeg", "jpg"),
        ("a.webp", WEBP, "image/webp", "webp"), ("a.svg", SVG, "image/svg+xml", "svg")])
    def test_upload_and_read(self, admin, name, data, ctype, ext):
        r = upload(admin, name, data, ctype)
        assert r.status_code == 200, r.text
        j = r.json()
        assert set(j) == {"url", "storage_path", "content_type", "size"}
        assert j["storage_path"].startswith("yukticart/media/") and j["storage_path"].endswith("." + ext)
        assert j["url"] == "/api/media/" + j["storage_path"]
        g = requests.get(BASE_URL + j["url"], timeout=T)
        assert g.status_code == 200 and g.content == data
        assert g.headers["content-type"].startswith(ctype)
        assert g.headers.get("x-content-type-options") == "nosniff"
        assert "sandbox" in g.headers.get("content-security-policy", "")

    def test_unique_paths(self, admin):
        a = upload(admin, "same.png", png_bytes(), "image/png").json()["storage_path"]
        b = upload(admin, "same.png", png_bytes(), "image/png").json()["storage_path"]
        assert a != b

    @pytest.mark.parametrize("name,data,ctype,code", [
        ("a.pdf", b"%PDF-1.4 test", "application/pdf", 400),
        ("a.gif", b"GIF89a....", "image/gif", 400),
        ("fake.png", b"not really a png", "image/png", 400),
        ("fake.jpg", b"%PDF-1.4", "image/jpeg", 400),
        ("x.svg", b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', "image/svg+xml", 400),
        ("y.svg", b'<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>', "image/svg+xml", 400),
        ("big.png", b"\x89PNG" + b"\x00" * (2 * 1024 * 1024 + 10), "image/png", 413),
    ])
    def test_rejects(self, admin, name, data, ctype, code):
        r = upload(admin, name, data, ctype)
        assert r.status_code == code, (name, r.status_code, r.text)

    def test_svg_slash_onload_bypass(self, admin):
        # <svg/onload=...> has no whitespace before "on" -> regex \son[a-z]+= may miss it
        r = upload(admin, "z.svg", b'<svg/onload=alert(1) xmlns="http://www.w3.org/2000/svg"></svg>', "image/svg+xml")
        assert r.status_code == 400, f"SVG with /onload accepted: {r.status_code}"

    def test_unknown_media_404(self):
        assert requests.get(f"{BASE_URL}/api/media/yukticart/media/nope.png", timeout=T).status_code == 404


# ---- Brand / category / banner edits ----
class TestEdits:
    def test_brand_update_and_restore(self, admin, baseline):
        orig = next(b for b in baseline["brands"] if b["slug"] == "myntra")
        r = requests.put(f"{BASE_URL}/api/admin/brands/myntra", headers=admin, timeout=T, json={
            "gift_card_discount_pct": 12.5, "cashback_pct": 3, "stackable": False, "category": "Clothing",
            "trackier_url": "https://track.example.com/x", "logo_url": "https://example.com/l.png"})
        assert r.status_code == 200, r.text
        assert r.json()["gift_card_discount_pct"] == 12.5 and r.json()["category"] == "Clothing"
        pub = next(b for b in requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()["brands"] if b["slug"] == "myntra")
        assert pub["gift_card_discount_pct"] == 12.5 and pub["stackable"] is False and "trackier_url" not in pub
        r = requests.put(f"{BASE_URL}/api/admin/brands/myntra", headers=admin, timeout=T, json={
            k: orig[k] for k in ("gift_card_discount_pct", "cashback_pct", "stackable", "category", "trackier_url", "logo_url")})
        assert r.status_code == 200 and r.json()["logo_url"] == orig["logo_url"]

    @pytest.mark.parametrize("body", [
        {"category": "Toys"}, {"gift_card_discount_pct": 51}, {"cashback_pct": -1},
        {"trackier_url": "http://insecure.com"}, {"trackier_url": "javascript:alert(1)"},
        {"logo_url": "/etc/passwd"}, {"logo_url": "http://x.com/a.png"}, {"gift_card_art_url": "data:image/png;base64,AA"}, {}])
    def test_brand_validation(self, admin, body):
        r = requests.put(f"{BASE_URL}/api/admin/brands/myntra", headers=admin, json=body, timeout=T)
        assert r.status_code in (400, 422), (body, r.status_code)

    def test_brand_unknown_404(self, admin):
        r = requests.put(f"{BASE_URL}/api/admin/brands/nope-brand", headers=admin, json={"cashback_pct": 2}, timeout=T)
        assert r.status_code == 404

    def test_brand_hide_and_restore(self, admin):
        requests.put(f"{BASE_URL}/api/admin/brands/croma", headers=admin, json={"active": False}, timeout=T)
        slugs = [b["slug"] for b in requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()["brands"]]
        requests.put(f"{BASE_URL}/api/admin/brands/croma", headers=admin, json={"active": True}, timeout=T)
        assert "croma" not in slugs
        assert "croma" in [b["slug"] for b in requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()["brands"]]

    def test_category_update_and_restore(self, admin, baseline):
        orig = next(c for c in baseline["categories"] if c["key"] == "beauty")
        r = requests.put(f"{BASE_URL}/api/admin/categories/beauty", headers=admin, timeout=T,
                         json={"name": "TEST_Beauty", "order": 9, "active": False})
        assert r.status_code == 200 and r.json()["name"] == "TEST_Beauty"
        keys = [c["key"] for c in requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()["categories"]]
        assert "beauty" not in keys
        r = requests.put(f"{BASE_URL}/api/admin/categories/beauty", headers=admin, timeout=T, json={
            k: orig[k] for k in ("name", "subtitle", "image_url", "order", "active")})
        assert r.status_code == 200 and r.json()["order"] == orig["order"]
        assert requests.put(f"{BASE_URL}/api/admin/categories/beauty", headers=admin, json={"order": 101}, timeout=T).status_code == 422
        assert requests.put(f"{BASE_URL}/api/admin/categories/nope", headers=admin, json={"order": 1}, timeout=T).status_code == 404

    def test_banner_update_and_restore(self, admin, baseline):
        orig = next(b for b in baseline["banners"] if b["key"] == "wallet")
        r = requests.put(f"{BASE_URL}/api/admin/banners/wallet", headers=admin, timeout=T,
                         json={"title": "TEST_Wallet", "image_url": "https://example.com/b.png"})
        assert r.status_code == 200
        assert requests.get(f"{BASE_URL}/api/banners", timeout=T).json()["wallet"]["title"] == "TEST_Wallet"
        r = requests.put(f"{BASE_URL}/api/admin/banners/wallet", headers=admin, timeout=T,
                         json={k: orig[k] for k in ("title", "subtitle", "image_url", "active")})
        assert r.status_code == 200 and r.json()["title"] == orig["title"]
        assert requests.put(f"{BASE_URL}/api/admin/banners/wallet", headers=admin, json={"image_url": "ftp://x"}, timeout=T).status_code == 422
        assert requests.put(f"{BASE_URL}/api/admin/banners/nope", headers=admin, json={"title": "x"}, timeout=T).status_code == 404


# ---- Order claims moderation ----
class TestClaims:
    def test_approve_reject_flow(self, admin, shopper):
        ids = []
        for i in range(2):
            r = requests.post(f"{BASE_URL}/api/wallet/order-claims", headers=shopper, timeout=T,
                              json={"store": "Myntra", "order_id": f"TEST_ORD{i}{random.randint(1000,9999)}", "amount": 999})
            assert r.status_code == 200 and r.json()["status"] == "Under review"
            ids.append(r.json()["id"])
        lst = requests.get(f"{BASE_URL}/api/admin/order-claims", params={"status": "Under review"}, headers=admin, timeout=T).json()
        assert set(ids) <= {c["id"] for c in lst} and all(c["status"] == "Under review" for c in lst)
        a = requests.post(f"{BASE_URL}/api/admin/order-claims/{ids[0]}/approve", headers=admin, timeout=T)
        b = requests.post(f"{BASE_URL}/api/admin/order-claims/{ids[1]}/reject", headers=admin, timeout=T)
        assert a.json()["status"] == "Approved" and b.json()["status"] == "Rejected"
        w = {c["id"]: c["status"] for c in requests.get(f"{BASE_URL}/api/wallet", headers=shopper, timeout=T).json()["order_claims"]}
        assert w[ids[0]] == "Approved" and w[ids[1]] == "Rejected"
        assert requests.post(f"{BASE_URL}/api/admin/order-claims/{ids[0]}/delete", headers=admin, timeout=T).status_code == 400
        assert requests.post(f"{BASE_URL}/api/admin/order-claims/nope/approve", headers=admin, timeout=T).status_code == 404
