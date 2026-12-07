"""
Views for payments app in TechFix CM.
Handles initiating payments (MoMo, Orange Money, Cash) and viewing transactions.
"""

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema

from .models import Transaction, PaymentMethod, PaymentStatus
from .serializers import TransactionSerializer, InitiatePaymentSerializer
from bookings.models import Intervention


class InitiatePaymentView(APIView):
    """
    Endpoint pour initier le paiement d'une intervention (Mobile Money ou Cash).
    """
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(request=InitiatePaymentSerializer, responses={201: TransactionSerializer})
    def post(self, request):
        serializer = InitiatePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        intervention_id = serializer.validated_data['intervention_id']
        payment_method = serializer.validated_data['payment_method']
        payer_phone = serializer.validated_data.get('payer_phone_number') or request.user.phone_number

        intervention = get_object_or_404(Intervention, id=intervention_id, client=request.user)

        # Vérifier si une transaction existe déjà pour cette intervention
        transaction, created = Transaction.objects.get_or_create(
            intervention=intervention,
            defaults={
                'amount_xaf': intervention.estimated_cost_xaf,
                'payment_method': payment_method,
                'payer_phone_number': payer_phone,
                'payment_status': PaymentStatus.SUCCESS if payment_method == PaymentMethod.CASH else PaymentStatus.PENDING
            }
        )

        if not created:
            transaction.payment_method = payment_method
            transaction.payer_phone_number = payer_phone
            if payment_method == PaymentMethod.CASH:
                transaction.payment_status = PaymentStatus.SUCCESS
            transaction.save()

        return Response(
            {
                "message": f"Paiement initialisé via {transaction.get_payment_method_display()}.",
                "transaction": TransactionSerializer(transaction).data
            },
            status=status.HTTP_201_CREATED
        )


class TransactionListView(generics.ListAPIView):
    """
    Liste des transactions financières.
    """
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Transaction.objects.none()
        user = self.request.user
        if hasattr(user, 'technician_profile'):
            return Transaction.objects.filter(intervention__technician=user.technician_profile)
        return Transaction.objects.filter(intervention__client=user)
