from django.core.validators import FileExtensionValidator, MaxValueValidator, MinValueValidator, RegexValidator
from django.db import models

from apps.common.models import TimeStamped

from .querysets import CategoryQuerySet, ProductQuerySet


class Category(models.Model):
    name = models.CharField("نام", max_length=60)
    slug = models.SlugField("نشانی", unique=True)
    image = models.ImageField("عکس دایره‌ای", upload_to="categories")
    icon = models.SlugField(
        "آیکون", max_length=30, blank=True, db_index=False, help_text="نام یکی از شکل‌های فروشگاه؛ در پنل انتخاب می‌شود."
    )
    position = models.PositiveSmallIntegerField("ترتیب", default=0)

    objects = CategoryQuerySet.as_manager()

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "دسته"
        verbose_name_plural = "دسته‌ها"

    def __str__(self):
        return self.name


class CategoryStory(models.Model):
    category = models.ForeignKey(Category, models.CASCADE, related_name="stories", verbose_name="دسته")
    image = models.ImageField("عکس ایستاده", upload_to="stories", help_text="نسبت ۹ به ۱۶، مثلاً ۷۲۰ در ۱۲۸۰")
    caption = models.CharField("نوشتهٔ روی عکس", max_length=80, blank=True)
    position = models.PositiveSmallIntegerField("ترتیب", default=0)

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "عکس استوری"
        verbose_name_plural = "عکس‌های استوری"

    def __str__(self):
        return self.caption or self.category.name


class Product(TimeStamped):
    name = models.CharField("نام", max_length=80)
    slug = models.SlugField("نشانی", unique=True)
    kind = models.CharField("نوع", max_length=80, help_text="مثلاً: کولهٔ صعود")
    category = models.ForeignKey(Category, models.PROTECT, related_name="products", verbose_name="دسته")
    summary = models.CharField("مشخصهٔ کوتاه", max_length=120)
    description = models.TextField("توضیح")
    price = models.PositiveBigIntegerField("قیمت (تومان)")
    discount_percent = models.PositiveSmallIntegerField("درصد تخفیف", default=0, validators=[MaxValueValidator(90)])
    offer_ends_at = models.DateTimeField(
        "پایان پیشنهاد هفته", null=True, blank=True, help_text="خالی یعنی تخفیف زمان ندارد."
    )
    stock = models.PositiveIntegerField("موجودی", default=0)
    sold_count = models.PositiveIntegerField("تعداد فروش", default=0, editable=False)
    is_active = models.BooleanField("نمایش در فروشگاه", default=True)
    model_file = models.FileField(
        "مدل سه‌بعدی (GLB)",
        upload_to="models",
        blank=True,
        validators=[FileExtensionValidator(["glb"])],
    )

    objects = ProductQuerySet.as_manager()

    class Meta:
        ordering = ["-created_at", "-id"]
        verbose_name = "محصول"
        verbose_name_plural = "محصولات"
        indexes = [models.Index(fields=["is_active", "-created_at"])]

    def __str__(self):
        return f"{self.name}، {self.kind}"


class ProductImage(models.Model):
    product = models.ForeignKey(Product, models.CASCADE, related_name="images")
    image = models.ImageField("عکس", upload_to="products")
    is_cutout = models.BooleanField("پس‌زمینه ندارد", default=True)
    position = models.PositiveSmallIntegerField("ترتیب", default=0)

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "عکس"
        verbose_name_plural = "عکس‌ها"

    def __str__(self):
        return self.image.name


class SpinFrame(models.Model):
    """One photo of a full turn around the product. Shown in order, they turn it like a 3D model."""

    product = models.ForeignKey(Product, models.CASCADE, related_name="spin")
    image = models.ImageField("عکس", upload_to="spins")
    position = models.PositiveSmallIntegerField("ترتیب", default=0)

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "عکس چرخش"
        verbose_name_plural = "عکس‌های چرخش"

    def __str__(self):
        return self.image.name


class ProductFact(models.Model):
    product = models.ForeignKey(Product, models.CASCADE, related_name="facts")
    label = models.CharField("عنوان", max_length=40)
    value = models.CharField("مقدار", max_length=80)
    position = models.PositiveSmallIntegerField("ترتیب", default=0)

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "مشخصه"
        verbose_name_plural = "مشخصات"

    def __str__(self):
        return f"{self.label}: {self.value}"


class ProductOption(models.Model):
    """A colour or a size the buyer has to choose. A product without any is sold as it is."""

    class Kind(models.TextChoices):
        COLOR = "color", "رنگ"
        SIZE = "size", "سایز"

    product = models.ForeignKey(Product, models.CASCADE, related_name="options")
    kind = models.CharField("نوع", max_length=5, choices=Kind)
    label = models.CharField("نام", max_length=20)
    swatch = models.CharField(
        "رنگ نمونه", max_length=7, blank=True, validators=[RegexValidator(r"^#[0-9a-fA-F]{6}$", "مثل #1c82b3 بنویس.")]
    )
    in_stock = models.BooleanField("موجود", default=True)
    position = models.PositiveSmallIntegerField("ترتیب", default=0)

    class Meta:
        ordering = ["position", "id"]
        verbose_name = "رنگ یا سایز"
        verbose_name_plural = "رنگ‌ها و سایزها"
        constraints = [models.UniqueConstraint(fields=["product", "kind", "label"], name="one_option_per_label")]

    def __str__(self):
        return f"{self.get_kind_display()} {self.label}"


class Review(TimeStamped):
    product = models.ForeignKey(Product, models.CASCADE, related_name="reviews", verbose_name="محصول")
    user = models.ForeignKey("accounts.User", models.CASCADE, related_name="reviews", verbose_name="کاربر")
    rating = models.PositiveSmallIntegerField("امتیاز", validators=[MinValueValidator(1), MaxValueValidator(5)])
    body = models.TextField("متن", max_length=1500)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "نظر"
        verbose_name_plural = "نظرها"
        constraints = [models.UniqueConstraint(fields=["product", "user"], name="one_review_per_person")]

    def __str__(self):
        return f"{self.product} / {self.rating}"
