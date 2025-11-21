# 📝 Gestionnaire de Tâches

Une application web moderne et colorée de gestion de tâches avec interface en français, inspirée de Todoist et Notion.

## ✨ Fonctionnalités

### 🎯 Gestion des Tâches
- ✅ Créer, modifier, supprimer et marquer les tâches comme terminées
- 📋 Affichage des tâches sous forme de cartes dans une liste
- 🔍 Filtrage par projet et type (sélecteurs déroulants)
- 📊 Tri par Importance, Priorité ou Taille
- ✔️ Indicateur visuel pour les tâches terminées (checkbox + style barré)
- 📈 Barres de progression colorées pour l'importance et la priorité
- 🎨 Badge coloré pour la taille (valeurs Fibonacci)

### 📁 Gestion des Projets
- ➕ CRUD complet pour les projets
- 🎨 Sélecteur de couleur (20 couleurs prédéfinies)
- 🏢 Catégories: Pro / Perso
- 🔒 Suppression autorisée uniquement si aucune tâche n'est associée

### 🏷️ Gestion des Types
- ➕ CRUD complet pour les types de tâches
- 📝 Types par défaut: Tâche, Bug, Amélioration, Idée

### 📊 Tableau de Bord Statistiques
- 📈 Nombre total de tâches actives
- ✅ Tâches complétées aujourd'hui
- 📅 Tâches complétées ce mois
- 📆 Tâches complétées cette année
- 📊 Graphiques (barres et camemberts)

## 🎨 Design

- **Style**: Coloré et ludique, inspiré de Todoist/Notion
- **Palette**: Pastels doux (lavande, pêche, menthe, bleu ciel, corail)
- **Cartes**: Blanches avec ombres douces, coins arrondis (12px)
- **Typographie**: Polices modernes sans-serif (Inter, Poppins)
- **Animations**: Transitions fluides (0.2s) sur hover et interactions
- **Icônes**: Lucide React, style arrondi
- **Responsive**: Design adaptatif mobile-first

## 🛠️ Stack Technique

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Realtime)
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date Handling**: date-fns

## 📦 Installation

### Prérequis

- Node.js (v18 ou supérieur)
- npm ou yarn
- Compte Supabase (gratuit)

### 1. Cloner le repository

```bash
git clone <repository-url>
cd Todoapp
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration Supabase

1. Créez un compte sur [Supabase](https://supabase.com)
2. Créez un nouveau projet
3. Dans l'éditeur SQL de Supabase, exécutez le script `supabase-schema.sql`
4. Récupérez votre URL de projet et votre clé anon dans Settings > API

### 4. Configuration des variables d'environnement

Créez un fichier `.env` à la racine du projet:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Lancer l'application en développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### 6. Build pour la production

```bash
npm run build
```

Les fichiers de production seront générés dans le dossier `dist/`

## 📊 Structure de la Base de Données

### Table: `tasks`
- `id` (UUID, clé primaire)
- `titre` (VARCHAR 255, NOT NULL)
- `description` (TEXT, NULL)
- `priorite` (FLOAT, DEFAULT 50, range 0-100)
- `importance` (FLOAT, DEFAULT 50, range 0-100)
- `taille` (INTEGER, valeurs Fibonacci: 1,2,3,5,8,13,21,34)
- `type_id` (UUID, clé étrangère vers types)
- `projet_id` (UUID, clé étrangère vers projets, NULL)
- `completed` (BOOLEAN, DEFAULT false)
- `completed_at` (TIMESTAMP, NULL)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Table: `projets`
- `id` (UUID, clé primaire)
- `nom` (VARCHAR 100, NOT NULL)
- `categorie` (VARCHAR 50, "pro" ou "perso")
- `couleur` (VARCHAR 7, couleur hexadécimale)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Table: `types`
- `id` (UUID, clé primaire)
- `nom` (VARCHAR 50, NOT NULL)
- `created_at` (TIMESTAMP)

## 🚀 Déploiement

### Vercel

1. Installez Vercel CLI: `npm i -g vercel`
2. Déployez: `vercel`
3. Configurez les variables d'environnement dans le dashboard Vercel

### Netlify

1. Installez Netlify CLI: `npm i -g netlify-cli`
2. Déployez: `netlify deploy --prod`
3. Configurez les variables d'environnement dans le dashboard Netlify

## 📝 Utilisation

### Onglet Tâches
- Créez des tâches avec titre, description, priorité, importance et taille
- Filtrez par projet et type
- Triez par importance, priorité ou taille
- Cochez les tâches pour les marquer comme terminées
- Modifiez ou supprimez des tâches

### Onglet Projets
- Créez des projets avec nom, catégorie (Pro/Perso) et couleur
- Visualisez le nombre de tâches par projet
- Les projets avec des tâches associées ne peuvent pas être supprimés

### Onglet Types
- Créez des types personnalisés pour vos tâches
- Modifiez ou supprimez les types existants

### Onglet Statistiques
- Consultez vos statistiques de productivité
- Visualisez la répartition de vos tâches par type et projet
- Suivez votre taux d'achèvement

## 🎯 Tailles Fibonacci

Les tailles de tâches suivent la suite de Fibonacci pour une meilleure estimation:
- **1**: Tâche très petite (quelques minutes)
- **2**: Petite tâche
- **3**: Tâche moyenne
- **5**: Tâche importante
- **8**: Grande tâche
- **13**: Très grande tâche
- **21**: Tâche majeure
- **34**: Tâche épique

## 🤝 Contribution

Les contributions sont les bienvenues! N'hésitez pas à ouvrir une issue ou une pull request.

## 📄 Licence

MIT

## 🙏 Remerciements

- Design inspiré de Todoist et Notion
- Icônes par Lucide
- Animations par Framer Motion
- Backend par Supabase
