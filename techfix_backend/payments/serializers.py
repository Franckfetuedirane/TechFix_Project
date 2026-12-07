"""
DRF Serializers for Transaction model.
"""

from rest_framework import serializers
from .models import Transaction, PaymentMethod, PaymentStatus


class TransactionSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_payment_status_display', read_only=True)
    method_display = serializers.CharField(source='get_payment_method_display', read_only=True)

    class Meta:
        model = Transaction
        fields = [
            'id', 'intervention', 'transaction_reference',
            'amount_xaf', 'payment_method', 'method_display',
            'payment_status', 'status_display', 'platform_commission_xaf',
            'technician_payout_xaf', 'payer_phone_number', 'created_at'
        ]
        read_only_fields = [
            'id', 'transaction_reference', 'platform_commission_xaf',
            'technician_payout_xaf', 'created_at'
        ]


class InitiatePaymentSerializer(serializers.Serializer):
    """Serializer d'entrée pour initier un paiement MoMo, OM ou Cash."""
    intervention_id = serializers.IntegerField()
    payment_method = serializers.ChoiceField(choices=PaymentMethod.choices)
    payer_phone_number = serializers.CharField(max_length=20, required=False, allow_blank=True)
