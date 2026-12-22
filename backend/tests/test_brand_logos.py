# Brand Spotlight logos: public list/read, admin-only upload (Emergent Object Storage), validation
import io
import os
import random
import struct
import zlib
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN = "9999999999"
KEY = "swiggy"  # already holds a test logo from main agent
T = 90


def png(rgb=(247, 140, 40), size=8):
    raw = b"".join(b"\x00" + bytes(rgb) * size for _ in range(size))
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


def login(phone):
    r = requests.post(f"{API}/auth/otp/request", json={"phone": phone}, timeout=T)
    assert r.status_code == 200
    v = requests.post(f"{API}/auth/otp/verify", json={"phone": phone, "otp": r.json()["demo_otp"]}, timeout=T)
    assert v.status_code == 200
    return v.json()["token"]


def H(t):
    return {"Authorization": f"Bearer {t}"}


def up(key, data, ctype="image/png", name="TEST_logo.png", token=None):
    return requests.post(f"{API}/admin/brand-logos/{key}", files={"file": (name, io.BytesIO(data), ctype)},
                         headers=H(token) if token else {}, timeout=T)


def shopper_token():
    phone = "7" + "".join(str(random.randint(0, 9)) for _ in range(9))
    t = login(phone)
    r = requests.post(f"{API}/auth/signup", headers=H(t), timeout=T,
                      json={"name": "TEST_Shopper", "email": "test_shop@example.com", "age": 25, "gender": "Female"})
    assert r.status_code in (200, 201), r.text
    return t


class TestBrandLogos:
    def test_list_public(self):
        r = requests.get(f"{API}/brand-logos", timeout=T)
        assert r.status_code == 200
        assert isinstance(r.json(), dict)

    def test_get_missing_404(self):
        r = requests.get(f"{API}/brand-logos/sbi-nologo-xyz", timeout=T)
        assert r.status_code == 404

    def test_upload_no_token_401(self):
        assert up(KEY, png()).status_code == 401

    def test_upload_shopper_403(self):
        assert up(KEY, png(), token=shopper_token()).status_code == 403

    def test_upload_bad_type_400(self):
        r = up(KEY, b"%PDF-1.4 test", "application/pdf", "TEST.pdf", login(ADMIN))
        assert r.status_code == 400

    def test_upload_too_big_413(self):
        r = up(KEY, png() + b"\x00" * (2 * 1024 * 1024 + 10), token=login(ADMIN))
        assert r.status_code == 413
        assert "2 MB" in r.json()["detail"]

    def test_upload_invalid_key_400(self):
        r = up("Bad_Key!", png(), token=login(ADMIN))
        assert r.status_code == 400

    def test_upload_replace_and_read(self):
        t = login(ADMIN)
        first = up(KEY, png((10, 200, 10)), token=t)
        assert first.status_code == 200, first.text
        body = first.json()
        assert body["brand_key"] == KEY and isinstance(body["id"], str)
        assert "storage_key" not in first.text.lower() and "storage_path" not in body
        data2 = png((247, 140, 40))
        second = up(KEY, data2, token=t)
        assert second.status_code == 200
        lst = requests.get(f"{API}/brand-logos", timeout=T).json()
        assert lst[KEY] == second.json()["id"] != body["id"]
        g = requests.get(f"{API}/brand-logos/{KEY}", timeout=T)
        assert g.status_code == 200
        assert g.headers["content-type"].startswith("image/png")
        assert g.content == data2
