import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const serverDir = path.join(root, 'server');

const src = path.join(serverDir, '.env.example');
const dst = path.join(serverDir, '.env');

if (fs.existsSync(dst)) {
  console.log(`[setup] server/.env existe deja, aucune modification.`);
} else {
  fs.copyFileSync(src, dst);
  console.log(`[setup] server/.env cree depuis .env.example`);
}

fs.mkdirSync(path.join(serverDir, 'uploads'), { recursive: true });
console.log(`[setup] dossier server/uploads pret`);

const clientEnv = path.join(root, 'client', '.env');
if (!fs.existsSync(clientEnv)) {
  fs.writeFileSync(clientEnv, '# URL de l\'API en production, vide = meme origine (proxy Vite en dev)\n# VITE_API_URL=https://api.votre-domaine.com\n');
  console.log(`[setup] client/.env cree`);
}