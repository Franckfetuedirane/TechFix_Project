"""
Custom DRF Permissions for users, technicians, and admins.
"""

from rest_framework import permissions
from .models import RoleChoices


class IsTechnician(permissions.BasePermission):
    """
    Permission demandant que l'utilisateur connecté soit un technicien.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role == RoleChoices.TECHNICIAN
        )


class IsClient(permissions.BasePermission):
    """
    Permission demandant que l'utilisateur connecté soit un client.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role == RoleChoices.CLIENT
        )


class IsAdminUserOrReadOnly(permissions.BasePermission):
    """
    Permission permettant la lecture à tous et la modification aux administrateurs.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_staff or request.user.role == RoleChoices.ADMIN)
        )
