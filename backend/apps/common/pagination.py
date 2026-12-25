from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class PagePagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 48

    def get_paginated_response(self, data):
        paginator = self.page.paginator
        return Response(
            {"count": paginator.count, "page": self.page.number, "pages": paginator.num_pages, "results": data}
        )

    def get_paginated_response_schema(self, schema):
        number = {"type": "integer"}
        return {
            "type": "object",
            "required": ["count", "page", "pages", "results"],
            "properties": {"count": number, "page": number, "pages": number, "results": schema},
        }
