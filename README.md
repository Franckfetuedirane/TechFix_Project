# TechFix CM Backend 🇨🇲

Backend complet pour **TechFix CM**, l'application mobile React Native de mise en relation entre clients et techniciens de dépannage au Cameroun (Douala, Yaoundé, Bafoussam, Garoua, Bamenda).

---

## 🛠️ Stack Technique

- **Framework** : Django 5.x & Django REST Framework (DRF)
- **Authentification** : JWT (`djangorestframework-simplejwt`)
- **Documentation API** : Swagger UI / OpenAPI 3.0 via `drf-spectacular` (`/api/v1/docs/`)
- **Base de Données** : PostgreSQL (avec fallback SQLite pour dev local)
- **Devise** : Franc CFA (XAF)

---

## 🚀 Guide d'Initialisation & Commandes Terminal

### 1. Prérequis & Environnement Virtuel

```bash
# Se placer dans le répertoire du projet
cd e:\TechFix

# Créer un environnement virtuel Python
python -m venv venv

# Activer l'environnement virtuel (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Installer toutes les dépendances
pip install -r requirements.txt
```

### 2. Configuration des Variables d'Environnement

```bash
# Copier le fichier d'exemple .env
cp .env.example .env
```

Pour utiliser SQLite immédiatement en mode développement local :
Définissez dans le fichier `.env` ou votre terminal : `USE_SQLITE=True`.

### 3. Base de données et Migrations

```bash
cd techfix_backend

# Générer les fichiers de migrations Django pour toutes les applications
python manage.py makemigrations users services bookings payments analytics

# Appliquer les migrations sur la base de données PostgreSQL / SQLite
python manage.py migrate
```

### 4. Création d'un Administrateur (Superuser)

```bash
python manage.py createsuperuser
```

### 5. Démarrage du Serveur de Développement

```bash
python manage.py runserver 0.0.0.0:8000
```

---

## 📚 Endpoints API & Swagger UI

Une fois le serveur démarré, accédez à la documentation interactive des endpoints :

- **Documentation Swagger UI** : `http://127.0.0.1:8000/api/v1/docs/`
- **Documentation Redoc** : `http://127.0.0.1:8000/api/v1/redoc/`
- **Schéma OpenAPI JSON** : `http://127.0.0.1:8000/api/v1/schema/`

---

## 🔑 Principaux Endpoints Métier

### 1. Authentification & Utilisateurs (`/api/v1/users/`)
- `POST /api/v1/users/auth/register/` : Inscription Client ou Technicien.
- `POST /api/v1/users/auth/login/` : Obtenir les tokens JWT (Access & Refresh).
- `GET /api/v1/users/technicians/?city=DOUALA&specialty_category=1` : **Étape 2.1** - Lister les techniciens disponibles filtrés par ville et par catégorie.
- `GET /api/v1/users/technicians/{id}/` : **Étape 2.2** - Détails d'un technicien (profil, tarifs, avis, CNI).

### 2. Catalogue Services (`/api/v1/services/`)
- `GET /api/v1/services/categories/` : Liste des catégories (Électricité, Plomberie, Climatisation, etc.).
- `GET /api/v1/services/` : Liste des tarifs de prestations en FCFA.

### 3. Demandes d'Intervention (`/api/v1/bookings/`)
- `POST /api/v1/bookings/` : **Étape 2.3** - Création d'une nouvelle demande d'intervention par un client.
- `GET /api/v1/bookings/my-bookings/` : Liste des interventions de l'utilisateur connecté.
- `PATCH /api/v1/bookings/{id}/status/` : **Étape 2.4** - Mise à jour du statut par le technicien (`ACCEPTED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`).

### 4. Paiements (`/api/v1/payments/`)
- `POST /api/v1/payments/initiate/` : Initiation du paiement via `MTN_MOMO`, `ORANGE_MONEY` ou `CASH`.

### 5. Analytique Financière Admin (`/api/v1/analytics/`)
- `GET /api/v1/analytics/kpi-summary/` : Vue d'ensemble des KPI (GMV, Commissions, Utilisateurs).
- `GET /api/v1/analytics/revenue-trends/?period_type=monthly` : Récapitulatif périodique (journalier, hebdomadaire, mensuel, annuel).
- `GET /api/v1/analytics/distribution/` : Répartition par mode de paiement et par ville.
