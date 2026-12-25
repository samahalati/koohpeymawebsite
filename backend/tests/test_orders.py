from datetime import timedelta

import pytest
from django.utils import timezone

from apps.orders import services
from apps.orders.models import Order

pytestmark = pytest.mark.django_db


def checkout(api, customer, *lines):
    lines = [{"slug": slug, "quantity": quantity} for slug, quantity in lines]
    return api.post("/api/orders", {**customer, "lines": lines}, format="json")


def test_quote_prices_from_the_database_and_caps_to_stock(api, make_product):
    make_product("pack", discount_percent=10, stock=3)
    lines = [{"slug": "pack", "quantity": 9, "price": 1}, {"slug": "unknown", "quantity": 1}]
    quote = api.post("/api/orders/quote", {"lines": lines}, format="json").json()
    assert [(line["product"]["slug"], line["quantity"]) for line in quote["lines"]] == [("pack", 3)]
    assert (quote["subtotal"], quote["total"]) == (2_700_000, 2_880_000)


def test_shipping_is_free_above_the_limit(api, make_product):
    make_product("tent", price=20_000_000)
    quote = api.post("/api/orders/quote", {"lines": [{"slug": "tent", "quantity": 1}]}, format="json").json()
    assert quote["shipping_fee"] == 0


def test_paid_order_keeps_the_stock(api, make_product, customer):
    product = make_product("pack")
    placed = checkout(api, customer, ("pack", 2))
    assert placed.status_code == 201
    code = placed.json()["code"]
    assert placed.json()["payment_url"] == f"/pay/{code}"
    product.refresh_from_db()
    assert product.stock == 3

    paid = api.post(f"/api/orders/{code}/payment", {"outcome": "success"}).json()
    assert paid["status"] == "paid"
    product.refresh_from_db()
    assert (product.stock, product.sold_count) == (3, 2)
    # the same payment cannot be used, or taken back, a second time
    assert api.post(f"/api/orders/{code}/payment", {"outcome": "cancel"}).status_code == 400
    assert Order.objects.get(code=code).status == "paid"


def test_cancelled_payment_returns_the_stock(api, make_product, customer):
    product = make_product("pack")
    code = checkout(api, customer, ("pack", 2)).json()["code"]
    assert api.post(f"/api/orders/{code}/payment", {"outcome": "cancel"}).json()["status"] == "cancelled"
    product.refresh_from_db()
    assert (product.stock, product.sold_count) == (5, 0)


def test_cannot_buy_more_than_the_stock(api, make_product, customer):
    product = make_product("pack", stock=1)
    assert checkout(api, customer, ("pack", 2)).status_code == 400
    product.refresh_from_db()
    assert product.stock == 1
    assert not Order.objects.exists()


def test_old_orders_keep_their_price(api, make_product, customer):
    product = make_product("pack")
    code = checkout(api, customer, ("pack", 1)).json()["code"]
    product.price = 9_000_000
    product.save()
    order = api.post("/api/orders/track", {"code": code.lower(), "phone": "09123456789"}).json()
    assert order["items"][0]["unit_price"] == 1_000_000


def test_tracking_needs_the_right_phone(api, make_product, customer):
    make_product("pack")
    code = checkout(api, customer, ("pack", 1)).json()["code"]
    assert api.post("/api/orders/track", {"code": code, "phone": "09120000001"}).status_code == 404


def test_wrong_address_is_explained_per_field(api, make_product, customer):
    make_product("pack")
    answer = checkout(api, {**customer, "postal_code": "12", "phone": "1"}, ("pack", 1))
    assert answer.status_code == 400
    assert set(answer.json()["fields"]) == {"postal_code", "phone"}


def test_stale_orders_free_their_stock(api, make_product, customer):
    product = make_product("pack")
    checkout(api, customer, ("pack", 2))
    Order.objects.update(created_at=timezone.now() - timedelta(hours=3))
    assert services.cancel_stale() == 1
    product.refresh_from_db()
    assert product.stock == 5


def test_my_orders_are_mine(api, make_product, customer, user):
    make_product("pack")
    checkout(api, customer, ("pack", 1))
    assert api.get("/api/orders/mine").status_code == 403
    api.force_authenticate(user)
    checkout(api, customer, ("pack", 1))
    assert len(api.get("/api/orders/mine").json()) == 1
