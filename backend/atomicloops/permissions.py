from rest_framework import permissions


class IsAdminUser(permissions.BasePermission):
    """Allow access only to Admin role or superuser."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', None) == 'admin' or request.user.is_superuser)
        )


class IsAdminOrManager(permissions.BasePermission):
    """Allow access to Admin or Manager role."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', None) in ('admin', 'manager') or request.user.is_superuser)
        )


class IsAdminManagerOrAgent(permissions.BasePermission):
    """Allow access to Admin, Manager, or Agent roles."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', None) in ('admin', 'manager', 'agent') or request.user.is_superuser)
        )


class IsOwnerUser(permissions.BasePermission):
    """Allow access only to Owner role users."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            getattr(request.user, 'role', None) == 'owner'
        )


class IsOwnerOrAdmin(permissions.BasePermission):
    """Allow access to Owner role or Admin."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', None) in ('admin', 'owner') or request.user.is_superuser)
        )


class IsInternalUser(permissions.BasePermission):
    """Allow access to any internal user (Admin/Manager/Agent, not Owner)."""

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            getattr(request.user, 'role', None) in ('admin', 'manager', 'agent')
        )
