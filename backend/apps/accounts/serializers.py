from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from apps.common.fields import MobileField, PersianModelSerializer, PersianTextField

from .models import User


class UserSerializer(PersianModelSerializer):
    is_staff = serializers.BooleanField(source="runs_shop", read_only=True)

    class Meta:
        model = User
        fields = ["phone", "full_name", "is_staff"]
        read_only_fields = ["phone"]


class SessionSerializer(serializers.Serializer):
    user = UserSerializer(allow_null=True)
    csrf_token = serializers.CharField()


class LoginSerializer(serializers.Serializer):
    phone = MobileField()
    password = serializers.CharField(trim_whitespace=False)


class RegisterSerializer(LoginSerializer):
    full_name = PersianTextField(max_length=120)

    def validate_phone(self, phone):
        if User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError("با این شماره قبلاً ثبت‌نام شده است. وارد شو.")
        return phone

    def validate_password(self, password):
        validate_password(password)
        return password

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
