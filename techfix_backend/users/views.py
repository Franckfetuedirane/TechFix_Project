"""
Views for users app in TechFix CM.
Handles authentication, registration, user profile management, and technician lookup.
"""

from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import User, TechnicianProfile, CityChoices
from .serializers import (
    UserSerializer,
    UserRegisterSerializer,
    TechnicianProfileSerializer,
    TechnicianListSerializer,
)
from .permissions import IsTechnician


class UserRegisterView(generics.CreateAPIView):
    """
    Endpoint pour créer un nouveau compte client ou technicien.
    """
    queryset = User.objects.all()
    serializer_class = UserRegisterSerializer
    permission_classes = [permissions.AllowAny]


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    Endpoint permettant à l'utilisateur connecté d'afficher et modifier son profil.
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class TechnicianListView(generics.ListAPIView):
    """
    Endpoint 1 : Lister les techniciens disponibles avec filtres par ville et par catégorie de service.
    """
    queryset = TechnicianProfile.objects.select_related('user', 'specialty_category').all()
    serializer_class = TechnicianListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['city', 'specialty_category', 'is_available', 'is_cni_verified']
    search_fields = ['user__first_name', 'user__last_name', 'neighborhood', 'bio']
    ordering_fields = ['rating', 'years_of_experience', 'created_at']
    ordering = ['-rating']

    @extend_schema(
        parameters=[
            OpenApiParameter(name='city', description='Filtrer par ville (ex: DOUALA, YAOUNDE, BAFOUSSAM, GAROUA, BAMENDA)', type=str),
            OpenApiParameter(name='specialty_category', description='ID de la catégorie de service', type=int),
            OpenApiParameter(name='is_available', description='Filtrer par disponibilité (true/false)', type=bool),
        ]
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class MyTechnicianProfileView(generics.RetrieveUpdateAPIView):
    """Profil du technicien connecté : disponibilité, bio, quartier, spécialité."""
    serializer_class = TechnicianProfileSerializer
    permission_classes = [permissions.IsAuthenticated, IsTechnician]

    def get_object(self):
        return self.request.user.technician_profile


class TechnicianDetailView(generics.RetrieveAPIView):
    """
    Endpoint 2 : Consulter les détails d'un technicien (profil, tarifs de ses prestations, biographie, avis).
    """
    queryset = TechnicianProfile.objects.select_related('user', 'specialty_category').prefetch_related('services').all()
    serializer_class = TechnicianProfileSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'pk'
