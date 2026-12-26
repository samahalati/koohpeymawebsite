from django.db.models import Q

from .text import normalize, to_persian


def contains(text, *fields):
    """
    Rows where one of the fields holds the text, whichever digits either side was typed with:
    names keep Persian digits, codes and phone numbers Latin ones.
    """
    found = Q()
    for form in {normalize(text), to_persian(normalize(text))}:
        for field in fields:
            found |= Q(**{f"{field}__icontains": form})
    return found
