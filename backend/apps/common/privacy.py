def personal_answers(get_response):
    """What a signed-in person gets is theirs: no browser or server on the way keeps a copy of it."""

    def answer(request):
        response = get_response(request)
        if request.path.startswith("/api/") and request.user.is_authenticated:
            response["Cache-Control"] = "private, no-store"
        return response

    return answer
