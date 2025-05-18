from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsOwner(BasePermission):
    def has_permission(self, request, view):
        return True
    
    def has_object_permission(self, request, view, obj):
        return obj.user == request.user
    
class IsDeveloper(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_developer()
    
class IsClient(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_client()
    
class IsCreatorOrReadOnly(BasePermission):
    message = "Must be a developer to creat, update or delete games."

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        
        return request.user.is_developer()

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        
        return obj.developer == request.user.developer