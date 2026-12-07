"""
Financial Analytics Manager for TechFix CM.
Provides aggregated metrics and chart data (Daily, Weekly, Monthly, Annual)
for tracking total GMV, platform commissions, payouts, and city/payment breakdowns.
"""

from django.db.models import Sum, Count, Q
from django.db.models.functions import TruncDay, TruncWeek, TruncMonth, TruncYear
from django.utils import timezone
from datetime import timedelta
from payments.models import Transaction, PaymentStatus
from bookings.models import Intervention, InterventionStatus
from users.models import User, TechnicianProfile, RoleChoices


class FinancialAnalyticsManager:
    """
    Manager de données financières pour alimenter le Dashboard Administrateur.
    """

    @staticmethod
    def get_overall_kpis():
        """
        Retourne un récapitulatif global des KPI financiers et opérationnels.
        """
        successful_txs = Transaction.objects.filter(payment_status=PaymentStatus.SUCCESS)

        aggregate_data = successful_txs.aggregate(
            total_gmv=Sum('amount_xaf'),
            total_platform_commission=Sum('platform_commission_xaf'),
            total_technician_payout=Sum('technician_payout_xaf'),
            total_transactions_count=Count('id')
        )

        total_clients = User.objects.filter(role=RoleChoices.CLIENT).count()
        total_technicians = TechnicianProfile.objects.count()
        verified_technicians = TechnicianProfile.objects.filter(is_cni_verified=True).count()
        completed_interventions = Intervention.objects.filter(status=InterventionStatus.COMPLETED).count()

        return {
            "total_gmv_xaf": float(aggregate_data['total_gmv'] or 0.0),
            "total_platform_commission_xaf": float(aggregate_data['total_platform_commission'] or 0.0),
            "total_technician_payout_xaf": float(aggregate_data['total_technician_payout'] or 0.0),
            "total_successful_transactions": aggregate_data['total_transactions_count'],
            "total_clients": total_clients,
            "total_technicians": total_technicians,
            "verified_technicians": verified_technicians,
            "completed_interventions": completed_interventions,
            "currency": "FCFA"
        }

    @staticmethod
    def get_daily_revenue(days=30):
        """
        Génère un récapitulatif journalier des revenus pour les N derniers jours.
        Parfait pour les graphiques en lignes / barres du dashboard admin.
        """
        since_date = timezone.now() - timedelta(days=days)
        queryset = (
            Transaction.objects.filter(
                payment_status=PaymentStatus.SUCCESS,
                created_at__gte=since_date
            )
            .annotate(period=TruncDay('created_at'))
            .values('period')
            .annotate(
                gmv_xaf=Sum('amount_xaf'),
                commission_xaf=Sum('platform_commission_xaf'),
                payout_xaf=Sum('technician_payout_xaf'),
                count=Count('id')
            )
            .order_by('period')
        )
        return list(queryset)

    @staticmethod
    def get_weekly_revenue(weeks=12):
        """
        Génère un récapitulatif hebdomadaire des revenus pour les N dernières semaines.
        """
        since_date = timezone.now() - timedelta(weeks=weeks)
        queryset = (
            Transaction.objects.filter(
                payment_status=PaymentStatus.SUCCESS,
                created_at__gte=since_date
            )
            .annotate(period=TruncWeek('created_at'))
            .values('period')
            .annotate(
                gmv_xaf=Sum('amount_xaf'),
                commission_xaf=Sum('platform_commission_xaf'),
                payout_xaf=Sum('technician_payout_xaf'),
                count=Count('id')
            )
            .order_by('period')
        )
        return list(queryset)

    @staticmethod
    def get_monthly_revenue(months=12):
        """
        Génère un récapitulatif mensuel des revenus pour les N derniers mois.
        """
        since_date = timezone.now() - timedelta(days=months * 30)
        queryset = (
            Transaction.objects.filter(
                payment_status=PaymentStatus.SUCCESS,
                created_at__gte=since_date
            )
            .annotate(period=TruncMonth('created_at'))
            .values('period')
            .annotate(
                gmv_xaf=Sum('amount_xaf'),
                commission_xaf=Sum('platform_commission_xaf'),
                payout_xaf=Sum('technician_payout_xaf'),
                count=Count('id')
            )
            .order_by('period')
        )
        return list(queryset)

    @staticmethod
    def get_annual_revenue(years=5):
        """
        Génère un récapitulatif annuel des revenus pour les N dernières années.
        """
        since_date = timezone.now() - timedelta(days=years * 365)
        queryset = (
            Transaction.objects.filter(
                payment_status=PaymentStatus.SUCCESS,
                created_at__gte=since_date
            )
            .annotate(period=TruncYear('created_at'))
            .values('period')
            .annotate(
                gmv_xaf=Sum('amount_xaf'),
                commission_xaf=Sum('platform_commission_xaf'),
                payout_xaf=Sum('technician_payout_xaf'),
                count=Count('id')
            )
            .order_by('period')
        )
        return list(queryset)

    @staticmethod
    def get_payment_method_distribution():
        """
        Répartition des revenus par mode de paiement (MTN MoMo vs Orange Money vs Cash).
        """
        queryset = (
            Transaction.objects.filter(payment_status=PaymentStatus.SUCCESS)
            .values('payment_method')
            .annotate(
                total_amount_xaf=Sum('amount_xaf'),
                transaction_count=Count('id')
            )
            .order_by('-total_amount_xaf')
        )
        return list(queryset)

    @staticmethod
    def get_city_performance():
        """
        Performance financière et volume d'interventions par ville (Douala, Yaoundé, etc.).
        """
        queryset = (
            Intervention.objects.filter(status=InterventionStatus.COMPLETED)
            .values('city')
            .annotate(
                total_revenue_xaf=Sum('estimated_cost_xaf'),
                interventions_count=Count('id')
            )
            .order_by('-total_revenue_xaf')
        )
        return list(queryset)
