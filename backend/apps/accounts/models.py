from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.db import models

from apps.common.models import TimeStamped
from apps.common.text import normalize_mobile


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, phone, password=None, **extra):
        user = self.model(phone=normalize_mobile(phone), **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone, password=None, **extra):
        return self.create_user(phone, password, is_staff=True, is_superuser=True, **extra)


class User(AbstractBaseUser, PermissionsMixin, TimeStamped):
    phone = models.CharField("موبایل", max_length=11, unique=True)
    full_name = models.CharField("نام و نام خانوادگی", max_length=120)
    is_active = models.BooleanField("فعال", default=True)
    is_staff = models.BooleanField("دسترسی به پنل", default=False)

    USERNAME_FIELD = "phone"
    REQUIRED_FIELDS = ["full_name"]
    objects = UserManager()

    class Meta:
        verbose_name = "کاربر"
        verbose_name_plural = "کاربران"

    def __str__(self):
        return self.full_name or self.phone

    @property
    def runs_shop(self):
        """The one rule for who gets the panel: staff and superusers. Nobody chooses it when signing in."""
        return self.is_active and (self.is_staff or self.is_superuser)
