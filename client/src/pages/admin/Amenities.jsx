import { Trees } from 'lucide-react';
import PlaceholderPage from '../../components/admin/PlaceholderPage.jsx';

export default function Amenities() {
  return (
    <PlaceholderPage
      icon={Trees}
      title="Commodités"
      description="Points d'intérêt autour du projet et distances calculées."
      endpoint="/api/amenities"
      features={[
        'Ajouter forêt, lac, école, commerce, clinique, pharmacie…',
        'Saisir les coordonnées ou laisser le géocodage les résoudre',
        'Distance au projet calculée automatiquement, jamais inventée',
        'Recalculer toutes les distances après un changement de localisation',
      ]}
    />
  );
}
