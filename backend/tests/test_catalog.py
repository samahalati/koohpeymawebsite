from datetime import timedelta

import pytest
from django.utils import timezone

pytestmark = pytest.mark.django_db


def slugs(response):
    return [row["slug"] for row in response.json()["results"]]


def test_discount_ends_with_the_offer(api, make_product):
    now = timezone.now()
    make_product("running", discount_percent=20, offer_ends_at=now + timedelta(hours=1))
    make_product("over", discount_percent=20, offer_ends_at=now - timedelta(hours=1))
    make_product("always", discount_percent=10)
    prices = {row["slug"]: row["final_price"] for row in api.get("/api/products").json()["results"]}
    assert prices == {"running": 800_000, "over": 1_000_000, "always": 900_000}
    assert slugs(api.get("/api/products?weekly_offer=true")) == ["running"]
    assert set(slugs(api.get("/api/products?on_sale=true"))) == {"running", "always"}


def test_filters_and_order_use_the_final_price(api, make_product):
    make_product("cheap", price=2_000_000, discount_percent=50)
    make_product("dear", price=1_500_000)
    assert slugs(api.get("/api/products?ordering=price")) == ["cheap", "dear"]
    assert slugs(api.get("/api/products?max_price=1200000")) == ["cheap"]
    assert slugs(api.get("/api/products?min_price=1200000")) == ["dear"]
    assert slugs(api.get("/api/products?min_price=1000000&max_price=1500000&ordering=price")) == ["cheap", "dear"]


def test_ends_of_the_price_filter(api, make_product):
    assert api.get("/api/products/price-range").json() == {"lowest": 0, "highest": 0}
    make_product("cheap", price=2_000_000, discount_percent=50)
    make_product("dear", price=1_500_000)
    make_product("hidden", price=9_000_000, is_active=False)
    assert api.get("/api/products/price-range").json() == {"lowest": 1_000_000, "highest": 1_500_000}


def test_search_accepts_arabic_letters(api, make_product):
    make_product("day", kind="کولهٔ تاشو")
    make_product("boot", kind="بوت چرمی")
    assert slugs(api.get("/api/products", {"search": "چرمي"})) == ["boot"]


def test_search_finds_a_number_typed_with_any_digits(api, make_product):
    make_product("day", kind="کولهٔ ۶۵ لیتری")
    make_product("old", kind="کولهٔ 65 لیتری")
    for typed in ("65", "۶۵", "٦٥"):
        assert sorted(slugs(api.get("/api/products", {"search": typed}))) == ["day", "old"]


def test_hidden_products_stay_hidden(api, make_product):
    make_product("gone", is_active=False)
    assert api.get("/api/products/gone").status_code == 404
    assert slugs(api.get("/api/products")) == []


def test_list_does_not_query_per_product(api, make_product, django_assert_max_num_queries):
    for index in range(6):
        make_product(f"p{index}")
    with django_assert_max_num_queries(4):
        assert len(slugs(api.get("/api/products"))) == 6


def test_one_review_per_person(api, make_product, user):
    make_product("pack")
    review = {"rating": 4, "body": "راحت بود"}
    assert api.post("/api/products/pack/reviews", review).status_code == 403
    api.force_authenticate(user)
    assert api.post("/api/products/pack/reviews", review).status_code == 201
    assert api.post("/api/products/pack/reviews", {**review, "rating": 2}).status_code == 200
    assert api.post("/api/products/pack/reviews", {**review, "rating": 9}).status_code == 400
    card = api.get("/api/products/pack").json()
    assert (card["rating"], card["review_count"]) == (2.0, 1)


def test_category_stories_keep_their_order(api, make_product, django_assert_max_num_queries):
    category = make_product().category
    for position, caption in ((2, "دوم"), (1, "اول")):
        category.stories.create(image=f"stories/{position}.webp", caption=caption, position=position)
    with django_assert_max_num_queries(2):
        [row] = api.get("/api/categories").json()
    assert row["stories"] == [
        {"image": "/media/stories/1.webp", "caption": "اول"},
        {"image": "/media/stories/2.webp", "caption": "دوم"},
    ]
