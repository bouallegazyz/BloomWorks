import { MapPin } from 'lucide-react';
import PlaceholderPage from '../../components/admin/PlaceholderPage.jsx';

export default function Locations() {
  return (
    <PlaceholderPage
      icon={MapPin}
      title="Localisations"
      description="Adresses et coordonnées des projets, et fournisseur de cartographie."
      endpoint="/api/projects/:id"
      features={[
        'Positionner un projet sur une carte interactive',
        'Saisir ou géocoder adresse, ville, pays et coordonnées',
        'Régler le niveau de zoom affiché sur la page publique',
        'Recalculer les distances vers les commodités du projet',
      ]}
    />
  );
}
