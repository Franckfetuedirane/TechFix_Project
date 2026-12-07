# TechFix Mobile

Application Expo React Native autonome pour les clients et artisans TechFix au Cameroun : recherche par ville et métier, profils locaux, demandes d’intervention, suivi des missions et historique de paiement en FCFA.

## Démarrer

```powershell
cd techfix_mobile
npm install
npm run dev
```

Scannez le QR code avec Expo Go. Pour l’aperçu navigateur, utilisez `npm run web`.
Le venv Python n’est pas nécessaire pour lancer Expo.

## Mode démonstration

L’application utilise des données locales de démonstration par défaut; Django n’a pas besoin de tourner. Depuis l’écran de connexion, choisissez un profil et connectez-vous avec le mot de passe `techfix123` :

- Client : `+237690000010`
- Artisan plombier : `+237690000020`
- Artisane électricienne : `+237690000030`

Les réservations, paiements et changements de statut sont simulés en mémoire et réinitialisés au rechargement complet de l’application.

## Connecter le backend

Pour passer du mode démonstration au backend, copiez `.env.example` vers `.env`, puis définissez `EXPO_PUBLIC_API_MODE=api`. Le backend doit écouter sur toutes les interfaces réseau pour être joignable depuis un téléphone :

```powershell
cd ..
.\venv\Scripts\python.exe techfix_backend\manage.py runserver 0.0.0.0:8000
```

- Android Emulator utilise par défaut `http://10.0.2.2:8000/api/v1`.
- Expo Web et le simulateur iOS utilisent par défaut `http://localhost:8000/api/v1`.
- Sur un téléphone physique, copiez `.env.example` vers `.env` et remplacez l’adresse par l’IP locale de l’ordinateur, par exemple `http://192.168.1.25:8000/api/v1`. Le téléphone et l’ordinateur doivent être sur le même réseau.
- Pour Expo Web, l’origine `http://localhost:8081` (ou le port affiché par Expo) doit être autorisée dans `CORS_ALLOWED_ORIGINS` du backend.

Après modification de `.env`, redémarrez Expo. Le client API réel et le mock partagent les mêmes routes et payloads pour faciliter la transition.

## Parcours disponibles

- Inscription client ou artisan et connexion par numéro de téléphone.
- Recherche d’artisans disponibles par ville, quartier et métier.
- Demande urgente ou planifiée, avec repères d’adresse adaptés aux usages locaux.
- Paiement espèces, MTN MoMo ou Orange Money; les paiements opérateur restent en attente jusqu’à l’intégration de leurs API.
- Espace artisan : missions, changement de statut, profil, spécialité et tarifs.

Sur appareil natif, la session reste en mémoire pendant l’exécution de l’app. Sur le web, le jeton est conservé dans le stockage local du navigateur.
