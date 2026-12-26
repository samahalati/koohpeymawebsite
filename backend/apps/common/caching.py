"""Answers of the public catalogue, kept for a short while so that a busy hour does not reach the database."""

from functools import wraps
from hashlib import sha256
from uuid import uuid4

from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.db.models.signals import post_delete, post_save
from rest_framework.response import Response

VERSION = "catalogue:version"


def remembered(view):
    """
    For answers that are the same for every visitor. Each belongs to a version of the catalogue; any change starts
    a new version, so nobody sees an old price. The time limit is for what changes by the clock, such as offers.
    """

    @wraps(view)
    def answer(self, request, *args, **kwargs):
        if not settings.CATALOGUE_CACHE_SECONDS:
            return view(self, request, *args, **kwargs)
        # read before the database is, so an answer that a change overtakes is filed under the old version
        version = cache.get_or_set(VERSION, _new_version, None)
        key = f"catalogue:{version}:{sha256(request.get_full_path().encode()).hexdigest()}"
        data = cache.get(key)
        if data is None:
            data = view(self, request, *args, **kwargs).data
            cache.set(key, data, settings.CATALOGUE_CACHE_SECONDS)
        return Response(data)

    return answer


def forget_catalogue(**_):
    """Call it after changes that send no signal, such as `update()`. It waits until the change is really saved."""
    if settings.CATALOGUE_CACHE_SECONDS:
        transaction.on_commit(lambda: cache.set(VERSION, _new_version(), None))


def forget_when_changed(*models):
    for model in models:
        for signal in (post_save, post_delete):
            signal.connect(forget_catalogue, sender=model, dispatch_uid=f"forget {model._meta.label} {id(signal)}")


def _new_version():
    return uuid4().hex
