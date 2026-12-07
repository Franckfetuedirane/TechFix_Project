"""Charge des données de démonstration pour TechFix CM."""

from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from users.models import User, TechnicianProfile, RoleChoices, CityChoices
from services.models import Category, Service
from bookings.models import Intervention, InterventionStatus, UrgencyType
from payments.models import Transaction, PaymentMethod, PaymentStatus


class Command(BaseCommand):
    help = "Crée des catégories, techniciens, clients et interventions de démo."

    def handle(self, *args, **options):
        password = "techfix123"

        admin, _ = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@techfix.cm",
                "phone_number": "+237600000000",
                "role": RoleChoices.ADMIN,
                "city": CityChoices.DOUALA,
                "first_name": "Amina",
                "last_name": "Nguema",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        admin.set_password(password)
        admin.is_staff = True
        admin.is_superuser = True
        admin.role = RoleChoices.ADMIN
        admin.save()

        categories_data = [
            ("Électricité", "flash-outline", "Installations, pannes électriques, disjoncteurs."),
            ("Plomberie", "water-outline", "Fuites, robinets, canalisations, chauffe-eau."),
            ("Climatisation", "snow-outline", "Entretien et réparation de splits et climatiseurs."),
            ("Froid & Réfrigération", "cube-outline", "Frigos, chambres froides, congélateurs."),
            ("Menuiserie", "hammer-outline", "Portes, fenêtres, meubles et réparations bois."),
        ]
        categories = {}
        for name, icon, description in categories_data:
            cat, _ = Category.objects.get_or_create(
                name=name,
                defaults={"icon": icon, "description": description, "is_active": True},
            )
            categories[name] = cat

        technicians_data = [
            {
                "username": "jean.elec",
                "first_name": "Jean",
                "last_name": "Mbarga",
                "phone_number": "+237671000001",
                "email": "jean.mbarga@techfix.cm",
                "city": CityChoices.DOUALA,
                "neighborhood": "Akwa",
                "specialty": "Électricité",
                "bio": "Électricien agréé, interventions d'urgence 7j/7 à Douala.",
                "years": 8,
                "rating": Decimal("4.80"),
                "reviews": 124,
                "cni": True,
                "services": [
                    ("Dépannage court-circuit", Decimal("15000"), "Diagnostic et remise en sécurité du tableau."),
                    ("Installation prise / luminaire", Decimal("8000"), "Pose et raccordement aux normes."),
                ],
            },
            {
                "username": "fatou.plomberie",
                "first_name": "Fatou",
                "last_name": "Ngo",
                "phone_number": "+237672000002",
                "email": "fatou.ngo@techfix.cm",
                "city": CityChoices.YAOUNDE,
                "neighborhood": "Bastos",
                "specialty": "Plomberie",
                "bio": "Plombière expérimentée, fuites et sanitaires à Yaoundé.",
                "years": 6,
                "rating": Decimal("4.70"),
                "reviews": 89,
                "cni": True,
                "services": [
                    ("Réparation fuite sous évier", Decimal("12000"), "Joint, siphon, remplacement robinet."),
                    ("Débouchage canalisation", Decimal("18000"), "Intervention rapide avec matériel pro."),
                ],
            },
            {
                "username": "ali.clim",
                "first_name": "Ali",
                "last_name": "Mohamadou",
                "phone_number": "+237673000003",
                "email": "ali.clim@techfix.cm",
                "city": CityChoices.DOUALA,
                "neighborhood": "Bonapriso",
                "specialty": "Climatisation",
                "bio": "Spécialiste splits résidentiels et bureaux.",
                "years": 10,
                "rating": Decimal("4.90"),
                "reviews": 201,
                "cni": True,
                "services": [
                    ("Entretien climatiseur split", Decimal("25000"), "Nettoyage, gaz, contrôle électrique."),
                    ("Réparation split en panne", Decimal("35000"), "Diagnostic + pièces hors forfait."),
                ],
            },
            {
                "username": "claire.froid",
                "first_name": "Claire",
                "last_name": "Fouda",
                "phone_number": "+237674000004",
                "email": "claire.fouda@techfix.cm",
                "city": CityChoices.BAFOUSSAM,
                "neighborhood": "Banengo",
                "specialty": "Froid & Réfrigération",
                "bio": "Technicienne froid commercial et ménager.",
                "years": 5,
                "rating": Decimal("4.50"),
                "reviews": 42,
                "cni": False,
                "services": [
                    ("Réparation réfrigérateur", Decimal("20000"), "Thermostat, gaz, groupe."),
                ],
            },
        ]

        tech_profiles = []
        for data in technicians_data:
            user, created = User.objects.get_or_create(
                username=data["username"],
                defaults={
                    "email": data["email"],
                    "phone_number": data["phone_number"],
                    "role": RoleChoices.TECHNICIAN,
                    "city": data["city"],
                    "first_name": data["first_name"],
                    "last_name": data["last_name"],
                },
            )
            user.set_password(password)
            user.role = RoleChoices.TECHNICIAN
            user.save()
            profile, _ = TechnicianProfile.objects.get_or_create(
                user=user,
                defaults={
                    "city": data["city"],
                    "neighborhood": data["neighborhood"],
                    "bio": data["bio"],
                    "specialty_category": categories[data["specialty"]],
                },
            )
            profile.specialty_category = categories[data["specialty"]]
            profile.bio = data["bio"]
            profile.city = data["city"]
            profile.neighborhood = data["neighborhood"]
            profile.years_of_experience = data["years"]
            profile.rating = data["rating"]
            profile.total_reviews = data["reviews"]
            profile.is_cni_verified = data["cni"]
            profile.is_available = True
            profile.save()
            tech_profiles.append(profile)

            for title, price, desc in data["services"]:
                Service.objects.get_or_create(
                    technician=profile,
                    title=title,
                    defaults={
                        "category": categories[data["specialty"]],
                        "base_price_xaf": price,
                        "description": desc,
                        "is_available": True,
                    },
                )

        client, _ = User.objects.get_or_create(
            username="marie.client",
            defaults={
                "email": "marie.client@techfix.cm",
                "phone_number": "+237690000099",
                "role": RoleChoices.CLIENT,
                "city": CityChoices.DOUALA,
                "first_name": "Marie",
                "last_name": "Kamga",
            },
        )
        client.set_password(password)
        client.role = RoleChoices.CLIENT
        client.save()

        jean = tech_profiles[0]
        service = jean.services.first()
        intervention, created = Intervention.objects.get_or_create(
            client=client,
            technician=jean,
            problem_description="Le disjoncteur saute dès que j'allume le climatiseur.",
            defaults={
                "service": service,
                "status": InterventionStatus.COMPLETED,
                "urgency_type": UrgencyType.URGENT,
                "scheduled_at": timezone.now() - timedelta(days=2),
                "city": CityChoices.DOUALA,
                "neighborhood": "Akwa",
                "address_details": "Immeuble bleu, 2e étage, face pharmacie.",
                "estimated_cost_xaf": Decimal("15000"),
            },
        )
        if created or not Transaction.objects.filter(intervention=intervention).exists():
            Transaction.objects.get_or_create(
                intervention=intervention,
                defaults={
                    "amount_xaf": intervention.estimated_cost_xaf,
                    "payment_method": PaymentMethod.MTN_MOMO,
                    "payment_status": PaymentStatus.SUCCESS,
                    "payer_phone_number": client.phone_number,
                },
            )

        self.stdout.write(self.style.SUCCESS(
            "Données de démo prêtes. Comptes (mot de passe: techfix123) : "
            "admin / marie.client / jean.elec — ou téléphone +237690000099 / +237671000001"
        ))
