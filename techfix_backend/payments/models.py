"""
Models for payments app in TechFix CM.
Defines Transaction model supporting MTN Mobile Money, Orange Money, and Cash on Delivery in FCFA (XAF).
"""

import uuid
from decimal import Decimal
from django.db import models
from django.conf import settings


class PaymentMethod(models.TextChoices):
    MTN_MOMO = 'MTN_MOMO', 'MTN Mobile Money'
    ORANGE_MONEY = 'ORANGE_MONEY', 'Orange Money'
    CASH = 'CASH', 'Espèces (Cash on Delivery)'


class PaymentStatus(models.TextChoices):
    PENDING = 'PENDING', 'En attente'
    SUCCESS = 'SUCCESS', 'Succès / Payé'
    FAILED = 'FAILED', 'Échoué'
    REFUNDED = 'REFUNDED', 'Remboursé'


class Transaction(models.Model):
    """
    Modèle enregistrant une transaction financière en FCFA liée à une intervention.
    """
    intervention = models.OneToOneField(
        'bookings.Intervention',
        on_delete=models.CASCADE,
        related_name='transaction',
        verbose_name="Intervention concernée"
    )
    transaction_reference = models.CharField(
        max_length=64,
        unique=True,
        editable=False,
        verbose_name="Référence unique"
    )
    amount_xaf = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Montant Total (FCFA)"
    )
    payment_method = models.CharField(
        max_length=20,
        choices=PaymentMethod.choices,
        default=PaymentMethod.MTN_MOMO,
        verbose_name="Moyen de paiement"
    )
    payment_status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
        verbose_name="Statut du paiement"
    )
    platform_commission_xaf = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00,
        verbose_name="Commission Plateforme (10%)"
    )
    technician_payout_xaf = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00,
        verbose_name="Part Net Technicien"
    )
    payer_phone_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name="Numéro de débiteur MoMo / OM"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Transaction"
        verbose_name_plural = "Transactions"
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.transaction_reference:
            prefix = "TX-" + self.payment_method[:4]
            self.transaction_reference = f"{prefix}-{uuid.uuid4().hex[:10].upper()}"

        # Calculer automatiquement la commission plateforme (10%) et la part du technicien
        if self.amount_xaf:
            commission_percent = Decimal(str(getattr(settings, 'PLATFORM_COMMISSION_PERCENT', 10.0)))
            self.platform_commission_xaf = (self.amount_xaf * commission_percent) / Decimal('100')
            self.technician_payout_xaf = self.amount_xaf - self.platform_commission_xaf

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Tx {self.transaction_reference} - {self.amount_xaf:,.0f} FCFA [{self.get_payment_status_display()}]"
