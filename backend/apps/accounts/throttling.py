from django.core.exceptions import ValidationError
from rest_framework.throttling import SimpleRateThrottle

from apps.common.text import normalize_mobile


class AccountThrottle(SimpleRateThrottle):
    """Guesses at one account, counted together whatever addresses they come from."""

    scope = "account"

    def get_cache_key(self, request, view):
        try:
            phone = normalize_mobile(request.data["phone"])
        except (KeyError, TypeError, ValidationError):
            # not a number that can sign in; the form itself refuses it
            return None
        return self.cache_format % {"scope": self.scope, "ident": phone}
