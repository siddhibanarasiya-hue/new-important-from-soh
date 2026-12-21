# Wallet: preview gift card orders seeded once per user (GET /api/wallet giftcard_orders)
import os
import random
import concurrent.futures as cf
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')


def login():
    phone = f"9{random.randint(100000000, 999999999)}"
    otp = requests.post(f"{BASE_URL}/api/auth/otp/request", json={"phone": phone}).json()["demo_otp"]
    tok = requests.post(f"{BASE_URL}/api/auth/otp/verify", json={"phone": phone, "otp": otp}).json()["token"]
    requests.post(f"{BASE_URL}/api/auth/signup", json={"name": "Test User", "email": "t@example.com", "age": 25, "gender": "Other"}, headers={"Authorization": f"Bearer {tok}"})
    return {"Authorization": f"Bearer {tok}"}


def test_wallet_requires_auth():
    assert requests.get(f"{BASE_URL}/api/wallet").status_code == 401


def test_giftcard_orders_seeded_shape():
    h = login()
    d = requests.get(f"{BASE_URL}/api/wallet", headers=h).json()
    orders = d["giftcard_orders"]
    assert len(orders) == 2
    assert [o["brand"] for o in orders] == ["Myntra", "Nykaa"]  # newest first
    myn, nyk = orders
    assert myn["status"] == "Delivered" and myn["face_value"] == 2000 and myn["paid"] == 1840
    assert len(myn["card_number"].replace(" ", "")) == 16 and len(myn["pin"]) == 6 and myn["valid_till"]
    assert nyk["status"] == "Issuing at launch" and nyk["card_number"] is None and nyk["pin"] is None
    for o in orders:
        assert "_id" not in o and "user_phone" not in o
        assert o["order_ref"].startswith("YC-GC-") and o["preview"] is True and isinstance(o["id"], str)


def test_giftcard_orders_idempotent():
    h = login()
    a = requests.get(f"{BASE_URL}/api/wallet", headers=h).json()["giftcard_orders"]
    b = requests.get(f"{BASE_URL}/api/wallet", headers=h).json()["giftcard_orders"]
    assert [o["id"] for o in a] == [o["id"] for o in b] and len(b) == 2


def test_giftcard_orders_concurrent_first_load():
    # Two parallel first loads (e.g. React StrictMode double effect) should not double-seed
    h = login()
    with cf.ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda _: requests.get(f"{BASE_URL}/api/wallet", headers=h).json(), range(4)))
    final = requests.get(f"{BASE_URL}/api/wallet", headers=h).json()["giftcard_orders"]
    assert len(final) == 2, f"double seeded: {len(final)} orders"
