"""
Admin registration for services app.
"""

from django.contrib import admin
from .models import Category, Service


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon', 'is_active', 'created_at')
    list_filter = ('is_active',)
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name', 'description')


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'technician', 'base_price_xaf', 'is_available', 'created_at')
    list_filter = ('category', 'is_available', 'technician__city')
    search_fields = ('title', 'description', 'technician__user__username')
