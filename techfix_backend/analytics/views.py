"""
Views for analytics app in TechFix CM.
Reserved for Admin Users to retrieve financial KPI summaries, revenue graphs, and distributions.
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import BasePermission, IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiParameter
from users.models import RoleChoices

from .managers import FinancialAnalyticsManager
from .serializers import FinancialKPISerializer, RevenuePeriodSerializer


class IsStaffOrPlatformAdmin(BasePermission):
    """Staff Django ou utilisateur avec le rôle ADMIN de la plateforme."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_staff or getattr(user, 'role', None) == RoleChoices.ADMIN)
        )


class AdminDashboardSummaryView(APIView):
    """
    Endpoint réservé à l'administration : Vue d'ensemble des KPI clés et de la santé financière.
    """
    permission_classes = [IsAuthenticated, IsStaffOrPlatformAdmin]
    serializer_class = FinancialKPISerializer

    @extend_schema(responses={200: FinancialKPISerializer})
    def get(self, request):
        kpis = FinancialAnalyticsManager.get_overall_kpis()
        return Response(kpis)


class RevenueTrendsView(APIView):
    """
    Endpoint réservé à l'administration : Génération des séries temporelles (Journalières, Hebdomadaires, Mensuelles, Annuelles)
    pour les graphiques d'évolution des revenus (GMV, Commission, Payout).
    """
    permission_classes = [IsAuthenticated, IsStaffOrPlatformAdmin]
    serializer_class = RevenuePeriodSerializer

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name='period_type',
                description='Type de période temporelle : daily, weekly, monthly, annual',
                type=str,
                default='monthly'
            )
        ],
        responses={200: RevenuePeriodSerializer(many=True)}
    )
    def get(self, request):
        period_type = request.query_params.get('period_type', 'monthly').lower()

        if period_type == 'daily':
            data = FinancialAnalyticsManager.get_daily_revenue(days=30)
        elif period_type == 'weekly':
            data = FinancialAnalyticsManager.get_weekly_revenue(weeks=12)
        elif period_type == 'annual':
            data = FinancialAnalyticsManager.get_annual_revenue(years=5)
        else:
            data = FinancialAnalyticsManager.get_monthly_revenue(months=12)

        return Response({
            "period_type": period_type,
            "data": data
        })


class AnalyticsDistributionView(APIView):
    """
    Endpoint réservé à l'administration : Répartition des revenus par mode de paiement et par ville.
    """
    permission_classes = [IsAuthenticated, IsStaffOrPlatformAdmin]
    serializer_class = FinancialKPISerializer

    def get(self, request):
        payment_methods = FinancialAnalyticsManager.get_payment_method_distribution()
        city_performance = FinancialAnalyticsManager.get_city_performance()

        return Response({
            "payment_methods_distribution": payment_methods,
            "city_performance": city_performance
        })
