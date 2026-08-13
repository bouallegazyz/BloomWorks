import mongoose from 'mongoose';
import 'dotenv/config';
import {
  Amenity,
  Comment,
  Design,
  DesignVersion,
  Document,
  Gallery,
  Interior,
  Model3D,
  Project,
  Technology,
  User,
  VirtualTour,
} from '../src/models/index.js';
import { hashPassword } from '../src/services/auth.service.js';
import { redactUri } from '../src/utils/redact.js';

const mongoUri = process.env.MONGODB_URI ?? process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/bloomworks';
const SEED_IMAGE = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&q=80';
const SEED_IMAGE_2 = 'https://images.unsplash.com/photo-1460317442991-0ec209397118?w=1600&q=80';
const SEED_IMAGE_3 = 'https://images.unsplash.com/photo-1493397212122-2b85dda8106b?w=1600&q=80';
const SEED_IMAGE_4 = 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=1600&q=80';

async function seed() {
  await mongoose.connect(mongoUri);
  console.log(`[seed] base connectee : ${redactUri(mongoUri)}`);

  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Design.deleteMany({}),
    DesignVersion.deleteMany({}),
    Model3D.deleteMany({}),
    Gallery.deleteMany({}),
    Interior.deleteMany({}),
    VirtualTour.deleteMany({}),
    Technology.deleteMany({}),
    Amenity.deleteMany({}),
    Document.deleteMany({}),
    Comment.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin Bloomworks',
    email: 'admin@bloomworks.test',
    passwordHash: await hashPassword('admin1234'),
    role: 'admin',
    title: 'Directeur des projets',
    active: true,
  });

  const designer1 = await User.create({
    name: 'Lina Karim',
    email: 'lina@bloomworks.test',
    passwordHash: await hashPassword('design1234'),
    role: 'designer',
    title: 'Architecte d\'interieur',
  });

  const designer2 = await User.create({
    name: 'Yanis Bellouni',
    email: 'yanis@bloomworks.test',
    passwordHash: await hashPassword('design1234'),
    role: 'designer',
    title: 'Architecte 3D',
  });

  const project1 = await Project.create({
    title: 'Quartier des Cèdres',
    slug: 'quartier-des-cedres',
    reference: 'URB-2025-001',
    shortDescription: 'Un quartier résidentiel paysager pensé pour la vie à hauteur humaine, au cœur d\'une forêt urbaine.',
    description:
      'Le Quartier des Cèdres redéfinit le rapport entre l\'habitat et la nature. 14 hectares d\'espaces verts, des logements traversants orientés plein sud, et des circulations douces dédiées aux piétons et aux cyclistes.',
    client: 'Groupe Azur Immobilier',
    category: 'URBAIN',
    status: 'PUBLISHED',
    publishedAt: new Date(),
    location: { address: 'Route des Cèdres', city: 'Alger', country: 'DZ', lat: 36.737232, lng: 3.086472 },
    mainImage: { url: SEED_IMAGE, name: 'quartier-cedres-hero.jpg', mime: 'image/jpeg' },
    gallery: [
      { url: SEED_IMAGE, name: 'aerial.jpg' },
      { url: SEED_IMAGE_2, name: 'plaza.jpg' },
      { url: SEED_IMAGE_3, name: 'street.jpg' },
      { url: SEED_IMAGE_4, name: 'facade.jpg' },
    ],
    assignedDesigners: [designer1._id, designer2._id],
  });

  const project2 = await Project.create({
    title: 'Résidence Horizon Bleu',
    slug: 'residence-horizon-bleu',
    reference: 'URB-2025-014',
    shortDescription: 'Une résidence balnéaire haut de gamme avec vue mer intégrale et piscines à débordement.',
    description:
      'Face à la baie, la Résidence Horizon Bleu propose 42 appartements premium, des matériaux nobles et une performance énergétique de référence. Chaque logement bénéficie d\'une terrasse filante et d\'une vue à 180°.',
    client: 'Sofarim Développement',
    category: 'IMMOBILIER',
    status: 'PUBLISHED',
    publishedAt: new Date(),
    location: { address: 'Corniche ouest', city: 'Oran', country: 'DZ', lat: 35.705861, lng: -0.6508 },
    mainImage: { url: SEED_IMAGE_2, name: 'horizon-hero.jpg', mime: 'image/jpeg' },
    gallery: [
      { url: SEED_IMAGE_2, name: 'pool.jpg' },
      { url: SEED_IMAGE_4, name: 'bedroom.jpg' },
      { url: SEED_IMAGE, name: 'building.jpg' },
    ],
    assignedDesigners: [designer2._id],
  });

  // Aucun rattachement ulterieur ne vise ce projet : on ne conserve pas de
  // reference, seule la creation compte.
  await Project.create({
    title: 'Éco-District Tamaris',
    slug: 'eco-district-tamaris',
    reference: 'URB-2024-089',
    shortDescription: 'Un éco-quartier zéro carbone mêlant logements sociaux, bureaux et commerces de proximité.',
    description:
      'Le premier éco-district de la région. Géothermie, panneaux solaires, toitures végétalisées et mobilité douce : 100% des besoins énergétiques sont couverts par des sources renouvelables locales.',
    client: 'Ville de Constantine',
    category: 'URBAIN',
    status: 'IN_PROGRESS',
    location: { address: 'Zone de Bounouara', city: 'Constantine', country: 'DZ', lat: 36.365, lng: 6.6147 },
    mainImage: { url: SEED_IMAGE_3, name: 'tamaris-hero.jpg', mime: 'image/jpeg' },
    gallery: [
      { url: SEED_IMAGE_3, name: 'masterplan.jpg' },
      { url: SEED_IMAGE_2, name: 'courtyard.jpg' },
    ],
    assignedDesigners: [designer1._id],
  });

  const designA = await Design.create({
    project: project1._id,
    name: 'Masterplan',
    description: 'Plan masse du quartier avec mail végétal central.',
    type: 'MASTERPLAN',
    status: 'APPROVED',
    assignedTo: [designer1._id, designer2._id],
    createdBy: admin._id,
  });

  const designB = await Design.create({
    project: project1._id,
    name: 'Villa Type A',
    description: 'Villa individuelle de 180 m² sur trois niveaux.',
    type: 'VILLA',
    status: 'REVIEW',
    assignedTo: [designer2._id],
    createdBy: designer2._id,
  });

  const v1 = await DesignVersion.create({
    design: designA._id,
    versionNumber: 1,
    modelUrl: SEED_IMAGE,
    notes: 'Première itération du plan masse.',
    status: 'APPROVED',
    uploadedBy: designer1._id,
    approvedAt: new Date(),
  });

  const v2 = await DesignVersion.create({
    design: designB._id,
    versionNumber: 1,
    modelUrl: SEED_IMAGE_4,
    notes: 'Soumission initiale de la villa type A.',
    status: 'IN_REVIEW',
    uploadedBy: designer2._id,
  });

  await Design.updateOne({ _id: designA._id }, { currentVersion: v1.versionNumber });
  await Design.updateOne({ _id: designB._id }, { currentVersion: v2.versionNumber });

  await Model3D.create({
    project: project1._id,
    design: designA._id,
    name: 'Quartier des Cèdres — GLB',
    format: 'glb',
    file: { url: SEED_IMAGE, name: 'masterplan.glb', mime: 'model/gltf-binary' },
    version: 'v1',
  });

  await Gallery.create({
    project: project1._id,
    title: 'Exterieurs',
    category: 'EXTERIOR',
    images: [
      { url: SEED_IMAGE, caption: 'Vue aerienne du quartier' },
      { url: SEED_IMAGE_3, caption: 'Axe piéton central' },
    ],
    createdBy: admin._id,
  });

  await Interior.create({
    project: project2._id,
    title: 'Suite parentale',
    description: 'Suite de 32 m² avec dressing et salle de bain attenante.',
    images: [{ url: SEED_IMAGE_4, caption: 'Suite parentale' }],
    tour360Url: '',
    order: 1,
  });

  await VirtualTour.create({
    project: project2._id,
    title: 'Visite 360° — Appartement type',
    description: 'Parcourez l\'appartement type en visuel immersif.',
    url: 'https://www.example.com/tour/360/horizon',
    type: 'EXTERNAL',
    room: 'Appartement type',
  });

  await Technology.create({
    project: project2._id,
    title: 'Triple vitrage',
    description: 'Vitrages à isolation thermique renforcée, faible émissivité.',
    category: 'WINDOWS',
    icon: 'window',
    specifications: ['Uw = 0.8 W/m²K', 'Facteur solaire 45%'],
  });
  await Technology.create({
    project: project2._id,
    title: 'Plancher chauffant',
    description: 'Chauffage basse température intégré à chaque niveau.',
    category: 'HEATING',
    icon: 'heating',
    specifications: ['35 °C max', 'Zones individuelles'],
  });

  await Amenity.create([
    {
      project: project1._id,
      name: 'Forêt urbaine',
      category: 'FOREST',
      lat: 36.733232,
      lng: 3.092472,
      distanceMeters: 820,
      description: 'Parc boisé de 9 hectares attenant au quartier.',
      icon: 'trees',
    },
    {
      project: project1._id,
      name: 'École primaire',
      category: 'SCHOOL',
      lat: 36.7412,
      lng: 3.0844,
      distanceMeters: 450,
      icon: 'school',
    },
    {
      project: project1._id,
      name: 'Épicerie',
      category: 'GROCERY',
      lat: 36.7390,
      lng: 3.0901,
      distanceMeters: 600,
      icon: 'store',
    },
  ]);

  await Document.create({
    project: project1._id,
    name: 'Brochure commerciale',
    description: 'Présentation officielle du programme.',
    fileUrl: SEED_IMAGE_3,
    type: 'pdf',
    version: '1.0',
    visibility: 'PUBLIC',
    uploadedBy: admin._id,
  });
  await Document.create({
    project: project1._id,
    name: 'Plans techniques — CVC',
    description: 'Plans de ventilation mécanique contrôlée.',
    fileUrl: SEED_IMAGE,
    type: 'dwg',
    version: '2.1',
    visibility: 'DESIGNER_ONLY',
    uploadedBy: admin._id,
  });

  await Comment.create({
    project: project1._id,
    design: designB._id,
    version: v2._id,
    author: admin._id,
    body: 'Veuillez revoir les matériaux de façade de la Villa Type A.',
  });

  console.log('[seed] terminé');
  console.log('  admin    : admin@bloomworks.test / admin1234');
  console.log('  designer : lina@bloomworks.test / design1234');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] erreur :', err);
  process.exit(1);
});