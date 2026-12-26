import pytest
from django.core.exceptions import ValidationError

from apps.common.text import normalize, normalize_mobile, to_persian


@pytest.mark.parametrize("raw", ["09123456789", "+98 912 345 6789", "00989123456789", "9123456789", "۰۹۱۲۳۴۵۶۷۸۹"])
def test_mobile_spellings_become_one(raw):
    assert normalize_mobile(raw) == "09123456789"


@pytest.mark.parametrize("raw", ["", "0912345678", "02112345678", "091234567890"])
def test_wrong_mobiles_are_refused(raw):
    with pytest.raises(ValidationError):
        normalize_mobile(raw)


def test_arabic_letters_become_persian():
    assert normalize("كوله  پشتي ٦٥") == "کوله پشتی 65"


def test_text_is_stored_in_persian_letters_and_digits():
    assert to_persian("كوله پشتي 65 ليتر، ٤٠٪") == "کوله پشتی ۶۵ لیتر، ۴۰٪"


def test_words_with_latin_letters_keep_their_digits():
    assert to_persian("قمقمه A4 در example.com/2024") == "قمقمه A4 در example.com/2024"
