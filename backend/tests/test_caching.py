import pytest

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def kept_answers(settings):
    settings.CATALOGUE_CACHE_SECONDS = 60


def test_a_second_visit_does_not_reach_the_database(api, make_product, django_assert_num_queries):
    make_product()
    addresses = ["/api/categories", "/api/products?ordering=price", "/api/products/pack", "/api/articles"]
    first = [api.get(address).json() for address in addresses]
    with django_assert_num_queries(0):
        assert [api.get(address).json() for address in addresses] == first


def test_every_change_shows_at_once(api, make_product, customer, django_capture_on_commit_callbacks):
    with django_capture_on_commit_callbacks(execute=True):
        product = make_product(stock=5)
    assert api.get("/api/products/pack").json()["stock"] == 5
    with django_capture_on_commit_callbacks(execute=True):
        product.price = 2_000_000
        product.save()
    assert api.get("/api/products/pack").json()["price"] == 2_000_000
    with django_capture_on_commit_callbacks(execute=True):
        api.post("/api/orders", {**customer, "lines": [{"slug": "pack", "quantity": 2}]}, format="json")
    assert api.get("/api/products/pack").json()["stock"] == 3
    with django_capture_on_commit_callbacks(execute=True):
        product.options.create(kind="size", label="L")
    assert [option["label"] for option in api.get("/api/products/pack").json()["options"]] == ["L"]


def test_a_missing_product_is_not_kept(api, make_product):
    assert api.get("/api/products/pack").status_code == 404
    make_product()
    assert api.get("/api/products/pack").status_code == 200
