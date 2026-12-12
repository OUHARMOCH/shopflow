import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/features/cart/CartContext';
import { formatMAD } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/pricing';
import { Icon } from './Icon';
import { ProductVisual } from './ProductVisual';
import { QuantityStepper } from './QuantityStepper';

/** Mini-panier latéral : s'ouvre à chaque ajout, sans quitter la page. */
export function CartDrawer() {
  const { lines, subtotal, itemCount, drawerOpen, closeDrawer, setQuantity, remove, lastAdded } = useCart();
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeDrawer();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [drawerOpen, closeDrawer]);

  const go = (to: string) => {
    closeDrawer();
    navigate(to);
  };

  return (
    <div className={`drawer${drawerOpen ? ' is-open' : ''}`} aria-hidden={!drawerOpen}>
      <div className="drawer__backdrop" onClick={closeDrawer} />
      <div className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabIndex={-1} ref={panelRef}>
        <header className="drawer__header">
          <h2 id="drawer-title">Mon panier <span>({itemCount})</span></h2>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Fermer le panier">
            <Icon name="close" />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer__empty">
            <span className="state__icon"><Icon name="cart" size={32} /></span>
            <p>Votre panier est vide.</p>
            <button type="button" className="btn btn--primary" onClick={() => go('/catalogue')}>Découvrir le catalogue</button>
          </div>
        ) : (
          <>
            <div className="free-shipping" aria-live="polite">
              {remaining > 0 ? (
                <span>Plus que <strong>{formatMAD(remaining)}</strong> pour la livraison offerte</span>
              ) : (
                <span><Icon name="check" size={16} /> Livraison offerte</span>
              )}
              <span className="free-shipping__bar"><span style={{ width: `${progress}%` }} /></span>
            </div>
            <ul className="drawer__lines">
              {lines.map((line) => (
                <li key={line.productId} className={line.productId === lastAdded ? 'is-new' : undefined}>
                  <ProductVisual categorySlug={line.categorySlug} imageUrl={line.imageUrl} size="sm" />
                  <div className="drawer__line-body">
                    <Link to={`/produits/${line.productId}`} onClick={closeDrawer}>{line.name}</Link>
                    <span className="muted">{formatMAD(line.price)}</span>
                    <QuantityStepper size="sm" value={line.quantity} max={line.maxQuantity} onChange={(q) => setQuantity(line.productId, q)} />
                  </div>
                  <button type="button" className="icon-btn icon-btn--danger" onClick={() => remove(line.productId)} aria-label={`Retirer ${line.name}`}>
                    <Icon name="trash" size={18} />
                  </button>
                </li>
              ))}
            </ul>
            <footer className="drawer__footer">
              <div className="row-between">
                <span>Sous-total</span>
                <strong className="display">{formatMAD(subtotal)}</strong>
              </div>
              <button type="button" className="btn btn--primary btn--block btn--lg" onClick={() => go('/commande')}>
                Commander <Icon name="arrowRight" size={18} />
              </button>
              <button type="button" className="btn btn--ghost btn--block" onClick={() => go('/panier')}>Voir le panier</button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
