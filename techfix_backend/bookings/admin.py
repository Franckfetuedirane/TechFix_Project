"""
Admin registration for bookings app.
"""

from django.contrib import admin
from .models import Intervention


@admin.register(Intervention)
class InterventionAdmin(admin.ModelAdmin):
    list_display = ('id', 'client', 'technician', 'status', 'urgency_type', 'city', 'neighborhood', 'estimated_cost_xaf', 'created_at')
    list_filter = ('status', 'urgency_type', 'city', 'created_at')
    search_fields = ('client__username', 'technician__user__username', 'problem_description', 'neighborhood')
    ordering = ('-created_at',)
