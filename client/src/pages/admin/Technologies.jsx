import { Cpu } from 'lucide-react';
import PlaceholderPage from '../../components/admin/PlaceholderPage.jsx';

export default function Technologies() {
  return (
    <PlaceholderPage
      icon={Cpu}
      title="Technologies"
      description="Matériaux et technologies de construction mis en avant sur la page publique."
      endpoint="/api/technologies"
      features={[
        'Décrire une technologie et la classer (structure, chauffage, énergie…)',
        'Ajouter une icône, une image et des spécifications techniques',
        'Ordonner les cartes affichées dans la section « Build Quality »',
      ]}
    />
  );
}
