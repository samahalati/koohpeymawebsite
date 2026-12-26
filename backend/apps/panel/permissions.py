from rest_framework.permissions import DjangoModelPermissions


class PanelPermission(DjangoModelPermissions):
    """Staff only, each limited to the models they were given in Django's own permission system."""

    perms_map = {
        **DjangoModelPermissions.perms_map,
        "GET": ["%(app_label)s.view_%(model_name)s"],
        # a post to an existing row changes that row, and only changes it
        "ACTION": ["%(app_label)s.change_%(model_name)s"],
    }

    def has_permission(self, request, view):
        if not (request.user.is_authenticated and request.user.runs_shop):
            return False
        is_action = request.method not in ("GET", "HEAD", "OPTIONS") and getattr(view, "detail", False)
        if is_action and view.action not in ("update", "partial_update", "destroy"):
            model = self._queryset(view).model
            return request.user.has_perms(self.get_required_permissions("ACTION", model))
        return super().has_permission(request, view)
