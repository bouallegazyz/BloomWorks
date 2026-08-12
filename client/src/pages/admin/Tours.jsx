import { Rotate3d } from 'lucide-react';
import PlaceholderPage from '../../components/admin/PlaceholderPage.jsx';

export default function Tours() {
  return (
    <PlaceholderPage
      icon={Rotate3d}
      title="Visites 360°"
      description="Panoramas, intégrations iframe et liens externes de visite virtuelle."
      endpoint="/api/tours"
      features={[
        'Ajouter une visite par URL externe, iframe ou panorama téléversé',
        'Associer une visite à une pièce ou à un espace du projet',
        'Définir une vignette de présentation',
        'Prévisualiser la visite avant publication',
      ]}
    />
  );
}
