# YuktiCart API regression tests: auth (demo OTP), reviews + admin moderation, wallet
import os
import random
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
ADMIN_PHONE = "9999999999"


def rand_phone():
    return "9" + "".join(str(random.randint(0, 9)) for _ in range(9))


def login(phone):
    r = requests.post(f"{BASE_URL}/api/auth/otp/request", json={"phone": phone})
    assert r.status_code == 200, r.text
    otp = r.json()["demo_otp"]
    v = requests.post(f"{BASE_URL}/api/auth/otp/verify", json={"phone": phone, "otp": otp})
    assert v.status_code == 200, v.text
    d = v.json()
    if not d["user"]["profile_complete"]:
        requests.post(f"{BASE_URL}/api/auth/signup", json={"name": "Test User", "email": "t@example.com", "age": 25, "gender": "Other"}, headers={"Authorization": f"Bearer {d['token']}"})
    return d


def hdr(tok):
    return {"Authorization": f"Bearer {tok}"}


@pytest.fixture(scope="module")
def shopper():
    phone = rand_phone()
    while phone == ADMIN_PHONE:
        phone = rand_phone()
    data = login(phone)
    return {"phone": phone, "token": data["token"]}


@pytest.fixture(scope="module")
def admin():
    data = login(ADMIN_PHONE)
    assert data["user"]["is_admin"] is True
    return {"phone": ADMIN_PHONE, "token": data["token"]}


# ---- Auth ----
class TestAuth:
    def test_otp_request_returns_demo_otp(self):
        p = rand_phone()
        r = requests.post(f"{BASE_URL}/api/auth/otp/request", json={"phone": p})
        assert r.status_code == 200
        d = r.json()
        assert d["phone"] == p and len(d["demo_otp"]) == 4 and d["demo_otp"].isdigit()

    @pytest.mark.parametrize("bad", ["12345", "1234567890", "98765432101", "abc"])
    def test_invalid_phone_422(self, bad):
        r = requests.post(f"{BASE_URL}/api/auth/otp/request", json={"phone": bad})
        assert r.status_code == 422

    def test_wrong_otp_400_then_correct(self):
        p = rand_phone()
        otp = requests.post(f"{BASE_URL}/api/auth/otp/request", json={"phone": p}).json()["demo_otp"]
        wrong = "0000" if otp != "0000" else "1111"
        r = requests.post(f"{BASE_URL}/api/auth/otp/verify", json={"phone": p, "otp": wrong})
        assert r.status_code == 400
        r = requests.post(f"{BASE_URL}/api/auth/otp/verify", json={"phone": p, "otp": otp})
        assert r.status_code == 200
        d = r.json()
        assert isinstance(d["token"], str) and d["user"]["phone"] == p and d["user"]["is_admin"] is False
        me = requests.get(f"{BASE_URL}/api/auth/me", headers=hdr(d["token"]))
        assert me.status_code == 200 and me.json()["phone"] == p and me.json()["is_admin"] is False and me.json()["name"] == ""
        # otp is single use
        r2 = requests.post(f"{BASE_URL}/api/auth/otp/verify", json={"phone": p, "otp": otp})
        assert r2.status_code == 400

    def test_me_requires_auth(self):
        assert requests.get(f"{BASE_URL}/api/auth/me").status_code == 401
        assert requests.get(f"{BASE_URL}/api/auth/me", headers=hdr("bogus")).status_code == 401

    def test_logout_invalidates(self):
        d = login(rand_phone())
        assert requests.post(f"{BASE_URL}/api/auth/logout", headers=hdr(d["token"])).status_code == 200
        assert requests.get(f"{BASE_URL}/api/auth/me", headers=hdr(d["token"])).status_code == 401


# ---- Reviews ----
class TestReviews:
    def test_public_only_approved(self):
        r = requests.get(f"{BASE_URL}/api/reviews")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 4
        assert all(x["status"] == "approved" for x in data)
        assert all("user_phone" not in x and "_id" not in x for x in data)
        names = {x["name"] for x in data}
        assert {"Ananya Sharma", "Rahul Venkatesh", "Pooja Mehta", "Imran Qureshi"} <= names

    def test_post_requires_auth(self):
        r = requests.post(f"{BASE_URL}/api/reviews", json={"name": "TEST_x", "store": "Myntra", "rating": 5, "comment": "long enough comment"})
        assert r.status_code == 401

    def test_validation(self, shopper):
        r = requests.post(f"{BASE_URL}/api/reviews", headers=hdr(shopper["token"]),
                          json={"name": "TEST_x", "store": "Myntra", "rating": 6, "comment": "short"})
        assert r.status_code == 422

    def test_full_moderation_flow(self, shopper, admin):
        payload = {"name": "TEST_Reviewer", "city": "Pune", "store": "Myntra", "rating": 4,
                   "savings": "₹100", "comment": "TEST_ review comment long enough"}
        r = requests.post(f"{BASE_URL}/api/reviews", headers=hdr(shopper["token"]), json=payload)
        assert r.status_code == 200
        rv = r.json()
        assert rv["status"] == "pending" and rv["name"] == "TEST_Reviewer" and "_id" not in rv
        rid = rv["id"]
        try:
            pub = requests.get(f"{BASE_URL}/api/reviews").json()
            assert rid not in [x["id"] for x in pub]
            mine = requests.get(f"{BASE_URL}/api/reviews/mine", headers=hdr(shopper["token"])).json()
            assert any(x["id"] == rid and x["status"] == "pending" for x in mine)
            # non-admin forbidden
            assert requests.get(f"{BASE_URL}/api/admin/reviews", headers=hdr(shopper["token"])).status_code == 403
            assert requests.post(f"{BASE_URL}/api/admin/reviews/{rid}/approve", headers=hdr(shopper["token"])).status_code == 403
            # admin list
            q = requests.get(f"{BASE_URL}/api/admin/reviews", headers=hdr(admin["token"]))
            assert q.status_code == 200 and any(x["id"] == rid for x in q.json())
            # bad action / missing
            assert requests.post(f"{BASE_URL}/api/admin/reviews/{rid}/foo", headers=hdr(admin["token"])).status_code == 400
            assert requests.post(f"{BASE_URL}/api/admin/reviews/nope-id/approve", headers=hdr(admin["token"])).status_code == 404
            # approve
            a = requests.post(f"{BASE_URL}/api/admin/reviews/{rid}/approve", headers=hdr(admin["token"]))
            assert a.status_code == 200 and a.json()["status"] == "approved"
            pub = requests.get(f"{BASE_URL}/api/reviews").json()
            assert rid in [x["id"] for x in pub]
        finally:
            # unpublish test review
            j = requests.post(f"{BASE_URL}/api/admin/reviews/{rid}/reject", headers=hdr(admin["token"]))
            assert j.status_code == 200
        pub = requests.get(f"{BASE_URL}/api/reviews").json()
        assert rid not in [x["id"] for x in pub]


# ---- Wallet ----
class TestWallet:
    def test_requires_auth(self):
        assert requests.get(f"{BASE_URL}/api/wallet").status_code == 401

    def test_new_user_preview_cashback(self, shopper):
        r = requests.get(f"{BASE_URL}/api/wallet", headers=hdr(shopper["token"]))
        assert r.status_code == 200
        w = r.json()
        assert w["pending_total"] == 92 and w["confirmed_total"] == 45
        st = {(c["store"], c["amount"], c["status"]) for c in w["cashback"]}
        assert ("Myntra", 92, "Pending") in st and ("BigBasket", 45, "Confirmed") in st
        assert len(w["cashback"]) == 2

    def test_relogin_does_not_reseed(self, shopper):
        login(shopper["phone"])
        w = requests.get(f"{BASE_URL}/api/wallet", headers=hdr(shopper["token"])).json()
        assert len(w["cashback"]) == 2

    def test_selection_crud_and_ownership(self, shopper):
        other = login(rand_phone())
        body = {"brand": "Myntra", "face_value": 2000, "discount_pct": 8, "cashback_pct": 5, "stackable": True}
        r = requests.post(f"{BASE_URL}/api/wallet/selections", headers=hdr(shopper["token"]), json=body)
        assert r.status_code == 200
        s = r.json()
        assert s["you_pay"] == 1840 and s["est_cashback"] == 92 and "user_phone" not in s and "_id" not in s
        sid = s["id"]
        w = requests.get(f"{BASE_URL}/api/wallet", headers=hdr(shopper["token"])).json()
        assert any(x["id"] == sid for x in w["selections"])
        # other user can't delete
        assert requests.delete(f"{BASE_URL}/api/wallet/selections/{sid}", headers=hdr(other["token"])).status_code == 404
        # owner deletes
        assert requests.delete(f"{BASE_URL}/api/wallet/selections/{sid}", headers=hdr(shopper["token"])).status_code == 200
        w = requests.get(f"{BASE_URL}/api/wallet", headers=hdr(shopper["token"])).json()
        assert not any(x["id"] == sid for x in w["selections"])
        assert requests.delete(f"{BASE_URL}/api/wallet/selections/{sid}", headers=hdr(shopper["token"])).status_code == 404

    def test_non_stackable_selection(self, shopper):
        body = {"brand": "AJIO", "face_value": 1000, "discount_pct": 9, "cashback_pct": 4, "stackable": False}
        s = requests.post(f"{BASE_URL}/api/wallet/selections", headers=hdr(shopper["token"]), json=body).json()
        assert s["you_pay"] == 910 and s["est_cashback"] == 0
        requests.delete(f"{BASE_URL}/api/wallet/selections/{s['id']}", headers=hdr(shopper["token"]))

    def test_selection_validation(self, shopper):
        r = requests.post(f"{BASE_URL}/api/wallet/selections", headers=hdr(shopper["token"]),
                          json={"brand": "X", "face_value": 0, "discount_pct": 8, "cashback_pct": 5})
        assert r.status_code == 422

    def test_order_claim(self, shopper):
        r = requests.post(f"{BASE_URL}/api/wallet/order-claims", headers=hdr(shopper["token"]),
                          json={"store": "Myntra", "order_id": "TEST_ORD123", "amount": 1500})
        assert r.status_code == 200
        c = r.json()
        assert c["status"] == "Under review" and c["order_id"] == "TEST_ORD123"
        w = requests.get(f"{BASE_URL}/api/wallet", headers=hdr(shopper["token"])).json()
        assert any(x["id"] == c["id"] for x in w["order_claims"])
        bad = requests.post(f"{BASE_URL}/api/wallet/order-claims", headers=hdr(shopper["token"]),
                            json={"store": "Myntra", "order_id": "ab", "amount": 1500})
        assert bad.status_code == 422
