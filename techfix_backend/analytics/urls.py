"""
URL patterns for analytics app.
"""

from django.urls import path
from .views import (
    AdminDashboardSummaryView,
    RevenueTrendsView,
    AnalyticsDistributionView,
)

urlpatterns = [
    path('kpi-summary/', AdminDashboardSummaryView.as_view(), name='analytics-kpi-summary'),
    path('revenue-trends/', RevenueTrendsView.as_view(), name='analytics-revenue-trends'),
    path('distribution/', AnalyticsDistributionView.as_view(), name='analytics-distribution'),
]
