# 🎓 EduTrack Niger - Assistant Enseignant

[![Version](https://img.shields.io/badge/version-1.0.0--final-indigo)](https://github.com/mahamadou-dev/EDUTRACK_NIGER)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-orange)](https://expo.dev)
[![Offline](https://img.shields.io/badge/data-100%25%20Offline-emerald)](https://sqlite.org)

**EduTrack Niger** est l'assistant numérique personnel conçu pour les enseignants du cycle primaire et secondaire. L'application transforme votre smartphone en un carnet de notes numérique intelligent, capable de gérer vos classes, calculer les moyennes et générer des bulletins officiels sans aucune connexion internet.

---

## ✨ Fonctionnalités Clés

### 🔐 Espace Enseignant Sécurisé
- **Profil Personnel** : Configurez votre identité (Nom, Établissement, Ville).
- **Authentification** : Accès sécurisé à vos données pédagogiques.

### 📚 Gestion de Classe & Élèves
- **Multi-Classes** : Créez et gérez plusieurs salles (ex: 6ème A, 3ème B).
- **Roster Numérique** : Enregistrez vos élèves avec leurs coordonnées (Parents, Sexe).
- **Matières Configurables** : Définissez vos matières et leurs coefficients spécifiques.

### 📝 Système d'Évaluation Avancé
- **Gestion des Examens** : Créez des Devoirs et Compositions avec barème personnalisé.
- **Saisie Rapide (Grid)** : Interface type "Tableur" pour saisir les notes de toute la classe en une fois.
- **Validation** : Contrôle automatique des notes (impossible de saisir 21/20).

### 📊 Statistiques & Rapports
- **Calculs Automatiques** : Moyennes pondérées instantanées par matière et globales.
- **Classements** : Génération automatique du rang de chaque élève.
- **Bulletins PDF** : Exportez des bulletins officiels professionnels pour impression ou partage.

---

## 🛠️ Architecture Technique

- **Framework** : Expo / React Native (SDK 52)
- **Langage** : TypeScript
- **Base de Données** : SQLite (via `expo-sqlite` & `drizzle-orm`)
- **UI/UX** : NativeWind (Tailwind CSS) + Dark Mode Premium
- **Export** : `expo-print` (Génération HTML -> PDF)

### Structure du Projet
```text
├── app/               # Routes (Expo Router)
│   ├── auth/          # Signup & Login
│   ├── classes/       # Gestion Classes & Stats
│   ├── grades/        # Saisie des Notes
│   ├── students/      # Liste Élèves & Bulletins
│   ├── settings/      # Profil & Déconnexion
│   └── index.tsx      # Dashboard
├── src/
│   ├── db/            # Schéma SQLite (Teachers, Classes, Exams...)
│   ├── services/      # Logique Métier (SchoolService, SyncService)
│   └── store/         # State Global (Zustand)
```

---

## 🚀 Guide d'Installation

1.  **Cloner le dépôt** :
    ```bash
    git clone https://github.com/mahamadou-dev/EDUTRACK_NIGER.git
    cd EDUTRACK_NIGER
    ```

2.  **Installer les dépendances** :
    ```bash
    npm install
    ```

3.  **Lancer l'application** :
    ```bash
    npx expo start --clear
    ```

---

## 👤 Auteur
**Mahamadou - GremahTech**
*Solutions Numériques pour l'Éducation au Niger*

© 2026 GremahTech. Tous droits réservés.
