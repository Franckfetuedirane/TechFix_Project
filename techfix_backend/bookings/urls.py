"""
URL patterns for bookings app.
"""

from django.urls import path
from .views import (
    InterventionCreateView,
    MyInterventionsListView,
    InterventionDetailView,
    UpdateInterventionStatusView,
)

urlpatterns = [
    path('', InterventionCreateView.as_view(), name='booking-create'),
    path('my-bookings/', MyInterventionsListView.as_view(), name='my-bookings-list'),
    path('<int:pk>/', InterventionDetailView.as_view(), name='booking-detail'),
    path('<int:pk>/status/', UpdateInterventionStatusView.as_view(), name='booking-update-status'),
]
