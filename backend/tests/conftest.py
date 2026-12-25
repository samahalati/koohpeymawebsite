import pytest
from django.core.cache import cache
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.catalog.models import Category, Product


@pytest.fixture(autouse=True)
def fresh_throttles():
    cache.clear()


@pytest.fixture
def api():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user("09120000000", "a-long-password", full_name="آزمون")


@pytest.fixture
def make_product(db):
    category = Category.objects.create(name="کوله‌پشتی", slug="packs", image="categories/packs.webp")

    def make(slug="pack", **values):
        defaults = {"name": slug, "kind": "کوله", "summary": "-", "description": "-", "price": 1_000_000, "stock": 5}
        return Product.objects.create(slug=slug, category=category, **{**defaults, **values})

    return make


@pytest.fixture
def customer():
    return {
        "full_name": "مشتری آزمون",
        "phone": "۰۹۱۲ ۳۴۵ ۶۷۸۹",
        "province": "تهران",
        "city": "تهران",
        "address": "خیابان نمونه، پلاک ۱",
        "postal_code": "۱۲۳۴۵۶۷۸۹۰",
    }
