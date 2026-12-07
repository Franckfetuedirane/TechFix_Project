"""
DRF Serializers for Intervention model.
"""

from rest_framework import serializers
from .models import Intervention, InterventionStatus, UrgencyType
from users.serializers import UserSerializer, TechnicianProfileSerializer


class InterventionSerializer(serializers.ModelSerializer):
    """Serializer d'affichage d'une intervention."""
    client_name = serializers.CharField(source='client.get_full_name', read_only=True)
    client_phone = serializers.CharField(source='client.phone_number', read_only=True)
    technician_name = serializers.CharField(source='technician.user.get_full_name', read_only=True)
    technician_phone = serializers.CharField(source='technician.user.phone_number', read_only=True)
    service_title = serializers.CharField(source='service.title', read_only=True, default='')
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    urgency_display = serializers.CharField(source='get_urgency_type_display', read_only=True)

    class Meta:
        model = Intervention
        fields = [
            'id', 'client', 'client_name', 'client_phone',
            'technician', 'technician_name', 'technician_phone',
            'service', 'service_title', 'status', 'status_display',
            'urgency_type', 'urgency_display', 'problem_description',
            'scheduled_at', 'city', 'neighborhood', 'address_details',
            'estimated_cost_xaf', 'cancellation_reason', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'client', 'status', 'created_at', 'updated_at']


class CreateInterventionSerializer(serializers.ModelSerializer):
    """Serializer d'entrée pour l'Étape 2.3 : Création d'une nouvelle demande d'intervention par le client."""
    class Meta:
        model = Intervention
        fields = [
            'id', 'technician', 'service', 'urgency_type',
            'problem_description', 'scheduled_at',
            'city', 'neighborhood', 'address_details',
            'estimated_cost_xaf'
        ]
        read_only_fields = ['id']

    def create(self, validated_data):
        # Assigne automatiquement le client connecté
        validated_data['client'] = self.context['request'].user
        validated_data['status'] = InterventionStatus.PENDING
        return super().create(validated_data)


class UpdateInterventionStatusSerializer(serializers.ModelSerializer):
    """Serializer pour l'Étape 2.4 : Mise à jour du statut par le technicien."""
    class Meta:
        model = Intervention
        fields = ['status', 'cancellation_reason']

    def validate_status(self, value):
        valid_statuses = [choice[0] for choice in InterventionStatus.choices]
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Statut invalide. Statuts autorisés : {valid_statuses}")
        return value
