"""
URL patterns for services app.
"""

from django.urls import path
from .views import CategoryListView, ServiceListView, ServiceCreateView

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('', ServiceListView.as_view(), name='service-list'),
    path('create/', ServiceCreateView.as_view(), name='service-create'),
]
