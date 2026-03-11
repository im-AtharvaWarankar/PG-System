from rest_framework import permissions
from users.models import Users


class IsSelfOrAdmin(permissions.BasePermission):
    """Allow users to edit their own data, or admins to edit any."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return (
            request.user == obj or
            request.user.is_superuser or
            request.user.role == Users.ADMIN
        )

