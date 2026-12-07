"""
DRF Serializers for Financial Analytics.
"""

from rest_framework import serializers


class FinancialKPISerializer(serializers.Serializer):
    total_gmv_xaf = serializers.FloatField()
    total_platform_commission_xaf = serializers.FloatField()
    total_technician_payout_xaf = serializers.FloatField()
    total_successful_transactions = serializers.IntegerField()
    total_clients = serializers.IntegerField()
    total_technicians = serializers.IntegerField()
    verified_technicians = serializers.IntegerField()
    completed_interventions = serializers.IntegerField()
    currency = serializers.CharField()


class RevenuePeriodSerializer(serializers.Serializer):
    period = serializers.DateTimeField()
    gmv_xaf = serializers.DecimalField(max_digits=12, decimal_places=2)
    commission_xaf = serializers.DecimalField(max_digits=12, decimal_places=2)
    payout_xaf = serializers.DecimalField(max_digits=12, decimal_places=2)
    count = serializers.IntegerField()
