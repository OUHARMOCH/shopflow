import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/auth/AuthProvider';
import { Icon, type IconName } from '@/components/Icon';
import { config } from '@/lib/config';

const perks: [IconName, string][] = [
  ['box', 'Suivez chaque commande étape par étape'],
  ['pin', 'Enregistrez vos adresses de livraison'],
  ['tag', 'Recevez des offres réservées aux membres'],
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * En production, la connexion est gérée par Keycloak (thème aux couleurs de ShopFlow).
 * En mode démo, cette page reproduit l'écran pour que le parcours reste complet.
 */
export default function LoginPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { status, login, completeDemoLogin } = useAuth();
  const returnTo = params.get('retour') ?? '/compte';
  const mode = params.get('mode') === 'inscription' ? 'register' : 'login';

  const [email, setEmail] = useState('ouharmochm@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!config.useMocks) login(returnTo);
  }, [login, returnTo]);

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!EMAIL.test(email)) return setError("Format d'e-mail invalide (ex. nom@domaine.com).");
    if (password.length < 8) return setError('Le mot de passe doit contenir au moins 8 caractères.');
    completeDemoLogin(email);
    navigate(returnTo, { replace: true });
  }

  const switchMode = (next: 'login' | 'register') => {
    setError(null);
    setParams((p) => {
      const n = new URLSearchParams(p);
      if (next === 'register') n.set('mode', 'inscription');
      else n.delete('mode');
      return n;
    });
  };

  return (
    <div className="container container--narrow">
      <div className="auth card">
        <section className="auth__aside">
          <span className="logo logo--light">Shop<span>Flow</span></span>
          <h1>{mode === 'login' ? 'Bon retour parmi nous.' : 'Créez votre compte en une minute.'}</h1>
          <ul>
            {perks.map(([icon, text]) => <li key={text}><Icon name={icon} size={22} />{text}</li>)}
          </ul>
          <p className="auth__secure"><Icon name="lock" size={16} /> Connexion sécurisée par Keycloak (OpenID Connect)</p>
        </section>

        <section className="auth__form">
          <div className="segmented" role="tablist" aria-label="Connexion ou inscription">
            <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => switchMode('login')}>Se connecter</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => switchMode('register')}>Créer un compte</button>
          </div>

          <form className="stack-md" onSubmit={submit} noValidate>
            {error && <div className="notice notice--danger" role="alert"><Icon name="alert" size={18} /> {error}</div>}
            <label className="field">
              <span className="field__label">Adresse e-mail</span>
              <input type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Mot de passe</span>
              <span className="input-with-action">
                <input type={showPassword ? 'text' : 'password'} value={password} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} onChange={(e) => setPassword(e.target.value)} placeholder="8 caractères minimum" />
                <button type="button" className="icon-btn" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-pressed={showPassword}>
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </span>
            </label>
            <button type="submit" className="btn btn--primary btn--lg btn--block">{mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
            <p className="fine-print center">Mode démo : n'importe quel mot de passe de 8 caractères fonctionne.</p>
          </form>
        </section>
      </div>
    </div>
  );
}
