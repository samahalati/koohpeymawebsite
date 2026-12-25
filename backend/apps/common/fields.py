from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .text import normalize, normalize_mobile


class MobileField(serializers.CharField):
    def to_internal_value(self, data):
        try:
            return normalize_mobile(super().to_internal_value(data))
        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages) from error


class PersianCharField(serializers.CharField):
    def to_internal_value(self, data):
        return normalize(super().to_internal_value(data))
