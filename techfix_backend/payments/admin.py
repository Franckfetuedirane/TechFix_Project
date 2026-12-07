"""
Admin registration for payments app.
"""

from django.contrib import admin
from .models import Transaction


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ('transaction_reference', 'intervention', 'amount_xaf', 'payment_method', 'payment_status', 'platform_commission_xaf', 'technician_payout_xaf', 'created_at')
    list_filter = ('payment_method', 'payment_status', 'created_at')
    search_fields = ('transaction_reference', 'payer_phone_number', 'intervention__client__username')
