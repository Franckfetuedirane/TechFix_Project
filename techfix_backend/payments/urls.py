"""
URL patterns for payments app.
"""

from django.urls import path
from .views import InitiatePaymentView, TransactionListView

urlpatterns = [
    path('initiate/', InitiatePaymentView.as_view(), name='payment-initiate'),
    path('history/', TransactionListView.as_view(), name='payment-history'),
]
