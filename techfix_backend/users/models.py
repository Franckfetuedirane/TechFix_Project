"""
Models for users app in TechFix CM.
Includes custom User model supporting phone number login and TechnicianProfile.
"""

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from decimal import Decimal


class CityChoices(models.TextChoices):
    DOUALA = 'DOUALA', 'Douala'
    YAOUNDE = 'YAOUNDE', 'Yaoundé'
    BAFOUSSAM = 'BAFOUSSAM', 'Bafoussam'
    GAROUA = 'GAROUA', 'Garoua'
    BAMENDA = 'BAMENDA', 'Bamenda'


class RoleChoices(models.TextChoices):
    CLIENT = 'CLIENT', 'Client'
    TECHNICIAN = 'TECHNICIAN', 'Technicien'
    ADMIN = 'ADMIN', 'Administrateur'


class User(AbstractUser):
    """
    Custom User Model extending Django's AbstractUser.
    Supports login via phone number or email.
    """
    phone_number = models.CharField(
        max_length=20,
        unique=True,
        verbose_name="Numéro de téléphone",
        help_text="Format international ou local, ex: +2376XXXXXXXX ou 6XXXXXXXX"
    )
    role = models.CharField(
        max_length=20,
        choices=RoleChoices.choices,
        default=RoleChoices.CLIENT,
        verbose_name="Rôle utilisateur"
    )
    city = models.CharField(
        max_length=50,
        choices=CityChoices.choices,
        default=CityChoices.DOUALA,
        verbose_name="Ville de résidence"
    )
    is_phone_verified = models.BooleanField(
        default=False,
        verbose_name="Téléphone vérifié"
    )

    REQUIRED_FIELDS = ['email', 'phone_number']

    class Meta:
        verbose_name = "Utilisateur"
        verbose_name_plural = "Utilisateurs"
        ordering = ['-date_joined']

    def __str__(self):
        full_name = self.get_full_name()
        identifier = full_name if full_name else self.username
        return f"{identifier} ({self.get_role_display()}) - {self.phone_number}"

    @property
    def is_technician(self):
        return self.role == RoleChoices.TECHNICIAN

    @property
    def is_client(self):
        return self.role == RoleChoices.CLIENT


class TechnicianProfile(models.Model):
    """
    Profil spécifique pour les techniciens de dépannage au Cameroun.
    Contient le statut CNI, la localisation (ville/quartier), le rating et la disponibilité.
    """
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='technician_profile',
        verbose_name="Compte utilisateur"
    )
    avatar = models.ImageField(
        upload_to='avatars/technicians/',
        null=True,
        blank=True,
        verbose_name="Photo de profil / Avatar"
    )
    specialty_category = models.ForeignKey(
        'services.Category',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='technicians',
        verbose_name="Spécialité principale"
    )
    bio = models.TextField(
        blank=True,
        verbose_name="Biographie et qualifications",
        help_text="Présentation courte de vos compétences et interventions."
    )
    is_cni_verified = models.BooleanField(
        default=False,
        verbose_name="CNI Vérifiée",
        help_text="Indique si la carte nationale d'identité du technicien a été validée par l'admin."
    )
    city = models.CharField(
        max_length=50,
        choices=CityChoices.choices,
        default=CityChoices.DOUALA,
        verbose_name="Ville d'intervention principale"
    )
    neighborhood = models.CharField(
        max_length=100,
        verbose_name="Quartier",
        help_text="Ex: Akwa, Bonapriso, Bastos, Biyem-Assi, etc."
    )
    rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("5.00"))],
        verbose_name="Note moyenne (/5)"
    )
    total_reviews = models.PositiveIntegerField(
        default=0,
        verbose_name="Nombre d'avis reçus"
    )
    is_available = models.BooleanField(
        default=True,
        verbose_name="Disponible pour dépannage immédiat"
    )
    years_of_experience = models.PositiveIntegerField(
        default=1,
        verbose_name="Années d'expérience"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profil Technicien"
        verbose_name_plural = "Profils Techniciens"
        ordering = ['-rating', '-total_reviews']

    def __str__(self):
        cni_status = "✔ CNI" if self.is_cni_verified else "❌ non-vérifié"
        return f"Tech: {self.user.get_full_name() or self.user.username} - {self.city} ({self.neighborhood}) [{cni_status}]"
