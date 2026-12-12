import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/Feedback';
import { Icon } from '@/components/Icon';
import { ProductVisual } from '@/components/ProductVisual';
import { QuantityStepper } from '@/components/QuantityStepper';
import { useCart } from '@/features/cart/CartContext';
import { formatMAD, pluralize } from '@/lib/format';
import { shippingCost } from '@/lib/pricing';

export default function CartPage() {
  const { lines, itemCount, subtotal, setQuantity, remove } = useCart();
  const navigate = useNavigate();

  if (lines.length === 0) {
    return (
      <div className="container">
        <h1 className="page-title">Mon panier</h1>
        <EmptyState icon="cart" title="Votre panier est vide" actions={<Link to="/catalogue" className="btn btn--primary">Découvrir le catalogue <Icon name="arrowRight" size={18} /></Link>}>
          Parcourez le catalogue et ajoutez vos coups de cœur : ils vous attendront ici.
        </EmptyState>
      </div>
    );
  }

  const shipping = shippingCost(subtotal, 'STANDARD');

  return (
    <div className="container">
      <h1 className="page-title">Mon panier <span className="muted">({pluralize(itemCount, 'article')})</span></h1>
      <div className="two-col">
        <section className="stack-md">
          <div className="card table-wrap">
            <table className="cart-table">
              <thead>
                <tr>
                  <th scope="col">Article</th>
                  <th scope="col" className="num">Prix</th>
                  <th scope="col" className="center">Quantité</th>
                  <th scope="col" className="num">Total</th>
                  <th scope="col"><span className="sr-only">Supprimer</span></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => (
                  <tr key={line.productId}>
                    <th scope="row">
                      <div className="cart-item">
                        <ProductVisual categorySlug={line.categorySlug} imageUrl={line.imageUrl} size="sm" />
                        <Link to={`/produits/${line.productId}`}>{line.name}</Link>
                      </div>
                    </th>
                    <td className="num">{formatMAD(line.price)}</td>
                    <td className="center">
                      <QuantityStepper size="sm" value={line.quantity} max={line.maxQuantity} onChange={(q) => setQuantity(line.productId, q)} label={`Quantité de ${line.name}`} />
                    </td>
                    <td className="num strong">{formatMAD(line.price * line.quantity)}</td>
                    <td className="center">
                      <button type="button" className="icon-btn icon-btn--danger" onClick={() => remove(line.productId)} aria-label={`Retirer ${line.name} du panier`}>
                        <Icon name="trash" size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link to="/catalogue" className="link-back"><Icon name="arrowLeft" size={16} /> Continuer mes achats</Link>
        </section>

        <aside className="card summary" aria-label="Récapitulatif">
          <h2>Récapitulatif</h2>
          <div className="row-between"><span className="muted">Sous-total</span><span>{formatMAD(subtotal)}</span></div>
          <div className="row-between"><span className="muted">Livraison standard</span>{shipping === 0 ? <span className="text-success">Offerte</span> : <span>{formatMAD(shipping)}</span>}</div>
          <div className="row-between summary__total"><span>Total TTC</span><strong className="display">{formatMAD(subtotal + shipping)}</strong></div>
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => navigate('/commande')}>
            Passer la commande <Icon name="arrowRight" size={18} />
          </button>
          <p className="fine-print"><Icon name="lock" size={16} /> Paiement sécurisé. Le stock est réservé dès la validation de la commande.</p>
        </aside>
      </div>
    </div>
  );
}
