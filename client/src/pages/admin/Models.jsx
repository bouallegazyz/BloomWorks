import { Boxes } from 'lucide-react';
import PlaceholderPage from '../../components/admin/PlaceholderPage.jsx';

export default function Models() {
  return (
    <PlaceholderPage
      icon={Boxes}
      title="Modèles 3D"
      description="Modèles GLB / GLTF rattachés aux projets et à leurs designs."
      endpoint="/api/models"
      features={[
        'Téléverser un modèle GLB ou GLTF et le rattacher à un design',
        'Prévisualiser le modèle dans le viewer 3D',
        'Poser des annotations positionnées sur le modèle',
        'Remplacer ou supprimer un fichier sans perdre son historique',
      ]}
    />
  );
}
