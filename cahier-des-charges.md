# CAHIER DES CHARGES — PLATEFORME DE GESTION ET DE VISUALISATION DE PROJETS URBAINS

## 1. CONTEXTE DU PROJET

Je veux développer une plateforme web moderne et premium permettant de présenter, gérer et visualiser des projets urbains et immobiliers.

La plateforme doit permettre à un administrateur de créer des projets urbains, d'ajouter toutes les informations nécessaires, d'importer des modèles 3D, des plans, des images et des visites 360°, puis de publier une page publique immersive permettant aux visiteurs de découvrir le projet.

L'expérience utilisateur doit être moderne, minimaliste, premium et fortement orientée vers la visualisation.

Le design doit s'inspirer des sites d'agences digitales haut de gamme comme Vinode, avec :

* grandes typographies ;
* beaucoup d'espace ;
* animations fluides ;
* transitions élégantes ;
* micro-interactions ;
* sections immersives ;
* cartes modernes ;
* images et modèles 3D mis en avant ;
* navigation simple ;
* responsive design.

NE PAS copier le design ou le code d'un site existant. S'inspirer uniquement des principes visuels et UX.

---

# 2. OBJECTIFS

La plateforme doit permettre de :

1. gérer les projets urbains ;
2. gérer les designs et modèles 3D ;
3. gérer plusieurs versions d'un même design ;
4. présenter les projets sur une page publique ;
5. afficher une carte interactive ;
6. afficher les commodités autour du projet ;
7. présenter les intérieurs ;
8. afficher des visites virtuelles 360° ;
9. présenter les matériaux et technologies de construction ;
10. gérer les documents techniques ;
11. permettre aux designers de travailler sur les projets ;
12. permettre aux administrateurs de valider ou demander des modifications ;
13. offrir une expérience 3D interactive.

---

# 3. STACK TECHNIQUE

Utiliser cette stack sauf raison technique sérieuse de faire autrement.

## Frontend

* React
* Vite
* javaScript
* Tailwind CSS
* React Router
* Three.js
* React Three Fiber
* @react-three/drei
* Framer Motion
* React Hook Form
* Zod
* CORS(cross orign resource sharing)

## Backend

* Node.js
* Express
* TypeScript
* MongoDB
* Mongoose
* JWT
* bcrypt

## Stockage

Utiliser un système de stockage externe pour :

* modèles 3D ;
* images ;
* vidéos ;
* fichiers PDF ;
* plans ;
* documents.

Ne jamais stocker les gros fichiers binaires directement dans MongoDB.

Prévoir une abstraction de stockage afin de pouvoir utiliser :

* Cloudinary ;
* AWS S3 ;
* ou un autre stockage compatible S3.

## Cartographie

Prévoir une architecture compatible avec :

* Mapbox ;
* OpenStreetMap ;
* ou Google Maps.

Créer une abstraction MapProvider afin de pouvoir changer de fournisseur facilement.

---

# 4. ARCHITECTURE DU PROJET

Créer une architecture propre et scalable.

Structure recommandée :

```text
project/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── lib/
│   │
│   └── ...
│
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── config/
│   │
│   └── ...
│
├── README.md
├── .env.example
└── package.json
```

Séparer clairement frontend et backend.

Utiliser TypeScript partout.

---

# 5. RÔLES UTILISATEURS

Prévoir trois rôles principaux.

## ADMIN

L'administrateur peut :

* créer un projet ;
* modifier un projet ;
* supprimer un projet ;
* publier/dépublier un projet ;
* gérer les utilisateurs ;
* ajouter des designers ;
* assigner des projets ;
* importer des modèles 3D ;
* gérer les versions ;
* ajouter des images ;
* ajouter des documents ;
* gérer la localisation ;
* gérer les points d'intérêt ;
* ajouter les technologies de construction ;
* gérer les visites 360° ;
* valider les designs ;
* demander des modifications.

## DESIGNER

Le designer peut :

* voir les projets qui lui sont assignés ;
* consulter les informations du projet ;
* télécharger les fichiers nécessaires ;
* uploader des designs ;
* uploader des modèles 3D ;
* créer une nouvelle version ;
* ajouter des commentaires ;
* consulter les retours de l'administrateur.

Il ne peut pas supprimer ou publier définitivement un projet.

## CLIENT / VISITEUR

Le visiteur peut :

* consulter les projets publiés ;
* voir les informations générales ;
* consulter la localisation ;
* explorer le modèle 3D ;
* consulter les images ;
* consulter les intérieurs ;
* lancer une visite 360° ;
* consulter les caractéristiques techniques ;
* consulter les documents publics.

---

# 6. AUTHENTIFICATION

Créer :

* Login
* Logout
* Session persistante
* JWT
* Password hashing avec bcrypt
* Protected routes
* Role-based access control

Routes :

```text
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/refresh
```

Créer un middleware :

```text
authenticate
authorize(role)
```

---

# 7. DASHBOARD ADMIN

Créer un dashboard premium.

Sidebar :

```text
Dashboard
Projects
Designs
3D Models
360 Tours
Locations
Amenities
Technologies
Documents
Users
Settings
```

Dashboard principal :

Afficher :

* nombre total de projets ;
* projets en cours ;
* projets terminés ;
* projets en attente de validation ;
* designs à réviser ;
* designers actifs ;
* activité récente.

Ajouter des statistiques visuelles simples.

---

# 8. GESTION DES PROJETS

Créer un CRUD complet.

Un projet possède :

```text
Project
├── title
├── slug
├── reference
├── description
├── shortDescription
├── status
├── category
├── location
├── mainImage
├── gallery
├── designs
├── interiors
├── technologies
├── amenities
├── documents
├── virtualTours
├── assignedDesigners
├── createdAt
├── updatedAt
└── publishedAt
```

Statuts :

```text
DRAFT
IN_PROGRESS
REVIEW
APPROVED
PUBLISHED
ARCHIVED
```

Créer :

```text
GET    /api/projects
GET    /api/projects/:id
POST   /api/projects
PUT    /api/projects/:id
DELETE /api/projects/:id
PATCH  /api/projects/:id/publish
```

Ajouter :

* recherche ;
* filtres ;
* tri ;
* pagination.

---

# 9. PAGE DE CRÉATION D'UN PROJET

Créer un formulaire moderne organisé en étapes.

## Step 1 — General Information

* Project name
* Reference
* Description
* Category
* Status
* Main image

## Step 2 — Location

* Address
* City
* Country
* Latitude
* Longitude
* Interactive map

## Step 3 — Designs

* Models 3D
* Plans
* Renders
* Versions

## Step 4 — Interiors

* Interior images
* 360 tours
* Descriptions

## Step 5 — Build Quality

* Materials
* Technologies
* Energy features
* Technical specifications

## Step 6 — Amenities

* Forest
* Lake
* School
* Grocery
* Clinic
* Pharmacy
* Playground
* Ring road
* Custom amenities

## Step 7 — Documents

* PDF
* Plans
* Technical files
* Brochures

## Step 8 — Publish

Afficher un résumé complet avant publication.

---

# 10. MODULE 3D / DESIGNS

C'est une fonctionnalité centrale de la plateforme.

Supporter principalement :

```text
.glb
.gltf
```

Prévoir éventuellement :

```text
.obj
.fbx
```

mais ne pas essayer d'afficher directement tous les formats dans le navigateur.

Le format web principal doit être GLB/GLTF.

---

# 11. 3D VIEWER

Créer un viewer 3D avec :

* Three.js
* React Three Fiber
* Drei

Fonctionnalités :

* rotation ;
* zoom ;
* pan ;
* fullscreen ;
* reset camera ;
* changement de vue ;
* éclairage ;
* environnement ;
* loading indicator ;
* gestion des erreurs ;
* responsive.

Créer un composant réutilisable :

```text
<ModelViewer
   modelUrl=""
   environment=""
   autoRotate={false}
/>
```

Le viewer doit être performant.

Utiliser :

* lazy loading ;
* compression ;
* Draco si disponible ;
* optimisation des textures ;
* suspense/loading states.

---

# 12. DESIGNS

Un projet peut avoir plusieurs designs.

Exemple :

```text
Project
│
├── Masterplan
├── Building A
├── Building B
├── Villa Type A
└── Villa Type B
```

Chaque design :

```text
Design
├── name
├── description
├── type
├── thumbnail
├── currentVersion
├── status
└── versions[]
```

Types :

```text
MASTERPLAN
BUILDING
VILLA
APARTMENT
INTERIOR
LANDSCAPE
OTHER
```

---

# 13. VERSIONING

Créer un système de versions.

Exemple :

```text
Villa A

v1.0 — Approved
v1.1 — Approved
v1.2 — In Review
v1.3 — Draft
```

Chaque version :

```text
DesignVersion
├── versionNumber
├── modelUrl
├── previewImage
├── notes
├── uploadedBy
├── status
├── createdAt
└── approvedAt
```

Statuts :

```text
DRAFT
IN_REVIEW
CHANGES_REQUESTED
APPROVED
ARCHIVED
```

---

# 14. ANNOTATIONS 3D

Prévoir la possibilité d'ajouter des annotations sur le modèle.

Exemples :

```text
Triple glazing
Underfloor heating
Main entrance
Parking
Garden
Balcony
Solar panels
```

Une annotation doit contenir :

```text
Annotation
├── title
├── description
├── position
├── icon
└── metadata
```

Position :

```text
x
y
z
```

Dans le viewer :

* afficher un marker ;
* cliquer dessus ;
* ouvrir une information card.

---

# 15. PLANS 2D

Permettre l'upload :

```text
PDF
PNG
JPG
SVG
```

Afficher les plans dans une galerie/document viewer.

Informations :

* titre ;
* niveau ;
* description ;
* surface ;
* fichier ;
* version.

Exemple :

```text
Ground Floor
First Floor
Second Floor
Roof Plan
Site Plan
```

---

# 16. RENDERS

Créer une galerie premium pour les rendus.

Catégories :

```text
Exterior
Interior
Aerial
Night
Landscape
Detail
```

Fonctionnalités :

* fullscreen ;
* lightbox ;
* navigation ;
* lazy loading ;
* captions.

---

# 17. LOCALISATION INTERACTIVE

Créer une section :

# Location, mapped

Afficher une carte interactive.

Afficher :

```text
Project
Forest
Lake
Playground
Primary School
Grocery
Clinic
Pharmacy
Ring Road
```

Chaque amenity possède :

```text
Amenity
├── name
├── category
├── latitude
├── longitude
├── distance
├── description
├── icon
└── project
```

Calculer automatiquement la distance entre le projet et le point d'intérêt.

Afficher :

```text
Forest
1.2 km

Primary School
850 m

Grocery
600 m

Clinic
2.1 km
```

Ne pas inventer les distances : elles doivent être calculées à partir des coordonnées ou saisies explicitement par l'admin.

---

# 18. INTÉRIEURS

Créer :

# Interiors

Permettre à l'admin d'ajouter :

* salon ;
* cuisine ;
* chambre ;
* salle de bain ;
* terrasse ;
* entrée ;
* espaces communs.

Chaque espace possède :

```text
title
description
images[]
tour360Url
```

Créer une galerie premium.

---

# 19. VISITE 360°

Permettre l'intégration de visites virtuelles.

Supporter au minimum :

* URL externe ;
* iframe sécurisé ;
* panorama 360°.

Créer :

```text
VirtualTour
├── title
├── description
├── url
├── thumbnail
├── type
└── room
```

Types :

```text
EXTERNAL
PANORAMA
IFRAME
```

Créer un viewer 360° plein écran.

---

# 20. BUILD QUALITY

Créer une section :

# Interiors & Build Quality

L'administrateur peut ajouter des caractéristiques de construction.

Exemples :

```text
Ceramic-block walls
Underfloor heating
Heat-recovery ventilation
Triple-glazed windows
Thermal insulation
Acoustic insulation
Solar panels
Smart home system
```

Chaque technologie :

```text
Technology
├── title
├── description
├── icon
├── image
├── category
└── specifications
```

Catégories :

```text
STRUCTURE
HEATING
VENTILATION
WINDOWS
INSULATION
ENERGY
SMART_HOME
OTHER
```

Présenter les technologies sous forme de cartes premium.

---

# 21. DOCUMENTS

Permettre :

```text
PDF
DOCX
XLSX
DWG
ZIP
```

Chaque document :

```text
Document
├── name
├── description
├── fileUrl
├── type
├── version
├── visibility
└── uploadedBy
```

Visibilité :

```text
PUBLIC
PRIVATE
ADMIN_ONLY
DESIGNER_ONLY
```

---

# 22. COMMENTAIRES ET VALIDATION

L'administrateur doit pouvoir demander des modifications.

Workflow :

```text
Designer uploads version
        ↓
Admin reviews
        ↓
APPROVED
        ou
CHANGES_REQUESTED
        ↓
Designer modifies
        ↓
New version
```

Ajouter un système de commentaires lié à un design ou une version.

Exemple :

```text
Admin:
"Please modify the facade materials."

Designer:
"Updated in version 1.3."
```

---

# 23. PAGE PUBLIQUE DU PROJET

Créer une expérience immersive.

Structure :

```text
Hero
↓
Project Overview
↓
Location, mapped
↓
3D Experience
↓
Architecture / Designs
↓
Interiors
↓
360° Experience
↓
Build Quality
↓
Gallery
↓
Technical Information
↓
Documents
↓
Contact / CTA
```

---

# 24. HERO

Hero plein écran.

Afficher :

* grande image ou vidéo ;
* nom du projet ;
* localisation ;
* courte description ;
* CTA "Explore in 3D".

Animations :

* fade in ;
* reveal ;
* smooth transitions.

---

# 25. DESIGN SYSTEM

Créer un design system cohérent.

Style :

* premium ;
* minimal ;
* architectural ;
* élégant ;
* moderne.

Utiliser :

* typographie forte ;
* grands espaces ;
* grilles ;
* bordures fines ;
* cartes minimalistes ;
* animations subtiles.

Ne pas surcharger l'interface.

Éviter :

* gradients excessifs ;
* animations inutiles ;
* couleurs trop nombreuses ;
* effets flashy.

---

# 26. RESPONSIVE

Le site doit fonctionner parfaitement sur :

* mobile ;
* tablette ;
* laptop ;
* desktop ;
* grands écrans.

Le viewer 3D doit être utilisable sur mobile.

Adapter :

* navigation ;
* galerie ;
* cartes ;
* formulaires ;
* dashboard ;
* viewer 3D.

---

# 27. ANIMATIONS

Utiliser Framer Motion.

Créer des animations :

* page transitions ;
* reveal on scroll ;
* image reveal ;
* hover ;
* cards ;
* navigation ;
* modals.

Les animations doivent rester rapides et professionnelles.

Respecter :

```text
prefers-reduced-motion
```

---

# 28. BASE DE DONNÉES

Créer au minimum ces modèles :

```text
User
Project
Design
DesignVersion
Model3D
Annotation
Gallery
Interior
VirtualTour
Location
Amenity
Technology
Document
Comment
```

Créer les relations correctement.

Utiliser des indexes MongoDB pour :

* slug ;
* project status ;
* user email ;
* createdAt ;
* project reference.

---

# 29. API

Créer des endpoints REST propres.

Exemples :

```text
/api/auth

/api/projects
/api/projects/:id

/api/designs
/api/designs/:id
/api/designs/:id/versions

/api/models
/api/models/:id

/api/amenities
/api/technologies

/api/interiors
/api/tours

/api/documents

/api/comments

/api/users
```

Valider toutes les données côté serveur.

Ne jamais faire confiance uniquement à la validation frontend.

---

# 30. UPLOADS

Créer un système d'upload sécurisé.

Contrôler :

* extension ;
* MIME type ;
* taille maximale ;
* nom de fichier ;
* utilisateur autorisé.

Créer une abstraction :

```text
StorageService
├── upload()
├── delete()
├── getUrl()
└── replace()
```

Ne pas coupler toute l'application directement à Cloudinary/S3.

---

# 31. SÉCURITÉ

Implémenter :

* JWT ;
* bcrypt ;
* RBAC ;
* validation ;
* rate limiting ;
* CORS ;
* Helmet ;
* sanitation ;
* contrôle des uploads ;
* protection des routes admin ;
* variables sensibles dans `.env`.

Ne jamais mettre :

```text
JWT_SECRET
DATABASE_URL
API_KEYS
```

dans Git.

Créer :

```text
.env.example
```

---

# 32. SEO

Les pages publiques doivent être optimisées pour le référencement.

Ajouter :

* title ;
* meta description ;
* Open Graph ;
* Twitter Card ;
* canonical URL ;
* sitemap ;
* robots.txt.

Les projets doivent avoir des URLs propres :

```text
/projects/project-name
```

---

# 33. PERFORMANCE

Priorités :

1. chargement rapide ;
2. images optimisées ;
3. lazy loading ;
4. code splitting ;
5. lazy loading du viewer 3D ;
6. compression des modèles ;
7. cache ;
8. pagination.

Ne pas charger tous les modèles 3D au chargement initial de la page.

---

# 34. ACCESSIBILITÉ

Respecter :

* navigation clavier ;
* contraste ;
* labels ;
* alt text ;
* aria ;
* focus states ;
* reduced motion.

---

# 35. LOGGING ET ERREURS

Créer une gestion d'erreurs propre.

Frontend :

```text
Loading
Empty
Error
Success
```

Backend :

* central error handler ;
* logs ;
* HTTP status correct ;
* messages d'erreur propres.

Ne jamais exposer les stack traces en production.

---

# 36. SEED DATA

Créer des données de démonstration.

Créer au minimum :

```text
1 Admin
2 Designers
3 Projects
5 Designs
plusieurs versions
plusieurs amenities
plusieurs technologies
plusieurs images
```

Créer un script :

```text
npm run seed
```

---

# 37. TESTS

Créer des tests pour les fonctionnalités importantes :

* authentication ;
* authorization ;
* project CRUD ;
* design CRUD ;
* versioning ;
* uploads ;
* publication ;
* API validation.

Créer au minimum quelques tests frontend et backend.

---

# 38. README

Créer un README professionnel comprenant :

* description ;
* architecture ;
* installation ;
* environnement ;
* variables `.env` ;
* lancement frontend ;
* lancement backend ;
* MongoDB ;
* stockage ;
* carte ;
* 3D ;
* seed ;
* tests ;
* build production.

Exemple :

```text
npm install

npm run dev

npm run seed

npm run build
```

---

# 39. ENVIRONMENT VARIABLES

Créer `.env.example`.

Prévoir notamment :

```text
PORT=
MONGODB_URI=
JWT_SECRET=

STORAGE_PROVIDER=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

MAP_PROVIDER=
MAP_API_KEY=
```

---

# 40. PRIORITÉ DE DÉVELOPPEMENT

NE PAS développer toutes les fonctionnalités simultanément.

Procéder dans cet ordre :

## Phase 1

Initialisation du projet + architecture.

## Phase 2

Authentication + RBAC.

## Phase 3

Admin Dashboard.

## Phase 4

Project CRUD.

## Phase 5

Storage + uploads.

## Phase 6

Design management.

## Phase 7

3D Viewer GLB/GLTF.

## Phase 8

Design versioning.

## Phase 9

Location + interactive map.

## Phase 10

Amenities + distance calculation.

## Phase 11

Interiors + gallery.

## Phase 12

360° viewer.

## Phase 13

Build Quality + Technologies.

## Phase 14

Documents.

## Phase 15

Comments + approval workflow.

## Phase 16

Public project page.

## Phase 17

Animations + premium UI.

## Phase 18

Responsive + accessibility.

## Phase 19

SEO + performance.

## Phase 20

Tests + security + production preparation.

---

# 41. RÈGLES IMPORTANTES POUR L'AGENT IA

Tu es un ingénieur logiciel senior.

Avant de coder :

1. inspecte le repository existant ;
2. identifie la stack existante ;
3. ne supprime pas du code fonctionnel sans raison ;
4. propose une architecture avant les changements majeurs ;
5. travaille par petites étapes ;
6. teste chaque fonctionnalité ;
7. corrige les erreurs avant de continuer ;
8. ne crée pas de données fictives dans la production ;
9. ne hardcode pas les secrets ;
10. réutilise les composants ;
11. évite la duplication ;
12. écris du code TypeScript propre ;
13. garde les composants petits et réutilisables ;
14. documente les décisions techniques importantes.

Avant chaque phase, explique brièvement :

* ce qui va être développé ;
* les fichiers concernés ;
* les dépendances nécessaires ;
* comment tester.

Après chaque phase :

* lance les tests ;
* vérifie le build ;
* corrige les erreurs ;
* résume les changements.

NE PAS passer à la phase suivante si la phase actuelle ne fonctionne pas.

---

# 42. CRITÈRES D'ACCEPTATION

Le projet est considéré comme fonctionnel lorsque :

### Admin

L'admin peut :

✓ se connecter
✓ créer un projet
✓ modifier un projet
✓ ajouter une localisation
✓ ajouter des points d'intérêt
✓ uploader des images
✓ uploader un modèle GLB
✓ visualiser le modèle 3D
✓ créer plusieurs designs
✓ créer plusieurs versions
✓ ajouter des annotations 3D
✓ ajouter des plans
✓ ajouter une visite 360°
✓ ajouter les technologies de construction
✓ ajouter des documents
✓ assigner un designer
✓ demander des modifications
✓ approuver une version
✓ publier un projet

### Designer

Le designer peut :

✓ se connecter
✓ voir ses projets
✓ télécharger les documents
✓ uploader un design
✓ créer une version
✓ répondre aux commentaires
✓ soumettre le design pour validation

### Visiteur

Le visiteur peut :

✓ consulter les projets publiés
✓ explorer le projet
✓ consulter la carte
✓ voir les points d'intérêt
✓ explorer le modèle 3D
✓ consulter les designs
✓ consulter les intérieurs
✓ lancer la visite 360°
✓ consulter les technologies
✓ consulter les documents publics

---

# 43. PREMIÈRE ACTION À EFFECTUER

NE COMMENCE PAS immédiatement par créer toutes les fonctionnalités.

Commence par :

1. analyser le repository ;
2. identifier la stack existante ;
3. identifier ce qui existe déjà ;
4. proposer l'architecture cible ;
5. proposer l'arborescence des fichiers ;
6. identifier les dépendances manquantes ;
7. identifier les risques techniques, particulièrement concernant les modèles 3D, les fichiers volumineux et les visites 360° ;
8. créer un plan d'implémentation par phases.

Ensuite, commence uniquement par la Phase 1.

Attends que chaque phase soit fonctionnelle avant de passer à la suivante.

L'objectif final est d'obtenir une plateforme production-ready, moderne, performante, sécurisée et facilement maintenable.
