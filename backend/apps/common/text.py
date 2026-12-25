"""Persian input arrives with Arabic letters and three kinds of digits; store and search one form."""

import re

from django.core.exceptions import ValidationError

_FORMS = str.maketrans("يىك۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "ییک01234567890123456789")
_MOBILE = re.compile(r"09\d{9}")


def normalize(text):
    return " ".join(str(text or "").translate(_FORMS).split())


def normalize_mobile(value):
    """Turn +98…, 0098…, 9… and spaced spellings into 09xxxxxxxxx, or raise ValidationError."""
    digits = re.sub(r"\D", "", normalize(value))
    digits = re.sub(r"^(0098|98)?0?(?=9\d{9}$)", "0", digits)
    if not _MOBILE.fullmatch(digits):
        raise ValidationError("شمارهٔ موبایل درست نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹")
    return digits
