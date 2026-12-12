import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '@/api';
import { ErrorState, PageLoader } from '@/components/Feedback';
import { Icon } from '@/components/Icon';
import { Price } from '@/components/Price';
import { ProductCard } from '@/components/ProductCard';
import { ProductVisual } from '@/components/ProductVisual';
import { QuantityStepper } from '@/components/QuantityStepper';
import { useCart } from '@/features/cart/CartContext';
import { MAX_QUANTITY_PER_ITEM } from '@/lib/pricing';

function deliveryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + (date.getDay() >= 5 ? 4 : 2));
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

export default function ProductPage() {
  const { id = '' } = useParams();
  const { addProduct, lines } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [notified, setNotified] = useState(false);

  const product = useQuery({ queryKey: ['product', id], queryFn: () => api.getProduct(id) });
  const related = useQuery({
    queryKey: ['products', { category: product.data?.categorySlug, size: 5 }],
    queryFn: () => api.listProducts({ category: product.data!.categorySlug, size: 5 }),
    enabled: !!product.data,
  });

  if (product.isPending) return <PageLoader label="Chargement du produit…" />;
  if (product.isError) {
    return (
      <div className="container">
        <ErrorState error={product.error} onRetry={() => product.refetch()} />
      </div>
    );
  }

  const p = product.data;
  const inCart = lines.find((l) => l.productId === p.id)?.quantity ?? 0;
  const max = Math.max(0, Math.min(p.availableStock, MAX_QUANTITY_PER_ITEM) - inCart);
  const outOfStock = p.stockStatus === 'OUT_OF_STOCK';
  const others = (related.data?.content ?? []).filter((r) => r.id !== p.id).slice(0, 4);

  return (
    <div className="container stack-xl">
      <div>
        <nav className="breadcrumb" aria-label="Fil d'Ariane">
          <Link to="/">Accueil</Link> / <Link to={`/catalogue?category=${p.categorySlug}`}>{p.categoryName}</Link> / <span aria-current="page">{p.name}</span>
        </nav>
        <div className="product-detail">
          <div className="product-detail__media">
            <ProductVisual categorySlug={p.categorySlug} imageUrl={p.imageUrl} alt={p.name} size="lg" muted={outOfStock} />
          </div>

          <div className="product-detail__info">
            <span className="eyebrow">{p.categoryName} · Réf. {p.sku}</span>
            <h1>{p.name}</h1>
            <span className="rating">
              <Icon name="star" size={16} className="rating-star" /> {p.rating.toFixed(1).replace('.', ',')} <span className="muted">· {p.reviewCount} avis</span>
            </span>
            <Price price={p.price} oldPrice={p.oldPrice} size="lg" />
            <p className="lead">{p.description}</p>

            {outOfStock ? (
              <div className="notice notice--danger"><Icon name="alert" size={18} /> Rupture de stock · réapprovisionnement en cours</div>
            ) : p.stockStatus === 'LOW_STOCK' ? (
              <div className="notice notice--warning"><Icon name="alert" size={18} /> Plus que {p.availableStock} en stock · livré {deliveryDate()}</div>
            ) : (
              <div className="notice notice--success"><Icon name="check" size={18} /> En stock · livré {deliveryDate()}</div>
            )}

            {outOfStock ? (
              <form className="notify" onSubmit={(e) => { e.preventDefault(); setNotified(true); }}>
                <label htmlFor="notify-email">M'avertir du retour en stock</label>
                {notified ? (
                  <p className="notice notice--success" role="status"><Icon name="check" size={18} /> C'est noté, vous recevrez un e-mail.</p>
                ) : (
                  <div className="row">
                    <input id="notify-email" type="email" required placeholder="votre@email.com" autoComplete="email" />
                    <button type="submit" className="btn btn--secondary"><Icon name="bell" size={18} /> M'avertir</button>
                  </div>
                )}
              </form>
            ) : (
              <div className="buy-row">
                <QuantityStepper value={Math.min(quantity, Math.max(max, 1))} max={Math.max(max, 1)} onChange={setQuantity} />
                <button
                  type="button"
                  className="btn btn--primary btn--lg buy-row__cta"
                  disabled={max === 0}
                  onClick={() => {
                    addProduct(p, quantity);
                    setQuantity(1);
                  }}
                >
                  <Icon name="cart" size={20} /> {max === 0 ? 'Quantité maximale atteinte' : 'Ajouter au panier'}
                </button>
              </div>
            )}

            <dl className="specs">
              {Object.entries(p.specs).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="h-related" className="stack-md">
          <h2 id="h-related" className="section-title">Vous aimerez aussi</h2>
          <div className="product-grid">
            {others.map((o) => <ProductCard key={o.id} product={o} />)}
          </div>
        </section>
      )}
    </div>
  );
}
