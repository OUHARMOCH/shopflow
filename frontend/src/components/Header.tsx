import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/auth/AuthProvider';
import { useCart } from '@/features/cart/CartContext';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/pricing';
import { formatMAD } from '@/lib/format';
import { Icon } from './Icon';

export function Header() {
  const { itemCount, openDrawer } = useCart();
  const { status, user, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setQuery(params.get('q') ?? '');
  }, [params]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/catalogue?q=${encodeURIComponent(q)}` : '/catalogue');
  }

  return (
    <>
      <div className="announcement">
        Livraison offerte dès {formatMAD(FREE_SHIPPING_THRESHOLD)} · Paiement à la livraison partout au Maroc
      </div>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="site-header__inner">
          <Link to="/" className="logo" aria-label="ShopFlow, accueil">
            Shop<span>Flow</span>
          </Link>
          <nav className="main-nav" aria-label="Navigation principale">
            <NavLink to="/" end>Accueil</NavLink>
            <NavLink to="/catalogue">Catalogue</NavLink>
            <NavLink to="/catalogue?promo=true" className={() => ''}>Promotions</NavLink>
          </nav>
          <form className="search" role="search" onSubmit={submit}>
            <Icon name="search" size={18} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit, une marque…"
              aria-label="Rechercher un produit"
            />
          </form>
          <div className="header-actions">
            {status === 'authenticated' && user ? (
              <NavLink to="/compte" className="header-action" aria-label="Mon compte">
                <span className="avatar">{user.initials}</span>
                <span className="header-action__label">Mon compte</span>
              </NavLink>
            ) : (
              <button type="button" className="header-action" onClick={() => login('/compte')}>
                <Icon name="user" />
                <span className="header-action__label">Se connecter</span>
              </button>
            )}
            <button type="button" className="header-action header-action--cart" onClick={openDrawer} aria-label={`Panier, ${itemCount} article${itemCount > 1 ? 's' : ''}`}>
              <Icon name="cart" />
              <span className="header-action__label">Panier</span>
              <span key={itemCount} className={`cart-count${itemCount === 0 ? ' is-empty' : ''}`}>{itemCount}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
