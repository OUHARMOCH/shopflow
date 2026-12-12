import { Link } from 'react-router-dom';
import type { Product } from '@/api/types';
import { useCart } from '@/features/cart/CartContext';
import { discountPercent } from '@/lib/format';
import { Icon } from './Icon';
import { Price } from './Price';
import { ProductVisual } from './ProductVisual';
import { StockLabel } from './StockLabel';

export function ProductCard({ product }: { product: Product }) {
  const { addProduct } = useCart();
  const outOfStock = product.stockStatus === 'OUT_OF_STOCK';
  const discount = discountPercent(product.price, product.oldPrice);
  const href = `/produits/${product.id}`;

  return (
    <article className="product-card">
      <Link to={href} className="product-card__media" tabIndex={-1} aria-hidden="true">
        <ProductVisual categorySlug={product.categorySlug} imageUrl={product.imageUrl} muted={outOfStock} />
        {discount !== null && <span className="product-card__badge">−{discount} %</span>}
      </Link>
      <div className="product-card__body">
        <span className="eyebrow">{product.categoryName}</span>
        <h3 className="product-card__title">
          <Link to={href}>{product.name}</Link>
        </h3>
        <span className="product-card__meta">
          <Icon name="star" size={14} className="rating-star" /> {product.rating.toFixed(1).replace('.', ',')}
          <span aria-hidden="true">·</span>
          <StockLabel product={product} />
        </span>
        <div className="product-card__footer">
          <Price price={product.price} oldPrice={product.oldPrice} />
          {outOfStock ? (
            <Link to={href} className="icon-btn icon-btn--muted" aria-label={`M'avertir du retour de ${product.name}`}>
              <Icon name="bell" />
            </Link>
          ) : (
            <button type="button" className="icon-btn icon-btn--primary" onClick={() => addProduct(product)} aria-label={`Ajouter ${product.name} au panier`}>
              <Icon name="plus" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
