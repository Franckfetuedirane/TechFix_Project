"""
DRF Serializers for Category and Service models.
"""

from rest_framework import serializers
from .models import Category, Service


class CategorySerializer(serializers.ModelSerializer):
    services_count = serializers.IntegerField(source='services.count', read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'icon', 'description', 'is_active', 'services_count']


class ServiceSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    technician_name = serializers.CharField(source='technician.user.get_full_name', read_only=True)
    technician_city = serializers.CharField(source='technician.city', read_only=True)
    technician_neighborhood = serializers.CharField(source='technician.neighborhood', read_only=True)

    class Meta:
        model = Service
        fields = [
            'id', 'category', 'category_name', 'technician', 'technician_name',
            'technician_city', 'technician_neighborhood', 'title',
            'base_price_xaf', 'description', 'is_available', 'created_at'
        ]
        read_only_fields = ['id', 'technician', 'created_at']
