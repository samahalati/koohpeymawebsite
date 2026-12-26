import pytest
from rest_framework.test import APIClient

from apps.accounts.models import User

pytestmark = pytest.mark.django_db
NEW = {"phone": "۰۹۱۲۳۴۵۶۷۸۹", "password": "kooh-o-kamar-88", "full_name": "کاربر تازه"}


def browser():
    client = APIClient(enforce_csrf_checks=True)
    client.credentials(HTTP_X_CSRFTOKEN=client.get("/api/auth/session").json()["csrf_token"])
    return client


def test_register_login_logout_like_a_browser():
    client = browser()
    created = client.post("/api/auth/register", NEW)
    assert created.status_code == 201
    client.credentials(HTTP_X_CSRFTOKEN=created.json()["csrf_token"])
    assert client.get("/api/auth/session").json()["user"]["phone"] == "09123456789"
    assert client.post("/api/auth/logout").status_code == 204
    assert client.get("/api/auth/session").json()["user"] is None

    again = browser()
    assert again.post("/api/auth/login", {**NEW, "password": "wrong"}).status_code == 400
    assert again.post("/api/auth/login", NEW).status_code == 200


def test_login_without_csrf_token_is_refused():
    assert APIClient(enforce_csrf_checks=True).post("/api/auth/login", NEW).status_code == 403


@pytest.mark.parametrize("rights", [{"is_staff": True}, {"is_superuser": True}, {}])
def test_the_server_says_who_runs_the_shop(api, user, rights):
    User.objects.filter(pk=user.pk).update(**rights)
    signed_in = api.post("/api/auth/login", {"phone": user.phone, "password": "a-long-password"}).json()["user"]
    assert signed_in["is_staff"] is bool(rights)
    # nobody can give themselves the panel
    assert api.patch("/api/auth/profile", {"is_staff": True, "is_superuser": True}).json()["is_staff"] is bool(rights)
    assert (api.get("/api/panel/products").status_code == 200) is ("is_superuser" in rights)


def test_phone_is_unique(api, user):
    answer = api.post("/api/auth/register", {**NEW, "phone": user.phone})
    assert "phone" in answer.json()["fields"]


def test_login_is_throttled(api):
    codes = {api.post("/api/auth/login", NEW).status_code for _ in range(25)}
    assert 429 in codes
