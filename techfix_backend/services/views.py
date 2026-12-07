"""
Views for services app.
Handles listing categories and services, plus service creation by technicians.
"""

from rest_framework import generics, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Category, Service
from .serializers import CategorySerializer, ServiceSerializer
from users.permissions import IsTechnician, IsAdminUserOrReadOnly


class CategoryListView(generics.ListCreateAPIView):
    """
    Endpoint pour lister toutes les catégories d'intervention actives.
    """
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [IsAdminUserOrReadOnly]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description']


class ServiceListView(generics.ListAPIView):
    """
    Endpoint pour lister les prestations filtrables par catégorie, technicien ou ville.
    """
    queryset = Service.objects.select_related('category', 'technician__user').filter(is_available=True)
    serializer_class = ServiceSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'technician', 'technician__city']
    search_fields = ['title', 'description', 'technician__neighborhood']
    ordering_fields = ['base_price_xaf', 'created_at']


class ServiceCreateView(generics.CreateAPIView):
    """
    Endpoint permettant à un technicien connecté d'ajouter un nouveau service/tarif.
    """
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    permission_classes = [permissions.IsAuthenticated, IsTechnician]

    def perform_create(self, serializer):
        # Associe automatiquement le service au profil du technicien connecté
        # Défensive : vérifier que le profil technicien existe avant save
        technician_profile = getattr(self.request.user, 'technician_profile', None)
        if not technician_profile:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Le profil technicien est introuvable pour cet utilisateur.")
        serializer.save(technician=technician_profile)
