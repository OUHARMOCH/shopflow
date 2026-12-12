import Keycloak from 'keycloak-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { config } from '@/lib/config';
import { setTokenProvider } from '@/lib/http';

export interface AuthUser {
  name: string;
  email: string;
  initials: string;
  roles: string[];
}

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  /** Envoie vers la connexion puis revient sur `returnTo`. */
  login(returnTo?: string): void;
  register(returnTo?: string): void;
  logout(): void;
  /** Mode démo uniquement : valide la connexion depuis la page /connexion. */
  completeDemoLogin(email: string): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_KEY = 'shopflow.demo.session';

function initialsOf(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');
}

const keycloak = config.useMocks
  ? null
  : new Keycloak({ url: config.keycloak.url, realm: config.keycloak.realm, clientId: config.keycloak.clientId });

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (!keycloak) {
      const email = localStorage.getItem(DEMO_KEY);
      if (email) setUser({ name: 'Mustapha Ouharmoch', email, initials: 'MO', roles: ['CUSTOMER'] });
      setStatus(email ? 'authenticated' : 'anonymous');
      return;
    }

    keycloak
      .init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
      })
      .then((authenticated) => {
        if (authenticated && keycloak.tokenParsed) {
          const t = keycloak.tokenParsed as Record<string, unknown>;
          const name = String(t.name ?? t.preferred_username ?? '');
          setUser({
            name,
            email: String(t.email ?? ''),
            initials: initialsOf(name),
            roles: ((t.realm_access as { roles?: string[] } | undefined)?.roles ?? []),
          });
        }
        setStatus(authenticated ? 'authenticated' : 'anonymous');
      })
      .catch(() => setStatus('anonymous'));

    setTokenProvider(async () => {
      if (!keycloak.authenticated) return undefined;
      try {
        await keycloak.updateToken(30);
      } catch {
        keycloak.login();
      }
      return keycloak.token;
    });
  }, []);

  const login = useCallback(
    (returnTo = window.location.pathname) => {
      if (keycloak) keycloak.login({ redirectUri: window.location.origin + returnTo });
      else navigate(`/connexion?retour=${encodeURIComponent(returnTo)}`);
    },
    [navigate],
  );

  const register = useCallback(
    (returnTo = '/') => {
      if (keycloak) keycloak.register({ redirectUri: window.location.origin + returnTo });
      else navigate(`/connexion?mode=inscription&retour=${encodeURIComponent(returnTo)}`);
    },
    [navigate],
  );

  const logout = useCallback(() => {
    if (keycloak) {
      keycloak.logout({ redirectUri: window.location.origin });
      return;
    }
    localStorage.removeItem(DEMO_KEY);
    setUser(null);
    setStatus('anonymous');
    navigate('/');
  }, [navigate]);

  const completeDemoLogin = useCallback((email: string) => {
    localStorage.setItem(DEMO_KEY, email);
    setUser({ name: 'Mustapha Ouharmoch', email, initials: 'MO', roles: ['CUSTOMER'] });
    setStatus('authenticated');
  }, []);

  const value = useMemo(
    () => ({ status, user, login, register, logout, completeDemoLogin }),
    [status, user, login, register, logout, completeDemoLogin],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}
