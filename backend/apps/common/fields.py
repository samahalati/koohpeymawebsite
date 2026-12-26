import re

from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import models
from rest_framework import serializers

from .text import normalize, normalize_mobile, to_persian


class MobileField(serializers.CharField):
    def to_internal_value(self, data):
        try:
            return normalize_mobile(super().to_internal_value(data))
        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages) from error


class CodeField(serializers.CharField):
    """What is compared, not read: an order code, a postal code."""

    def to_internal_value(self, data):
        return normalize(super().to_internal_value(data))


class PersianTextField(serializers.CharField):
    """What people read. Line breaks stay."""

    def to_internal_value(self, data):
        return re.sub(r"[^\S\n]+", " ", to_persian(super().to_internal_value(data)))


class PersianModelSerializer(serializers.ModelSerializer):
    """Every free text of the model is stored in Persian letters and digits. Declare a field yourself to keep it raw."""

    serializer_field_mapping = {
        **serializers.ModelSerializer.serializer_field_mapping,
        models.CharField: PersianTextField,
        models.TextField: PersianTextField,
    }
