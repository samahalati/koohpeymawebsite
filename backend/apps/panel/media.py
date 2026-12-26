"""Uploads. The panel prepares photos in the browser; this makes sure of size and format, whoever sends them."""

from io import BytesIO
from uuid import uuid4

from django.core.files.base import ContentFile
from django.db import transaction
from PIL import Image, ImageOps, UnidentifiedImageError

from apps.common.errors import DomainError

MEGABYTE = 1024 * 1024
PHOTO_LIMIT, MODEL_LIMIT = 15 * MEGABYTE, 40 * MEGABYTE
LONGEST_SIDE = 1600
# what cameras and the panel send; the readers of rarer kinds stay out of a stranger's reach
FORMATS = ("WEBP", "JPEG", "PNG")
SPIN_FRAMES = range(12, 73)


def photo(upload):
    """The same picture as WebP, upright, no larger than the shop needs and without the camera's metadata."""
    if upload.size > PHOTO_LIMIT:
        raise DomainError("حجم هر عکس حداکثر ۱۵ مگابایت است.")
    try:
        with Image.open(upload, formats=FORMATS) as opened:
            is_ready = opened.format == "WEBP" and max(opened.size) <= LONGEST_SIDE and not opened.getexif()
            picture = ImageOps.exif_transpose(opened)
            picture = picture.convert("RGBA" if picture.has_transparency_data else "RGB")
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, SyntaxError) as error:
        raise DomainError("این فایل عکس نیست یا خراب است.") from error
    name = f"{uuid4().hex[:16]}.webp"
    if is_ready:
        upload.seek(0)
        return ContentFile(upload.read(), name)
    picture.thumbnail((LONGEST_SIDE, LONGEST_SIDE))
    out = BytesIO()
    picture.save(out, "WEBP", quality=86)
    return ContentFile(out.getvalue(), name)


def model(upload):
    if upload.size > MODEL_LIMIT:
        raise DomainError("حجم مدل سه‌بعدی حداکثر ۴۰ مگابایت است.")
    if upload.read(4) != b"glTF":
        raise DomainError("این فایل GLB نیست. هنگام خروجی گرفتن قالب GLB را انتخاب کن.")
    upload.seek(0)
    upload.name = f"{uuid4().hex[:16]}.glb"
    return upload


def discard(*files):
    """Delete files once the rows that used them are really gone. Call it inside a transaction, or it cannot wait."""
    for file in files:
        if file:
            transaction.on_commit(lambda name=file.name, storage=file.storage: storage.delete(name))


@transaction.atomic
def arrange(rows, layout, files):
    """
    Make the photos of one owner exactly what `layout` lists, in that order. An entry is either
    {"id": …} for a photo that stays or {"file": index} for a new upload; other keys are stored with it.
    """
    present = {row.pk: row for row in rows.all()}
    for position, entry in enumerate(layout):
        values = {key: value for key, value in entry.items() if key not in ("id", "file")} | {"position": position}
        if "file" in entry:
            if entry["file"] >= len(files):
                raise DomainError("یکی از عکس‌ها نرسید. دوباره امتحان کن.")
            rows.create(image=photo(files[entry["file"]]), **values)
            continue
        row = present.pop(entry["id"], None)
        if row is None:
            raise DomainError("یکی از عکس‌ها دیگر وجود ندارد. صفحه را تازه کن.")
        for key, value in values.items():
            setattr(row, key, value)
        row.save(update_fields=list(values))
    for row in present.values():
        discard(row.image)
        row.delete()


@transaction.atomic
def replace_spin(product, files):
    """All photos of a turn change together, because a turn with frames from two sessions is useless."""
    if files and len(files) not in SPIN_FRAMES:
        raise DomainError("برای چرخش ۳۶۰ درجه بین ۱۲ تا ۷۲ عکس لازم است.")
    old = list(product.spin.all())
    discard(*(frame.image for frame in old))
    product.spin.all().delete()
    for position, file in enumerate(files):
        product.spin.create(image=photo(file), position=position)


@transaction.atomic
def replace_model(product, file):
    discard(product.model_file)
    product.model_file = model(file) if file else ""
    product.save(update_fields=["model_file", "updated_at"])
