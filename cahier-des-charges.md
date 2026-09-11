# SPECIFICATIONS — URBAN PROJECT MANAGEMENT AND VISUALIZATION PLATFORM

## 1. PROJECT CONTEXT

I want to develop a modern, premium web platform for presenting, managing, and visualizing urban and real estate projects.

The platform must allow an administrator to create urban projects, add all the necessary information, import 3D models, plans, images, and 360° tours, and then publish an immersive public page where visitors can discover the project.

The user experience must be modern, minimalist, premium, and strongly focused on visualization.

The design should draw inspiration from high-end digital agency websites such as Vinode, with:

* large typography;
* generous whitespace;
* smooth animations;
* elegant transitions;
* micro-interactions;
* immersive sections;
* modern cards;
* prominently featured images and 3D models;
* simple navigation;
* responsive design.

DO NOT copy the design or code of an existing website. Draw inspiration only from its visual and UX principles.

---

# 2. OBJECTIVES

The platform must make it possible to:

1. manage urban projects;
2. manage designs and 3D models;
3. manage multiple versions of the same design;
4. showcase projects on a public page;
5. display an interactive map;
6. display the amenities around the project;
7. showcase interiors;
8. display 360° virtual tours;
9. present construction materials and technologies;
10. manage technical documents;
11. allow designers to work on projects;
12. allow administrators to approve designs or request changes;
13. provide an interactive 3D experience.

---

# 3. TECH STACK

Use this stack unless there is a serious technical reason to do otherwise.

## Frontend

* React
* Vite
* JavaScript
* Tailwind CSS
* React Router
* Three.js
* React Three Fiber
* @react-three/drei
* Framer Motion
* React Hook Form
* Zod
* CORS (Cross-Origin Resource Sharing)

## Backend

* Node.js
* Express
* TypeScript
* MongoDB
* Mongoose
* JWT
* bcrypt

## Storage

Use an external storage system for:

* 3D models;
* images;
* videos;
* PDF files;
* plans;
* documents.

Never store large binary files directly in MongoDB.

Provide a storage abstraction so that any of the following can be used:

* Cloudinary;
* AWS S3;
* or another S3-compatible storage service.

## Mapping

Design an architecture compatible with:

* Mapbox;
* OpenStreetMap;
* or Google Maps.

Create a MapProvider abstraction so the provider can be switched easily.

---

# 4. PROJECT ARCHITECTURE

Create a clean, scalable architecture.

Recommended structure:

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

Clearly separate frontend and backend.

Use TypeScript everywhere.

---

# 5. USER ROLES

Provide three main roles.

## ADMIN

The administrator can:

* create a project;
* edit a project;
* delete a project;
* publish/unpublish a project;
* manage users;
* add designers;
* assign projects;
* import 3D models;
* manage versions;
* add images;
* add documents;
* manage the location;
* manage points of interest;
* add construction technologies;
* manage 360° tours;
* approve designs;
* request changes.

## DESIGNER

The designer can:

* view the projects assigned to them;
* view project information;
* download the necessary files;
* upload designs;
* upload 3D models;
* create a new version;
* add comments;
* view the administrator's feedback.

They cannot delete or permanently publish a project.

## CLIENT / VISITOR

The visitor can:

* browse published projects;
* view general information;
* view the location;
* explore the 3D model;
* view images;
* view interiors;
* launch a 360° tour;
* view technical specifications;
* view public documents.

---

# 6. AUTHENTICATION

Create:

* Login
* Logout
* Persistent session
* JWT
* Password hashing with bcrypt
* Protected routes
* Role-based access control

Routes:

```text
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/refresh
```

Create middleware:

```text
authenticate
authorize(role)
```

---

# 7. ADMIN DASHBOARD

Create a premium dashboard.

Sidebar:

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

Main dashboard:

Display:

* total number of projects;
* projects in progress;
* completed projects;
* projects awaiting approval;
* designs to review;
* active designers;
* recent activity.

Add simple visual statistics.

---

# 8. PROJECT MANAGEMENT

Create a full CRUD.

A project has:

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

Statuses:

```text
DRAFT
IN_PROGRESS
REVIEW
APPROVED
PUBLISHED
ARCHIVED
```

Create:

```text
GET    /api/projects
GET    /api/projects/:id
POST   /api/projects
PUT    /api/projects/:id
DELETE /api/projects/:id
PATCH  /api/projects/:id/publish
```

Add:

* search;
* filters;
* sorting;
* pagination.

---

# 9. PROJECT CREATION PAGE

Create a modern multi-step form.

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

* 3D models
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

Display a complete summary before publishing.

---

# 10. 3D MODULE / DESIGNS

This is a core feature of the platform.

Primarily support:

```text
.glb
.gltf
```

Optionally plan for:

```text
.obj
.fbx
```

but do not attempt to render every format directly in the browser.

The primary web format must be GLB/glTF.

---

# 11. 3D VIEWER

Create a 3D viewer with:

* Three.js
* React Three Fiber
* Drei

Features:

* rotation;
* zoom;
* pan;
* fullscreen;
* camera reset;
* view switching;
* lighting;
* environment;
* loading indicator;
* error handling;
* responsive.

Create a reusable component:

```text
<ModelViewer
   modelUrl=""
   environment=""
   autoRotate={false}
/>
```

The viewer must be performant.

Use:

* lazy loading;
* compression;
* Draco when available;
* texture optimization;
* Suspense/loading states.

---

# 12. DESIGNS

A project can have multiple designs.

Example:

```text
Project
│
├── Masterplan
├── Building A
├── Building B
├── Villa Type A
└── Villa Type B
```

Each design:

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

Types:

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

Create a versioning system.

Example:

```text
Villa A

v1.0 — Approved
v1.1 — Approved
v1.2 — In Review
v1.3 — Draft
```

Each version:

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

Statuses:

```text
DRAFT
IN_REVIEW
CHANGES_REQUESTED
APPROVED
ARCHIVED
```

---

# 14. 3D ANNOTATIONS

Provide the ability to add annotations to the model.

Examples:

```text
Triple glazing
Underfloor heating
Main entrance
Parking
Garden
Balcony
Solar panels
```

An annotation must contain:

```text
Annotation
├── title
├── description
├── position
├── icon
└── metadata
```

Position:

```text
x
y
z
```

In the viewer:

* display a marker;
* click on it;
* open an information card.

---

# 15. 2D PLANS

Allow uploads of:

```text
PDF
PNG
JPG
SVG
```

Display the plans in a gallery/document viewer.

Information:

* title;
* floor level;
* description;
* area;
* file;
* version.

Example:

```text
Ground Floor
First Floor
Second Floor
Roof Plan
Site Plan
```

---

# 16. RENDERS

Create a premium gallery for renders.

Categories:

```text
Exterior
Interior
Aerial
Night
Landscape
Detail
```

Features:

* fullscreen;
* lightbox;
* navigation;
* lazy loading;
* captions.

---

# 17. INTERACTIVE LOCATION

Create a section:

# Location, mapped

Display an interactive map.

Display:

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

Each amenity has:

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

Automatically calculate the distance between the project and each point of interest.

Display:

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

Do not make up distances: they must be calculated from the coordinates or entered explicitly by the admin.

---

# 18. INTERIORS

Create:

# Interiors

Allow the admin to add:

* living room;
* kitchen;
* bedroom;
* bathroom;
* terrace;
* entrance;
* common areas.

Each space has:

```text
title
description
images[]
tour360Url
```

Create a premium gallery.

---

# 19. 360° TOUR

Allow virtual tours to be embedded.

Support at minimum:

* external URL;
* secure iframe;
* 360° panorama.

Create:

```text
VirtualTour
├── title
├── description
├── url
├── thumbnail
├── type
└── room
```

Types:

```text
EXTERNAL
PANORAMA
IFRAME
```

Create a fullscreen 360° viewer.

---

# 20. BUILD QUALITY

Create a section:

# Interiors & Build Quality

The administrator can add construction features.

Examples:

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

Each technology:

```text
Technology
├── title
├── description
├── icon
├── image
├── category
└── specifications
```

Categories:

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

Present the technologies as premium cards.

---

# 21. DOCUMENTS

Allow:

```text
PDF
DOCX
XLSX
DWG
ZIP
```

Each document:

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

Visibility:

```text
PUBLIC
PRIVATE
ADMIN_ONLY
DESIGNER_ONLY
```

---

# 22. COMMENTS AND APPROVAL

The administrator must be able to request changes.

Workflow:

```text
Designer uploads version
        ↓
Admin reviews
        ↓
APPROVED
        or
CHANGES_REQUESTED
        ↓
Designer modifies
        ↓
New version
```

Add a comment system linked to a design or a version.

Example:

```text
Admin:
"Please modify the facade materials."

Designer:
"Updated in version 1.3."
```

---

# 23. PUBLIC PROJECT PAGE

Create an immersive experience.

Structure:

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

Full-screen hero.

Display:

* large image or video;
* project name;
* location;
* short description;
* "Explore in 3D" CTA.

Animations:

* fade in;
* reveal;
* smooth transitions.

---

# 25. DESIGN SYSTEM

Create a consistent design system.

Style:

* premium;
* minimal;
* architectural;
* elegant;
* modern.

Use:

* bold typography;
* generous spacing;
* grids;
* thin borders;
* minimalist cards;
* subtle animations.

Do not overload the interface.

Avoid:

* excessive gradients;
* unnecessary animations;
* too many colors;
* flashy effects.

---

# 26. RESPONSIVE DESIGN

The site must work flawlessly on:

* mobile;
* tablet;
* laptop;
* desktop;
* large screens.

The 3D viewer must be usable on mobile.

Adapt:

* navigation;
* gallery;
* cards;
* forms;
* dashboard;
* 3D viewer.

---

# 27. ANIMATIONS

Use Framer Motion.

Create animations for:

* page transitions;
* reveal on scroll;
* image reveal;
* hover;
* cards;
* navigation;
* modals.

Animations must remain fast and professional.

Respect:

```text
prefers-reduced-motion
```

---

# 28. DATABASE

Create at least these models:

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

Set up the relationships correctly.

Use MongoDB indexes for:

* slug;
* project status;
* user email;
* createdAt;
* project reference.

---

# 29. API

Create clean REST endpoints.

Examples:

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

Validate all data on the server side.

Never rely solely on frontend validation.

---

# 30. UPLOADS

Create a secure upload system.

Check:

* extension;
* MIME type;
* maximum size;
* file name;
* authorized user.

Create an abstraction:

```text
StorageService
├── upload()
├── delete()
├── getUrl()
└── replace()
```

Do not couple the entire application directly to Cloudinary/S3.

---

# 31. SECURITY

Implement:

* JWT;
* bcrypt;
* RBAC;
* validation;
* rate limiting;
* CORS;
* Helmet;
* sanitization;
* upload controls;
* protection of admin routes;
* sensitive variables in `.env`.

Never commit:

```text
JWT_SECRET
DATABASE_URL
API_KEYS
```

to Git.

Create:

```text
.env.example
```

---

# 32. SEO

Public pages must be optimized for search engines.

Add:

* title;
* meta description;
* Open Graph;
* Twitter Card;
* canonical URL;
* sitemap;
* robots.txt.

Projects must have clean URLs:

```text
/projects/project-name
```

---

# 33. PERFORMANCE

Priorities:

1. fast loading;
2. optimized images;
3. lazy loading;
4. code splitting;
5. lazy loading of the 3D viewer;
6. model compression;
7. caching;
8. pagination.

Do not load all 3D models on initial page load.

---

# 34. ACCESSIBILITY

Comply with:

* keyboard navigation;
* contrast;
* labels;
* alt text;
* ARIA;
* focus states;
* reduced motion.

---

# 35. LOGGING AND ERRORS

Implement clean error handling.

Frontend:

```text
Loading
Empty
Error
Success
```

Backend:

* central error handler;
* logs;
* correct HTTP status codes;
* clean error messages.

Never expose stack traces in production.

---

# 36. SEED DATA

Create demo data.

Create at least:

```text
1 Admin
2 Designers
3 Projects
5 Designs
multiple versions
multiple amenities
multiple technologies
multiple images
```

Create a script:

```text
npm run seed
```

---

# 37. TESTS

Write tests for the key features:

* authentication;
* authorization;
* project CRUD;
* design CRUD;
* versioning;
* uploads;
* publishing;
* API validation.

Write at least a few frontend and backend tests.

---

# 38. README

Create a professional README including:

* description;
* architecture;
* installation;
* environment;
* `.env` variables;
* running the frontend;
* running the backend;
* MongoDB;
* storage;
* maps;
* 3D;
* seed;
* tests;
* production build.

Example:

```text
npm install

npm run dev

npm run seed

npm run build
```

---

# 39. ENVIRONMENT VARIABLES

Create `.env.example`.

Include in particular:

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

# 40. DEVELOPMENT PRIORITIES

DO NOT develop all features at the same time.

Proceed in this order:

## Phase 1

Project initialization + architecture.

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

# 41. IMPORTANT RULES FOR THE AI AGENT

You are a senior software engineer.

Before coding:

1. inspect the existing repository;
2. identify the existing stack;
3. do not delete working code without a good reason;
4. propose an architecture before making major changes;
5. work in small steps;
6. test each feature;
7. fix errors before moving on;
8. do not create fake data in production;
9. do not hardcode secrets;
10. reuse components;
11. avoid duplication;
12. write clean TypeScript code;
13. keep components small and reusable;
14. document important technical decisions.

Before each phase, briefly explain:

* what will be developed;
* the files involved;
* the required dependencies;
* how to test it.

After each phase:

* run the tests;
* check the build;
* fix errors;
* summarize the changes.

DO NOT move on to the next phase if the current phase does not work.

---

# 42. ACCEPTANCE CRITERIA

The project is considered functional when:

### Admin

The admin can:

✓ log in
✓ create a project
✓ edit a project
✓ add a location
✓ add points of interest
✓ upload images
✓ upload a GLB model
✓ view the 3D model
✓ create multiple designs
✓ create multiple versions
✓ add 3D annotations
✓ add plans
✓ add a 360° tour
✓ add construction technologies
✓ add documents
✓ assign a designer
✓ request changes
✓ approve a version
✓ publish a project

### Designer

The designer can:

✓ log in
✓ view their projects
✓ download documents
✓ upload a design
✓ create a version
✓ reply to comments
✓ submit the design for approval

### Visitor

The visitor can:

✓ browse published projects
✓ explore the project
✓ view the map
✓ see points of interest
✓ explore the 3D model
✓ view the designs
✓ view the interiors
✓ launch the 360° tour
✓ view the technologies
✓ view public documents

---

# 43. FIRST ACTION TO TAKE

DO NOT immediately start building all the features.

Start by:

1. analyzing the repository;
2. identifying the existing stack;
3. identifying what already exists;
4. proposing the target architecture;
5. proposing the file tree;
6. identifying missing dependencies;
7. identifying technical risks, particularly regarding 3D models, large files, and 360° tours;
8. creating a phased implementation plan.

Then, start with Phase 1 only.

Wait until each phase is working before moving on to the next one.

The end goal is a production-ready, modern, high-performance, secure, and easily maintainable platform.
