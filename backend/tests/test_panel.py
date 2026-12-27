import json
from datetime import timedelta
from io import BytesIO

import pytest
from django.contrib.auth.models import Permission
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.utils import timezone
from PIL import Image

from apps.accounts.models import User
from apps.catalog.models import Category
from apps.content.models import Article, ContactMessage
from apps.orders import samples
from apps.orders.models import Order

pytestmark = pytest.mark.django_db
PRODUCT = {
    "slug": "stove",
    "name": "شعله",
    "kind": "اجاق",
    "category": "packs",
    "summary": "۹۰ گرم",
    "description": "اجاق سرکپسولی.",
    "price": 2_000_000,
    "discount_percent": 10,
    "offer_ends_at": None,
    "stock": 4,
    "is_active": True,
    "facts": [{"label": "وزن", "value": "۹۰ گرم"}, {"label": "جنس", "value": "تیتانیوم"}],
}


@pytest.fixture(autouse=True)
def media_folder(settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path


@pytest.fixture
def staff(api, db):
    api.force_authenticate(User.objects.create_superuser("09121111111", "a-long-password", full_name="مدیر"))
    return api


def picture(name="photo.png", size=(40, 30), kind="PNG"):
    out = BytesIO()
    Image.new("RGB", size, "red").save(out, kind)
    return SimpleUploadedFile(name, out.getvalue())


def order(status="paid", total=1_000_000, age=0, phone="09120000001", **values):
    moment = timezone.now() - timedelta(days=age)
    row = Order.objects.create(
        status=status, full_name="آزمون", phone=phone, subtotal=total, shipping_fee=0, total=total,
        paid_at=None if status == "pending" else moment, **values,
    )  # fmt: skip
    Order.objects.filter(pk=row.pk).update(created_at=moment)
    return row


def test_only_staff_get_in(api, user):
    assert api.get("/api/panel/dashboard").status_code == 403
    api.force_authenticate(user)
    assert api.get("/api/panel/products").status_code == 403


def test_staff_can_do_only_what_they_were_given(api, user, make_product):
    product = make_product()
    user.is_staff = True
    user.save()
    user.user_permissions.add(Permission.objects.get(codename="view_product"))
    api.force_authenticate(user)
    assert api.get("/api/panel/products").status_code == 200
    assert api.get("/api/panel/orders").status_code == 403
    assert api.patch(f"/api/panel/products/{product.pk}", {"stock": 1}).status_code == 403
    assert api.put(f"/api/panel/products/{product.pk}/spin").status_code == 403
    user.user_permissions.add(Permission.objects.get(codename="change_product"))
    api.force_authenticate(User.objects.get(pk=user.pk))
    assert api.put(f"/api/panel/products/{product.pk}/spin").status_code == 200


def test_dashboard_compares_with_the_period_before(staff, make_product):
    make_product(stock=2)
    order(total=3_000_000, age=1)
    order(total=1_000_000, age=2)
    order(total=1_000_000, age=9, phone="09120000002")
    order(status="cancelled", total=9_000_000, age=1)
    order(status="pending", total=9_000_000)
    ContactMessage.objects.create(name="آزمون", phone="09120000001", message="سلام")

    data = staff.get("/api/panel/dashboard?days=7").json()
    assert data["sales"] == {"value": 4_000_000, "previous": 1_000_000}
    assert data["orders"] == {"value": 2, "previous": 1}
    assert data["basket"] == {"value": 2_000_000, "previous": 1_000_000}
    assert len(data["series"]) == 7
    assert sum(day["sales"] for day in data["series"]) == 4_000_000
    assert sum(day["before"] for day in data["series"]) == 1_000_000
    assert data["todo"] == {"to_ship": 3, "messages": 1, "low_stock": 1}
    assert [each["total"] for each in data["waiting"]] == [1_000_000, 1_000_000, 3_000_000], "the oldest comes first"
    assert staff.get("/api/panel/dashboard?days=5").status_code == 400


def test_create_edit_and_hide_a_product(staff, api, make_product):
    make_product()
    created = staff.post("/api/panel/products", PRODUCT, format="json")
    assert created.status_code == 201, created.json()
    pk = created.json()["id"]
    assert [fact["label"] for fact in created.json()["facts"]] == ["وزن", "جنس"]

    changed = staff.patch(f"/api/panel/products/{pk}", {"facts": PRODUCT["facts"][1:], "price": 5}, format="json")
    assert (changed.json()["price"], len(changed.json()["facts"])) == (5, 1)
    assert api.get("/api/products/stove").status_code == 200
    staff.patch(f"/api/panel/products/{pk}", {"is_active": False}, format="json")
    assert api.get("/api/products/stove").status_code == 404
    assert staff.get("/api/panel/products?state=hidden").json()["count"] == 1
    twice = staff.post("/api/panel/products", PRODUCT, format="json")
    assert twice.status_code == 400 and "slug" in twice.json()["fields"]


def test_colours_and_sizes_are_set_with_the_product(staff, api, make_product):
    product, address = make_product(), "/api/panel/products"
    options = [
        {"kind": "color", "label": "آبی", "swatch": "#1c82b3", "in_stock": True},
        {"kind": "size", "label": "۴۲", "swatch": "", "in_stock": False},
    ]
    saved = staff.patch(f"{address}/{product.pk}", {"options": options}, format="json")
    assert saved.status_code == 200 and saved.data["options"] == options
    assert api.get(f"/api/products/{product.slug}").data["options"] == options
    # typed with another keyboard, stored in one form; the colour's code is not text
    typed = [{**options[0], "label": "آبي", "swatch": "#123456"}, {**options[1], "label": "42"}]
    stored = staff.patch(f"{address}/{product.pk}", {"options": typed}, format="json").data["options"]
    assert [(each["label"], each["swatch"]) for each in stored] == [("آبی", "#123456"), ("۴۲", "")]
    staff.patch(f"{address}/{product.pk}", {"options": options}, format="json")
    # another field alone leaves them be
    assert staff.patch(f"{address}/{product.pk}", {"stock": 1}, format="json").data["options"] == options
    assert staff.patch(f"{address}/{product.pk}", {"options": options * 2}, format="json").status_code == 400


def test_photos_are_stored_in_the_wanted_order(staff, make_product, tmp_path, django_capture_on_commit_callbacks):
    url = f"/api/panel/products/{make_product().pk}/images"

    def arrange(layout, *files):
        with django_capture_on_commit_callbacks(execute=True):
            return staff.put(url, {"layout": json.dumps(layout), "files": files})

    first = arrange(
        [{"file": 0, "is_cutout": True}, {"file": 1}], picture("a.png"), picture("b.jpg", (3000, 1500), "JPEG")
    )
    images = first.json()["images"]
    assert [image["is_cutout"] for image in images] == [True, False]
    stored = sorted(tmp_path.glob("products/*.webp"))
    assert len(stored) == 2 and max(max(Image.open(path).size) for path in stored) == 1600

    second = arrange([{"id": images[1]["id"]}, {"file": 0}], picture("c.png")).json()["images"]
    assert second[0]["url"] == images[1]["url"]
    assert len(list(tmp_path.glob("products/*.webp"))) == 2
    assert arrange([{"id": images[0]["id"]}]).status_code == 400
    assert arrange([{"file": 0}], SimpleUploadedFile("x.png", b"not a picture")).status_code == 400
    assert arrange([{"file": 0}], picture("x.png", kind="TIFF")).status_code == 400
    assert arrange([{"file": 3}]).status_code == 400
    # a refused request leaves everything as it was
    assert len(staff.get(url.removesuffix("/images")).json()["images"]) == 2


def test_a_turn_of_photos_makes_the_product_3d(staff, api, make_product, tmp_path, django_capture_on_commit_callbacks):
    product = make_product()
    url = f"/api/panel/products/{product.pk}/spin"
    assert staff.put(url, {"files": [picture() for _ in range(5)]}).status_code == 400
    assert len(staff.put(url, {"files": [picture() for _ in range(12)]}).json()["spin"]) == 12
    assert api.get("/api/products?has_3d=true").json()["count"] == 1
    assert len(api.get("/api/products/pack").json()["spin"]) == 12
    with django_capture_on_commit_callbacks(execute=True):
        assert staff.put(url).json()["spin"] == []
    assert not list(tmp_path.glob("spins/*"))
    assert api.get("/api/products?has_3d=true").json()["count"] == 0


def test_only_a_real_glb_becomes_the_model(staff, make_product):
    url = f"/api/panel/products/{make_product().pk}/model"
    assert staff.put(url, {"file": SimpleUploadedFile("shoe.glb", b"PK zip")}).status_code == 400
    assert staff.put(url, {"file": SimpleUploadedFile("shoe.glb", b"glTF rest")}).json()["model_url"].endswith(".glb")
    assert staff.put(url).json()["model_url"] is None


def test_an_ordered_product_cannot_be_deleted(staff, make_product):
    sold, unsold = make_product("sold"), make_product("unsold")
    order().items.create(product=sold, name="-", unit_price=1, quantity=1)
    assert staff.delete(f"/api/panel/products/{sold.pk}").status_code == 400
    assert staff.delete(f"/api/panel/products/{unsold.pk}").status_code == 204


def test_order_moves_one_step_at_a_time(staff, api, make_product):
    product = make_product(stock=3, sold_count=2)
    row = order()
    row.items.create(product=product, name="-", unit_price=1, quantity=2)
    url = f"/api/panel/orders/{row.code}/move"
    assert staff.post(url, {"status": "delivered"}).status_code == 400
    assert staff.post(url, {"status": "paid"}).status_code == 400
    sent = staff.post(url, {"status": "shipped", "tracking_code": "۱۲۳۴"}).json()
    assert (sent["status"], sent["tracking_code"]) == ("shipped", "1234")
    assert api.post("/api/orders/track", {"code": row.code, "phone": row.phone}).json()["tracking_code"] == "1234"
    assert staff.post(url, {"status": "cancelled"}).status_code == 400
    assert staff.post(url, {"status": "delivered"}).json()["status"] == "delivered"


def test_calling_off_a_paid_order_puts_the_goods_back(staff, make_product):
    product = make_product(stock=3, sold_count=2)
    row = order()
    row.items.create(product=product, name="-", unit_price=1, quantity=2)
    assert staff.post(f"/api/panel/orders/{row.code}/move", {"status": "cancelled"}).json()["status"] == "cancelled"
    product.refresh_from_db()
    assert (product.stock, product.sold_count) == (5, 0)


def test_orders_and_customers_are_found_by_name_or_phone(staff):
    order(total=5, phone="09123334444")
    order(status="pending", total=7, phone="09123334444")
    order(phone="09125556666")
    assert staff.get("/api/panel/orders?search=۳۳۳۴").json()["count"] == 2
    assert staff.get("/api/panel/orders?status=pending").json()["count"] == 1
    Order.objects.filter(pk=order(phone="09127778888").pk).update(full_name="آرمان ۲")
    for address in ("orders", "customers"):
        assert [staff.get(f"/api/panel/{address}?search={two}").json()["count"] for two in ("آرمان 2", "آرمان ۲")] == [
            1,
            1,
        ]
    found = staff.get("/api/panel/customers?search=3334").json()["results"]
    assert [(row["orders"], row["spent"]) for row in found] == [(1, 5)]


def test_category_with_stories(staff, api):
    assert staff.post("/api/panel/categories", {"name": "اجاق", "slug": "stoves"}).status_code == 400
    made = staff.post("/api/panel/categories", {"name": "اجاق", "slug": "stoves", "icon": "cooking", "file": picture()})
    assert made.status_code == 201, made.json()
    url = f"/api/panel/categories/{made.json()['id']}"
    layout = json.dumps([{"file": 0, "caption": "کپسول را سرد نگه دار"}])
    assert staff.put(f"{url}/stories", {"layout": layout, "files": [picture()]}).status_code == 200
    assert api.get("/api/categories").json()[-1]["icon"] == "cooking"
    assert api.get("/api/categories").json()[-1]["stories"][0]["caption"] == "کپسول را سرد نگه دار"
    assert staff.delete(url).status_code == 204


def test_category_with_products_stays(staff, make_product):
    make_product()
    assert staff.delete(f"/api/panel/categories/{Category.objects.get().pk}").status_code == 400


def test_article_and_message(staff, api, django_capture_on_commit_callbacks):
    text = {"title": "چادر خیس", "slug": "wet-tent", "excerpt": "-", "body": "متن"}
    made = staff.post("/api/panel/articles", {**text, "file": picture()})
    assert made.status_code == 201, made.json()
    assert api.get("/api/articles/wet-tent").status_code == 200
    old = Article.objects.get().cover.name
    staff.put(f"/api/panel/articles/{made.json()['id']}/image", {"file": picture()})
    kept = Article.objects.get().cover
    assert kept.name != old
    broken = SimpleUploadedFile("photo.png", b"not a picture")
    with django_capture_on_commit_callbacks(execute=True):
        assert staff.put(f"/api/panel/articles/{made.json()['id']}/image", {"file": broken}).status_code == 400
    assert Article.objects.get().cover.name == kept.name and kept.storage.exists(kept.name)

    message = ContactMessage.objects.create(name="آزمون", phone="09120000001", message="سلام")
    done = staff.patch(f"/api/panel/messages/{message.pk}", {"is_answered": True, "message": "دستکاری"})
    assert done.json()["is_answered"] and done.json()["message"] == "سلام"
    assert staff.get("/api/panel/messages?is_answered=false").json()["count"] == 0


def test_samples_come_and_go_without_touching_real_orders(make_product, tmp_path):
    make_product()
    real = order()
    call_command("sample_orders")
    assert Order.objects.count() > 100
    call_command("export_demo", tmp_path)
    exported = json.loads((tmp_path / "demo" / "panel.json").read_text("utf-8"))["orders"]
    assert exported and all(row["code"].startswith(samples.CODE) for row in exported)
    call_command("sample_orders", "--remove")
    assert list(Order.objects.all()) == [real]


def test_seed_leaves_an_edited_shop_alone(make_product):
    make_product("mine")
    call_command("seed")
    assert Category.objects.count() == 1
