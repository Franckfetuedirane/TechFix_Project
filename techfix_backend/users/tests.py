from datetime import timedelta
from decimal import Decimal

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from users.models import User, TechnicianProfile, RoleChoices, CityChoices
from services.models import Category, Service
from bookings.models import Intervention, InterventionStatus


class TechFixAPIFlowTests(APITestCase):
    def setUp(self):
        self.password = "techfix123"
        self.client_user = User.objects.create_user(
            username="client1",
            email="c@test.cm",
            phone_number="+237611111111",
            password=self.password,
            role=RoleChoices.CLIENT,
            city=CityChoices.DOUALA,
            first_name="Marie",
            last_name="Test",
        )
        self.tech_user = User.objects.create_user(
            username="tech1",
            email="t@test.cm",
            phone_number="+237622222222",
            password=self.password,
            role=RoleChoices.TECHNICIAN,
            city=CityChoices.DOUALA,
            first_name="Jean",
            last_name="Elec",
        )
        self.admin = User.objects.create_user(
            username="admin1",
            email="a@test.cm",
            phone_number="+237633333333",
            password=self.password,
            role=RoleChoices.ADMIN,
            city=CityChoices.DOUALA,
            is_staff=True,
        )
        self.category = Category.objects.create(name="Électricité", icon="flash-outline")
        self.profile = TechnicianProfile.objects.create(
            user=self.tech_user,
            specialty_category=self.category,
            city=CityChoices.DOUALA,
            neighborhood="Akwa",
            bio="Pro",
            is_available=True,
            is_cni_verified=True,
        )
        self.service = Service.objects.create(
            category=self.category,
            technician=self.profile,
            title="Dépannage",
            base_price_xaf=Decimal("15000"),
        )

    def test_public_catalog_and_technicians(self):
        cats = self.client.get("/api/v1/services/categories/")
        self.assertEqual(cats.status_code, status.HTTP_200_OK)
        techs = self.client.get("/api/v1/users/technicians/?city=DOUALA")
        self.assertEqual(techs.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(techs.data["count"], 1)
        detail = self.client.get(f"/api/v1/users/technicians/{self.profile.id}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)
        schema = self.client.get("/api/v1/schema/")
        self.assertEqual(schema.status_code, status.HTTP_200_OK)

    def test_login_with_phone_and_booking_flow(self):
        login = self.client.post(
            "/api/v1/users/auth/login/",
            {"phone_number": "+237611111111", "password": self.password},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK, login.data)
        self.assertIn("access", login.data)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")

        me = self.client.get("/api/v1/users/me/")
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data["role"], "CLIENT")

        booking = self.client.post(
            "/api/v1/bookings/",
            {
                "technician": self.profile.id,
                "service": self.service.id,
                "urgency_type": "URGENT",
                "problem_description": "Disjoncteur qui saute",
                "scheduled_at": (timezone.now() + timedelta(hours=2)).isoformat(),
                "city": "DOUALA",
                "neighborhood": "Akwa",
                "address_details": "2e étage",
                "estimated_cost_xaf": "15000.00",
            },
            format="json",
        )
        self.assertEqual(booking.status_code, status.HTTP_201_CREATED, booking.data)
        booking_id = booking.data["id"]

        pay = self.client.post(
            "/api/v1/payments/initiate/",
            {"intervention_id": booking_id, "payment_method": "CASH"},
            format="json",
        )
        self.assertEqual(pay.status_code, status.HTTP_201_CREATED, pay.data)
        self.assertEqual(pay.data["transaction"]["payment_status"], "SUCCESS")

        tech_login = self.client.post(
            "/api/v1/users/auth/login/",
            {"username": "tech1", "password": self.password},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tech_login.data['access']}")
        status_resp = self.client.patch(
            f"/api/v1/bookings/{booking_id}/status/",
            {"status": "ACCEPTED"},
            format="json",
        )
        self.assertEqual(status_resp.status_code, status.HTTP_200_OK, status_resp.data)

        avail = self.client.patch(
            "/api/v1/users/technicians/me/",
            {"is_available": False},
            format="json",
        )
        self.assertEqual(avail.status_code, status.HTTP_200_OK)
        self.assertFalse(avail.data["is_available"])

        admin_login = self.client.post(
            "/api/v1/users/auth/login/",
            {"username": "admin1", "password": self.password},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_login.data['access']}")
        kpis = self.client.get("/api/v1/analytics/kpi-summary/")
        self.assertEqual(kpis.status_code, status.HTTP_200_OK, kpis.data)
        self.assertEqual(kpis.data["currency"], "FCFA")
