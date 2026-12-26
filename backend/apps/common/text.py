"""
Persian input arrives with Arabic letters and three kinds of digits. Two forms are kept: `to_persian` for what people
read, `normalize` for what is compared or dialled (codes, phone numbers).
"""

import re

from django.core.exceptions import ValidationError

_FORMS = str.maketrans("يىك۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "ییک01234567890123456789")
_LETTERS = str.maketrans("يىك٠١٢٣٤٥٦٧٨٩", "ییک۰۱۲۳۴۵۶۷۸۹")
_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
_LATIN = re.compile(r"[A-Za-z@]")
_MOBILE = re.compile(r"09\d{9}")


def normalize(text):
    return " ".join(str(text or "").translate(_FORMS).split())


def to_persian(text):
    """Persian letters and digits. A word with Latin letters (a web address, "A4") keeps its own digits."""

    def word(match):
        return match[0] if _LATIN.search(match[0]) else match[0].translate(_DIGITS)

    return re.sub(r"\S+", word, str(text or "").translate(_LETTERS))


def normalize_mobile(value):
    """Turn +98…, 0098…, 9… and spaced spellings into 09xxxxxxxxx, or raise ValidationError."""
    digits = re.sub(r"\D", "", normalize(value))
    digits = re.sub(r"^(0098|98)?0?(?=9\d{9}$)", "0", digits)
    if not _MOBILE.fullmatch(digits):
        raise ValidationError("شمارهٔ موبایل درست نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹")
    return digits
