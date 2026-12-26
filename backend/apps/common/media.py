from django.conf import settings
from django.views.static import serve


def media_file(request, path):
    """An upload never changes under the same name, so browsers may keep it for a day and check on it later."""
    answer = serve(request, path, document_root=settings.MEDIA_ROOT)
    answer["Cache-Control"] = "public, max-age=86400, stale-while-revalidate=604800"
    return answer
