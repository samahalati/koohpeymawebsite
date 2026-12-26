from datetime import timedelta

import pytest
from django.core.management import call_command
from django.utils import timezone

from apps.content.models import Article, ContactMessage, Subscriber

pytestmark = pytest.mark.django_db


def test_future_articles_are_hidden(api):
    Article.objects.create(slug="now", title="-", excerpt="-", body="-", cover="a.webp")
    later = timezone.now() + timedelta(days=1)
    Article.objects.create(slug="later", title="-", excerpt="-", body="-", cover="a.webp", published_at=later)
    assert [row["slug"] for row in api.get("/api/articles").json()] == ["now"]
    assert api.get("/api/articles/later").status_code == 404


def test_newsletter_twice_is_fine(api):
    for _ in range(2):
        assert api.post("/api/newsletter", {"phone": "09123456789"}).status_code == 204
    assert Subscriber.objects.count() == 1


def test_contact_message_is_stored(api):
    api.post("/api/contact", {"name": "آزمون", "phone": "09123456789", "message": "سلام\nكفش 42 داريد؟"})
    assert ContactMessage.objects.get().message == "سلام\nکفش ۴۲ دارید؟"


def test_seed_and_export(api, settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path / "media"
    call_command("seed")
    call_command("seed")
    assert api.get("/api/products").json()["count"] == 23
    assert api.get("/api/products?weekly_offer=true").json()["count"] == 5
    for path in ("products?page_size=48", "categories", "articles", "schema"):
        assert api.get(f"/api/{path}").status_code == 200
    call_command("export_demo", tmp_path / "public")
    assert (tmp_path / "public" / "demo" / "data.json").exists()
