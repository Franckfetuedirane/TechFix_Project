"""
URL patterns for users app.
Includes JWT login, registration, user profile, and technician endpoints.
"""

from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .views import (
    UserRegisterView,
    UserProfileView,
    TechnicianListView,
    TechnicianDetailView,
    MyTechnicianProfileView,
)
from .serializers import TechFixTokenObtainPairSerializer

urlpatterns = [
    # JWT Authentication Endpoints
    path('auth/register/', UserRegisterView.as_view(), name='auth-register'),
    path('auth/login/', TokenObtainPairView.as_view(serializer_class=TechFixTokenObtainPairSerializer), name='auth-login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='auth-token-refresh'),

    # Current User Profile
    path('me/', UserProfileView.as_view(), name='user-profile'),

    # Technician Discovery Endpoints
    path('technicians/me/', MyTechnicianProfileView.as_view(), name='technician-me'),
    path('technicians/', TechnicianListView.as_view(), name='technician-list'),
    path('technicians/<int:pk>/', TechnicianDetailView.as_view(), name='technician-detail'),
]
