"""
Views for bookings app in TechFix CM.
Handles intervention creation, list for client/technician, and status update by technician.
"""

from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema

from .models import Intervention, InterventionStatus
from .serializers import (
    InterventionSerializer,
    CreateInterventionSerializer,
    UpdateInterventionStatusSerializer,
)
from users.permissions import IsTechnician, IsClient


class InterventionCreateView(generics.CreateAPIView):
    """
    Étape 2.3 : Créer une nouvelle demande d'intervention (Booking) par un client.
    """
    queryset = Intervention.objects.all()
    serializer_class = CreateInterventionSerializer
    permission_classes = [permissions.IsAuthenticated, IsClient]


class MyInterventionsListView(generics.ListAPIView):
    """
    Lister toutes les interventions liées à l'utilisateur connecté (qu'il soit client ou technicien).
    """
    serializer_class = InterventionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'urgency_type', 'city']
    ordering_fields = ['created_at', 'scheduled_at']

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Intervention.objects.none()
        user = self.request.user
        if hasattr(user, 'technician_profile'):
            return Intervention.objects.filter(technician=user.technician_profile)
        return Intervention.objects.filter(client=user)


class InterventionDetailView(generics.RetrieveAPIView):
    """
    Détails d'une intervention spécifique.
    """
    serializer_class = InterventionSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'pk'

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Intervention.objects.none()
        user = self.request.user
        if hasattr(user, 'technician_profile'):
            return Intervention.objects.filter(technician=user.technician_profile)
        return Intervention.objects.filter(client=user)


class UpdateInterventionStatusView(generics.UpdateAPIView):
    """
    Étape 2.4 : Mettre à jour le statut d'une intervention par le technicien (Accepté, En route, Terminé, Annulé).
    """
    serializer_class = UpdateInterventionStatusSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'pk'

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Intervention.objects.none()
        user = self.request.user
        # Seul le technicien concerné ou un admin peut mettre à jour le statut
        if hasattr(user, 'technician_profile'):
            return Intervention.objects.filter(technician=user.technician_profile)
        return Intervention.objects.none()

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        return Response(
            {
                "message": f"Statut mis à jour avec succès à '{instance.get_status_display()}'.",
                "intervention": InterventionSerializer(instance).data
            },
            status=status.HTTP_200_OK
        )
