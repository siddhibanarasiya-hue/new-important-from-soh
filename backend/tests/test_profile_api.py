# YuktiCart profile API tests: PUT /api/profile validation + persistence via GET /api/auth/me, new-user wallet seed
import os
import random
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')


def rand_phone():
    return "8" + "".join(str(random.randint(0, 9)) for _ in range(9))


@pytest.fixture(scope="module")
def tok():
    phone = rand_phone()
    r = requests.post(f"{BASE_URL}/api/auth/otp/request", json={"phone": phone})
    otp = r.json()["demo_otp"]
    v = requests.post(f"{BASE_URL}/api/auth/otp/verify", json={"phone": phone, "otp": otp})
    assert v.status_code == 200
    u = v.json()["user"]
    for k in ("name", "email", "city", "upi_id"):
        assert u[k] == ""
    requests.post(f"{BASE_URL}/api/auth/signup", json={"name": "Test User", "email": "t@example.com", "age": 25, "gender": "Other"}, headers={"Authorization": f"Bearer {v.json()['token']}"})
    return {"h": {"Authorization": f"Bearer {v.json()['token']}"}, "phone": phone}


def test_profile_requires_auth():
    r = requests.put(f"{BASE_URL}/api/profile", json={"name": "x"})
    assert r.status_code == 401


def test_update_profile_and_persist(tok):
    body = {"name": "TEST_Priya Rao", "email": "test_priya@example.com", "city": "Pune", "upi_id": "priya.rao@okaxis"}
    r = requests.put(f"{BASE_URL}/api/profile", json=body, headers=tok["h"])
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["name"] == "TEST_Priya Rao" and d["upi_id"] == "priya.rao@okaxis" and d["phone"] == tok["phone"]
    me = requests.get(f"{BASE_URL}/api/auth/me", headers=tok["h"]).json()
    for k, v in body.items():
        assert me[k] == v
    assert me["is_admin"] is False and me["created_at"]


def test_whitespace_trimmed(tok):
    r = requests.put(f"{BASE_URL}/api/profile", json={"name": "  TEST_Priya Rao  ", "email": " test_priya@example.com ",
                                                       "city": " Pune ", "upi_id": " priya.rao@okaxis "}, headers=tok["h"])
    assert r.status_code == 200
    assert r.json()["name"] == "TEST_Priya Rao" and r.json()["city"] == "Pune"


@pytest.mark.parametrize("field,val", [("email", "bad"), ("email", "a@b"), ("upi_id", "bad"), ("upi_id", "x@1"), ("name", "a" * 61)])
def test_invalid_rejected(tok, field, val):
    body = {"name": "TEST_Priya Rao", "email": "test_priya@example.com", "city": "Pune", "upi_id": "priya.rao@okaxis", field: val}
    r = requests.put(f"{BASE_URL}/api/profile", json=body, headers=tok["h"])
    assert r.status_code == 422
    me = requests.get(f"{BASE_URL}/api/auth/me", headers=tok["h"]).json()
    assert me["email"] == "test_priya@example.com" and me["upi_id"] == "priya.rao@okaxis"


def test_empty_values_allowed(tok):
    r = requests.put(f"{BASE_URL}/api/profile", json={"name": "TEST_Priya Rao", "email": "", "city": "", "upi_id": ""}, headers=tok["h"])
    assert r.status_code == 200 and r.json()["email"] == ""


def test_new_user_wallet_seed(tok):
    w = requests.get(f"{BASE_URL}/api/wallet", headers=tok["h"]).json()
    assert w["pending_total"] == 92 and w["confirmed_total"] == 45
    assert "_id" not in str(w)
