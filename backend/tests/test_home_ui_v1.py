# Home UI v1 (finalized PDF) - read-only checks on the public banners/catalog that drive the home page
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")


@pytest.fixture(scope="module")
def banners():
    r = requests.get(f"{BASE_URL}/api/banners", timeout=30)
    assert r.status_code == 200
    return r.json()


# Hero: title with *stars* highlight, subtitle, no overline
def test_hero_banner(banners):
    h = banners["hero"]
    assert h["title"] == "We do the math; *You keep the savings*."
    assert h["subtitle"].startswith("YuktiCart stacks gift card discounts and cashback")
    assert h.get("overline", "") == ""
    assert h["active"] is True


# Section titles from the PDF
@pytest.mark.parametrize("key,title", [
    ("spotlight", "Top deals right now"),
    ("categories", "Categories to Shop"),
    ("brands", "Your Go-To Brands"),
    ("reviews", "Don't Just Take Our Word for It."),
])
def test_section_titles(banners, key, title):
    assert key in banners, f"{key} banner missing"
    assert banners[key]["title"] == title


# How it works title + wallet button
def test_how_and_wallet(banners):
    how = next((v for k, v in banners.items() if "how" in k), None)
    assert how and how["title"] == "Save Before You Shop. Earn After You Shop."
    assert banners["wallet"]["button_label"] == "Open Wallet"


# Why-we-built hidden on home
def test_why_we_built_hidden(banners):
    assert banners["why-we-built"]["active"] is False


# Admin banner update requires admin
def test_admin_banner_update_requires_auth():
    r = requests.put(f"{BASE_URL}/api/admin/banners/hero", json={"title": "x"}, timeout=30)
    assert r.status_code in (401, 403)
