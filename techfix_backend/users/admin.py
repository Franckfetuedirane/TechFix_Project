"""
Admin interface registration for users app.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, TechnicianProfile


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'phone_number', 'role', 'city', 'is_phone_verified', 'is_staff')
    list_filter = ('role', 'city', 'is_phone_verified', 'is_staff', 'is_active')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Informations TechFix CM', {'fields': ('phone_number', 'role', 'city', 'is_phone_verified')}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Informations TechFix CM', {'fields': ('phone_number', 'role', 'city')}),
    )
    search_fields = ('username', 'email', 'phone_number', 'first_name', 'last_name')


@admin.register(TechnicianProfile)
class TechnicianProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'specialty_category', 'city', 'neighborhood', 'is_cni_verified', 'rating', 'total_reviews', 'is_available')
    list_filter = ('is_cni_verified', 'is_available', 'city', 'specialty_category')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'user__phone_number', 'neighborhood')
    list_editable = ('is_cni_verified', 'is_available')
