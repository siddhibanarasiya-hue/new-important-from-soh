# First-time sign-up (/auth/signup), profile age/gender, and regression of public endpoints
import os
import random
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"


def rand_phone():
    return "7" + "".join(str(random.randint(0, 9)) for _ in range(9))


def login(phone):
    r = requests.post(f"{API}/auth/otp/request", json={"phone": phone})
    assert r.status_code == 200
    otp = r.json()["demo_otp"]
    v = requests.post(f"{API}/auth/otp/verify", json={"phone": phone, "otp": otp})
    assert v.status_code == 200
    return v.json()


def H(t):
    return {"Authorization": f"Bearer {t}"}


GOOD = {"name": "TEST_User", "email": "test_user@example.com", "age": 25, "gender": "Female", "referral_code": "yukti100"}


# OTP verify for new user returns profile_complete False
def test_new_user_profile_incomplete():
    d = login(rand_phone())
    assert d["user"]["profile_complete"] is False
    assert d["user"]["age"] is None


# Signup success + /me reflects fields + second signup 400 + re-login profile_complete True
def test_signup_success_and_persist():
    phone = rand_phone()
    d = login(phone)
    r = requests.post(f"{API}/auth/signup", json=GOOD, headers=H(d["token"]))
    assert r.status_code == 200, r.text
    u = r.json()
    assert u["profile_complete"] is True and u["referral_code"] == "YUKTI100" and u["age"] == 25 and u["gender"] == "Female"
    me = requests.get(f"{API}/auth/me", headers=H(d["token"])).json()
    assert me["name"] == "TEST_User" and me["email"] == "test_user@example.com" and me["age"] == 25
    assert me["gender"] == "Female" and me["referral_code"] == "YUKTI100" and me["profile_complete"] is True
    r2 = requests.post(f"{API}/auth/signup", json=GOOD, headers=H(d["token"]))
    assert r2.status_code == 400
    d2 = login(phone)
    assert d2["user"]["profile_complete"] is True


# Signup without referral code
def test_signup_no_referral():
    d = login(rand_phone())
    body = {k: v for k, v in GOOD.items() if k != "referral_code"}
    r = requests.post(f"{API}/auth/signup", json=body, headers=H(d["token"]))
    assert r.status_code == 200 and r.json()["referral_code"] == ""


@pytest.mark.parametrize("patch", [
    {"name": "A"}, {"email": "bad"}, {"email": ""}, {"age": 12}, {"age": 101},
    {"gender": "Robot"}, {"referral_code": "AB"}, {"referral_code": "AB-12!"}, {"referral_code": "A" * 21},
])
def test_signup_validation(patch):
    d = login(rand_phone())
    r = requests.post(f"{API}/auth/signup", json={**GOOD, **patch}, headers=H(d["token"]))
    assert r.status_code == 422, (patch, r.status_code, r.text)
    me = requests.get(f"{API}/auth/me", headers=H(d["token"])).json()
    assert me["profile_complete"] is False


def test_signup_requires_auth():
    r = requests.post(f"{API}/auth/signup", json=GOOD)
    assert r.status_code == 401


# Profile update age/gender persists
def test_profile_age_gender():
    d = login(rand_phone())
    t = d["token"]
    requests.post(f"{API}/auth/signup", json=GOOD, headers=H(t))
    r = requests.put(f"{API}/profile", json={"age": 40, "gender": "Male"}, headers=H(t))
    assert r.status_code == 200 and r.json()["age"] == 40
    me = requests.get(f"{API}/auth/me", headers=H(t)).json()
    assert me["age"] == 40 and me["gender"] == "Male" and me["referral_code"] == "YUKTI100"
    assert requests.put(f"{API}/profile", json={"age": 5}, headers=H(t)).status_code == 422
    assert requests.put(f"{API}/profile", json={"gender": "X"}, headers=H(t)).status_code == 422


def test_regression_public():
    assert requests.get(f"{API}/reviews").status_code == 200
