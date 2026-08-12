import { FileText } from 'lucide-react';
import PlaceholderPage from '../../components/admin/PlaceholderPage.jsx';

export default function Documents() {
  return (
    <PlaceholderPage
      icon={FileText}
      title="Documents"
      description="PDF, plans, fichiers techniques et brochures, avec leur visibilité."
      endpoint="/api/documents"
      features={[
        'Téléverser PDF, DOCX, XLSX, DWG ou ZIP',
        'Choisir la visibilité : public, privé, admin ou designer',
        'Versionner un document et suivre qui l’a déposé',
        'Contrôler ce qui apparaît sur la page publique du projet',
      ]}
    />
  );
}
