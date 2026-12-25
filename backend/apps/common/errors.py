"""One error shape for the whole API: {"message": str, "fields": {name: str}}."""

from rest_framework.views import exception_handler as drf_handler


class DomainError(Exception):
    """A rule of the shop was broken. Raised by services, turned into a 400 here."""

    def __init__(self, message, fields=None):
        super().__init__(message)
        self.message = message
        self.fields = fields or {}


def _first(value):
    while isinstance(value, (list, dict)) and value:
        value = next(iter(value.values())) if isinstance(value, dict) else value[0]
    return str(value)


def exception_handler(exc, context):
    if isinstance(exc, DomainError):
        from rest_framework.response import Response

        return Response({"message": exc.message, "fields": exc.fields}, status=400)
    response = drf_handler(exc, context)
    if response is None:
        return None
    data = response.data
    if isinstance(data, dict) and "detail" not in data:
        fields = {name: _first(value) for name, value in data.items()}
        general = fields.pop("non_field_errors", None)
        response.data = {"message": general or next(iter(fields.values()), "اطلاعات کامل نیست."), "fields": fields}
    else:
        response.data = {"message": _first(data["detail"] if isinstance(data, dict) else data), "fields": {}}
    return response
