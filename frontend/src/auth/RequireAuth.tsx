import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { PageLoader } from '@/components/Feedback';

/** Protège une route : redirige vers la connexion puis revient ici. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, login } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (status === 'anonymous') login(location.pathname + location.search);
  }, [status, login, location]);

  return status === 'authenticated' ? <>{children}</> : <PageLoader label="Vérification de votre session…" />;
}
