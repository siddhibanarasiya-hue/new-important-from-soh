# Admin add/remove brand tests (iteration 14): POST/DELETE /api/admin/brands
import os
import random
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
ADMIN_PHONE = "9999999999"
T = 60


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
def created(admin):
    slugs = []
    yield slugs
    for s in slugs:
        requests.delete(f"{BASE_URL}/api/admin/brands/{s}", headers=admin, timeout=T)


NAME = f"TEST_Brand {uuid.uuid4().hex[:6]}"
SLUG = NAME.lower().replace("_", "-").replace(" ", "-")


def body(**kw):
    return {"name": NAME, "category": "Fashion", "gift_card_discount_pct": 7.5, "cashback_pct": 3, "stackable": True, **kw}


class TestBrandCreate:
    def test_create_and_persist(self, admin, created):
        r = requests.post(f"{BASE_URL}/api/admin/brands", headers=admin, json=body(), timeout=T)
        assert r.status_code == 200, r.text
        d = r.json()
        created.append(d["slug"])
        assert d["slug"] == SLUG and d["name"] == NAME and d["category"] == "Fashion"
        assert d["gift_card_discount_pct"] == 7.5 and d["cashback_pct"] == 3
        assert d["active"] is True and d["featured"] is False and "_id" not in d
        cat = requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()
        b = next((x for x in cat["brands"] if x["slug"] == SLUG), None)
        assert b and "trackier_url" not in b and "_id" not in b
        adm = requests.get(f"{BASE_URL}/api/admin/catalog", headers=admin, timeout=T).json()
        assert any(x["slug"] == SLUG for x in adm["brands"])

    def test_duplicate_409(self, admin):
        r = requests.post(f"{BASE_URL}/api/admin/brands", headers=admin, json=body(name=NAME.upper()), timeout=T)
        assert r.status_code == 409

    def test_duplicate_seeded_409(self, admin):
        r = requests.post(f"{BASE_URL}/api/admin/brands", headers=admin, json=body(name="Amazon"), timeout=T)
        assert r.status_code == 409

    @pytest.mark.parametrize("override", [
        {"name": ""}, {"category": "Toys"}, {"gift_card_discount_pct": 51}, {"cashback_pct": -1}, {"name": "x" * 61}])
    def test_validation_422(self, admin, override):
        r = requests.post(f"{BASE_URL}/api/admin/brands", headers=admin, json=body(**override), timeout=T)
        assert r.status_code == 422, r.text

    def test_missing_name_422(self, admin):
        b = body(); b.pop("name")
        assert requests.post(f"{BASE_URL}/api/admin/brands", headers=admin, json=b, timeout=T).status_code == 422

    def test_short_slug_400(self, admin):
        r = requests.post(f"{BASE_URL}/api/admin/brands", headers=admin, json=body(name="!@#"), timeout=T)
        assert r.status_code == 400

    def test_auth(self, shopper):
        assert requests.post(f"{BASE_URL}/api/admin/brands", json=body(), timeout=T).status_code == 401
        assert requests.post(f"{BASE_URL}/api/admin/brands", headers=shopper, json=body(), timeout=T).status_code == 403
        assert requests.delete(f"{BASE_URL}/api/admin/brands/{SLUG}", timeout=T).status_code == 401
        assert requests.delete(f"{BASE_URL}/api/admin/brands/{SLUG}", headers=shopper, timeout=T).status_code == 403

    def test_update_new_brand(self, admin):
        r = requests.put(f"{BASE_URL}/api/admin/brands/{SLUG}", headers=admin, json={"cashback_pct": 4}, timeout=T)
        assert r.status_code == 200 and r.json()["cashback_pct"] == 4


class TestBrandDelete:
    def test_delete_flow(self, admin, created):
        r = requests.delete(f"{BASE_URL}/api/admin/brands/{SLUG}", headers=admin, timeout=T)
        assert r.status_code == 200 and r.json() == {"ok": True}
        cat = requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()
        assert not any(x["slug"] == SLUG for x in cat["brands"])
        adm = requests.get(f"{BASE_URL}/api/admin/catalog", headers=admin, timeout=T).json()
        assert not any(x["slug"] == SLUG for x in adm["brands"])
        assert requests.delete(f"{BASE_URL}/api/admin/brands/{SLUG}", headers=admin, timeout=T).status_code == 404
        assert requests.put(f"{BASE_URL}/api/admin/brands/{SLUG}", headers=admin, json={"cashback_pct": 5}, timeout=T).status_code == 404

    def test_delete_unknown_404(self, admin):
        assert requests.delete(f"{BASE_URL}/api/admin/brands/no-such-brand-xyz", headers=admin, timeout=T).status_code == 404

    def test_readd_removed(self, admin, created):
        r = requests.post(f"{BASE_URL}/api/admin/brands", headers=admin, json=body(category="Beauty"), timeout=T)
        assert r.status_code == 200, r.text
        assert r.json()["category"] == "Beauty" and r.json()["deleted"] is False
        cat = requests.get(f"{BASE_URL}/api/catalog", timeout=T).json()
        b = next(x for x in cat["brands"] if x["slug"] == SLUG)
        assert b["category"] == "Beauty" and b["cashback_pct"] == 3
