from rest_framework.permissions import BasePermission

class IsDeveloper(BasePermission):
    def has_permission(self, request, view):
        return (request.user.is_authenticated and request.user.is_developer()) or request.user.is_superuser