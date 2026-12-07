"""
Models for services app in TechFix CM.
Defines Category and Service models for repair interventions in FCFA (XAF).
"""

from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    """
    Catégorie de métier de dépannage (ex: Électricité, Plomberie, Climatisation, Menuiserie, Froid).
    """
    name = models.CharField(
        max_length=100,
        unique=True,
        verbose_name="Nom de la catégorie"
    )
    slug = models.SlugField(
        max_length=120,
        unique=True,
        blank=True,
        verbose_name="Slug URL"
    )
    icon = models.CharField(
        max_length=100,
        default='construct-outline',
        verbose_name="Nom de l'icône",
        help_text="Identifiant de l'icône pour l'application mobile React Native (IonIcons / Material)"
    )
    description = models.TextField(
        blank=True,
        verbose_name="Description de la catégorie"
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name="Catégorie active"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Catégorie de Service"
        verbose_name_plural = "Catégories de Services"
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Service(models.Model):
    """
    Service / Prestation spécifique proposée par un technicien avec tarif de base en FCFA.
    """
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='services',
        verbose_name="Catégorie"
    )
    technician = models.ForeignKey(
        'users.TechnicianProfile',
        on_delete=models.CASCADE,
        related_name='services',
        verbose_name="Technicien proposant l'intervention"
    )
    title = models.CharField(
        max_length=150,
        verbose_name="Nom de l'intervention",
        help_text="Ex: Dépannage court-circuit, Remplacement robinet, Entretien Split Climatiseur"
    )
    base_price_xaf = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Prix de base (FCFA)",
        help_text="Tarif minimum ou estimé en Francs CFA (XAF)"
    )
    description = models.TextField(
        blank=True,
        verbose_name="Description détaillée du service"
    )
    is_available = models.BooleanField(
        default=True,
        verbose_name="Service disponible"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Prestation / Service"
        verbose_name_plural = "Prestations / Services"
        ordering = ['title']

    def __str__(self):
        tech_name = self.technician.user.get_full_name() or self.technician.user.username
        return f"{self.title} - {self.base_price_xaf:,.0f} FCFA par {tech_name}"
