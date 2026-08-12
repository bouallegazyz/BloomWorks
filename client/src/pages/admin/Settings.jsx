import { useEffect, useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Field, Input } from '../../components/admin/ui.jsx';
import { StateBlock } from '../../components/Loader.jsx';
import { ROLE_LABELS } from '../../lib/roles.js';

const STORAGE_LABELS = {
  local: 'Local (développement)',
  s3: 'AWS S3 / compatible S3',
  cloudinary: 'Cloudinary',
};

const MAP_LABELS = {
  openstreetmap: 'OpenStreetMap',
  mapbox: 'Mapbox',
  google: 'Google Maps',
};

export default function Settings() {
  const { user } = useAuth();
  const [platform, setPlatform] = useState(null);

  useEffect(() => {
    api
      .get('/api/health')
      .then(setPlatform)
      .catch(() => setPlatform(null));
  }, []);

  return (
    <div>
      <header className="mb-8 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-accent">
          <SettingsIcon size={18} />
        </span>
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Réglages</h1>
          <p className="mt-1 text-sm text-muse">Votre compte et la configuration de la plateforme.</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-lg font-medium">Votre compte</h2>
          <p className="mt-1 text-sm text-muse">Lecture seule pour l’instant.</p>
          <div className="mt-5 grid gap-5">
            <Field label="Nom">
              <Input value={user?.name ?? ''} readOnly disabled />
            </Field>
            <Field label="Email">
              <Input value={user?.email ?? ''} readOnly disabled />
            </Field>
            <Field label="Rôle">
              <Input value={ROLE_LABELS[user?.role] ?? user?.role ?? ''} readOnly disabled />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-ink-soft p-6">
          <h2 className="font-display text-lg font-medium">Plateforme</h2>
          <p className="mt-1 text-sm text-muse">
            Défini côté serveur dans <code className="text-faded">server/.env</code>.
          </p>
          <div className="mt-5 grid gap-5">
            <Field label="Stockage des fichiers" hint="STORAGE_PROVIDER">
              <Input
                value={platform ? (STORAGE_LABELS[platform.storage] ?? platform.storage) : '…'}
                readOnly
                disabled
              />
            </Field>
            <Field label="Cartographie" hint="MAP_PROVIDER">
              <Input value={platform ? (MAP_LABELS[platform.map] ?? platform.map) : '…'} readOnly disabled />
            </Field>
          </div>
        </section>
      </div>

      <div className="mt-8">
        <StateBlock
          title="Configuration en préparation"
          hint="La modification du profil, du mot de passe et des préférences de la plateforme arrive dans une prochaine étape."
        />
      </div>
    </div>
  );
}
