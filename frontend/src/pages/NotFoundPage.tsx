import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/Feedback';

export default function NotFoundPage() {
  return (
    <div className="container">
      <EmptyState icon="search" title="Cette page n'existe pas" actions={<Link to="/" className="btn btn--primary">Retour à l'accueil</Link>}>
        Le lien est peut-être ancien, ou la page a été déplacée.
      </EmptyState>
    </div>
  );
}
