"""
Models for bookings app in TechFix CM.
Defines the Intervention model for repair bookings between clients and technicians.
"""

from django.db import models
from django.conf import settings
from users.models import CityChoices


class InterventionStatus(models.TextChoices):
    PENDING = 'PENDING', 'En attente'
    ACCEPTED = 'ACCEPTED', 'Accepté'
    IN_PROGRESS = 'IN_PROGRESS', 'En route / En cours'
    COMPLETED = 'COMPLETED', 'Terminé'
    CANCELLED = 'CANCELLED', 'Annulé'


class UrgencyType(models.TextChoices):
    URGENT = 'URGENT', 'Urgence immédiate (< 1h)'
    PLANNED = 'PLANNED', 'Planifié'


class Intervention(models.Model):
    """
    Modèle représentant une demande de dépannage / intervention entre un client et un technicien.
    """
    client = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='client_interventions',
        verbose_name="Client"
    )
    technician = models.ForeignKey(
        'users.TechnicianProfile',
        on_delete=models.CASCADE,
        related_name='technician_interventions',
        verbose_name="Technicien"
    )
    service = models.ForeignKey(
        'services.Service',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='interventions',
        verbose_name="Prestation associée"
    )
    status = models.CharField(
        max_length=20,
        choices=InterventionStatus.choices,
        default=InterventionStatus.PENDING,
        verbose_name="Statut de l'intervention"
    )
    urgency_type = models.CharField(
        max_length=20,
        choices=UrgencyType.choices,
        default=UrgencyType.URGENT,
        verbose_name="Type d'urgence"
    )
    problem_description = models.TextField(
        verbose_name="Description du problème",
        help_text="Expliquez la panne ou le besoin (ex: fuite sous l'évier, disjoncteur qui saute)."
    )
    scheduled_at = models.DateTimeField(
        verbose_name="Date et heure prévues",
        help_text="Heure souhaitée pour le passage du technicien."
    )
    city = models.CharField(
        max_length=50,
        choices=CityChoices.choices,
        default=CityChoices.DOUALA,
        verbose_name="Ville d'intervention"
    )
    neighborhood = models.CharField(
        max_length=100,
        verbose_name="Quartier",
        help_text="Ex: Akwa, Bastos, Ndogpassi, etc."
    )
    address_details = models.TextField(
        blank=True,
        verbose_name="Indication d'adresse précise",
        help_text="Ex: Face boulangerie, maison aux portails bleus."
    )
    estimated_cost_xaf = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Montant estimé (FCFA)",
        help_text="Prix estimé de l'intervention en Francs CFA"
    )
    cancellation_reason = models.TextField(
        blank=True,
        verbose_name="Raison d'annulation"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Demande d'Intervention"
        verbose_name_plural = "Demandes d'Interventions"
        ordering = ['-created_at']

    def __str__(self):
        client_name = self.client.get_full_name() or self.client.username
        tech_name = self.technician.user.get_full_name() or self.technician.user.username
        return f"Intervention #{self.id} - {client_name} avec {tech_name} [{self.get_status_display()}]"
