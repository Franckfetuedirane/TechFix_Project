"""
DRF Serializers for User registration, User detail, and TechnicianProfile.
"""

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from .models import TechnicianProfile, RoleChoices, CityChoices

User = get_user_model()


class TechFixTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Login JWT par nom d'utilisateur ou numéro de téléphone."""
    phone_number = serializers.CharField(required=False, allow_blank=True)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields[self.username_field].required = False

    def validate(self, attrs):
        phone = (attrs.pop('phone_number', None) or '').strip()
        username = attrs.get(self.username_field)
        if phone and not username:
            try:
                user = User.objects.get(phone_number=phone)
                attrs[self.username_field] = user.username
            except User.DoesNotExist:
                attrs[self.username_field] = phone
        elif not username:
            raise serializers.ValidationError(
                "Indiquez un nom d'utilisateur ou un numéro de téléphone."
            )
        return super().validate(attrs)


class UserSerializer(serializers.ModelSerializer):
    """Serializer pour l'affichage de l'utilisateur."""
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'phone_number', 'role', 'city', 'is_phone_verified', 'date_joined'
        ]
        read_only_fields = ['id', 'date_joined', 'is_phone_verified']


class UserRegisterSerializer(serializers.ModelSerializer):
    """Serializer pour l'inscription d'un nouvel utilisateur (Client ou Technicien)."""
    password = serializers.CharField(write_only=True, min_length=6)
    neighborhood = serializers.CharField(write_only=True, required=False, allow_blank=True)
    bio = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'phone_number', 'password',
            'first_name', 'last_name', 'role', 'city',
            'neighborhood', 'bio'
        ]

    def create(self, validated_data):
        neighborhood = validated_data.pop('neighborhood', '')
        bio = validated_data.pop('bio', '')
        password = validated_data.pop('password')

        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()

        # Si l'utilisateur s'inscrit comme technicien, créer automatiquement son profil
        if user.role == RoleChoices.TECHNICIAN:
            TechnicianProfile.objects.create(
                user=user,
                city=user.city,
                neighborhood=neighborhood or "Centre Ville",
                bio=bio
            )

        return user


class TechnicianProfileSerializer(serializers.ModelSerializer):
    """Serializer complet pour les détails d'un technicien."""
    user = UserSerializer(read_only=True)
    specialty_name = serializers.CharField(source='specialty_category.name', read_only=True)

    class Meta:
        model = TechnicianProfile
        fields = [
            'id', 'user', 'avatar', 'specialty_category', 'specialty_name',
            'bio', 'is_cni_verified', 'city', 'neighborhood', 'rating',
            'total_reviews', 'is_available', 'years_of_experience'
        ]
        read_only_fields = ['rating', 'total_reviews', 'is_cni_verified']


class TechnicianListSerializer(serializers.ModelSerializer):
    """Serializer abrégé pour la liste filtrée des techniciens."""
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    phone_number = serializers.CharField(source='user.phone_number', read_only=True)
    specialty_name = serializers.CharField(source='specialty_category.name', read_only=True)

    class Meta:
        model = TechnicianProfile
        fields = [
            'id', 'full_name', 'phone_number', 'avatar', 'specialty_name',
            'city', 'neighborhood', 'rating', 'total_reviews',
            'is_available', 'is_cni_verified', 'years_of_experience'
        ]
