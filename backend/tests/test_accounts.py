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


def test_the_limit_is_per_visitor_and_an_invented_address_does_not_lift_it(api):
    def tries(count, forwarded):
        return {
            api.post(
                "/api/auth/login", {**NEW, "phone": f"091200000{n:02}"}, headers={"X-Forwarded-For": forwarded(n)}
            ).status_code
            for n in range(count)
        }

    assert 429 in tries(25, lambda n: f"10.0.0.{n}, 5.5.5.5")
    assert 429 not in tries(5, lambda n: "6.6.6.6")


def test_guesses_at_one_account_are_counted_together(api, user):
    """However many addresses they come from, and however the number is written."""
    numbers = [user.phone, "+98" + user.phone[1:], "۰9 12" + user.phone[4:]]
    codes = [
        api.post(
            "/api/auth/login",
            {"phone": numbers[n % 3], "password": "wrong"},
            headers={"X-Forwarded-For": f"5.5.5.{n}"},
        ).status_code
        for n in range(11)
    ]
    assert codes == [400] * 10 + [429]
    other = api.post(
        "/api/auth/login", {"phone": "09121111111", "password": "x"}, headers={"X-Forwarded-For": "5.5.5.5"}
    )
    assert other.status_code == 400


def test_personal_answers_are_not_kept_on_the_way(api, user):
    assert "Cache-Control" not in api.get("/api/categories")
    api.force_login(user)
    assert api.get("/api/orders/mine")["Cache-Control"] == "private, no-store"
