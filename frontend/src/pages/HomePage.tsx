import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/api';
import { ErrorState, ProductGridSkeleton } from '@/components/Feedback';
import { Icon, type IconName } from '@/components/Icon';
import { ProductCard } from '@/components/ProductCard';
import { ProductVisual, categoryIcon } from '@/components/ProductVisual';
import { Price } from '@/components/Price';
import { pluralize } from '@/lib/format';

const promises: [IconName, string, string][] = [
  ['truck', 'Livraison en 48 h', 'Partout au Maroc, offerte dès 500 MAD'],
  ['shield', 'Paiement sécurisé', 'Carte bancaire ou à la livraison'],
  ['return', 'Retours sous 14 jours', 'Remboursement rapide et sans frais'],
  ['chat', 'Support local', 'Du lundi au samedi, de 9 h à 19 h'],
];

export default function HomePage() {
  const categories = useQuery({ queryKey: ['categories'], queryFn: api.listCategories });
  const featured = useQuery({ queryKey: ['products', { featured: true }], queryFn: () => api.listProducts({ featured: true, size: 4 }) });
  const hero = featured.data?.content.find((p) => p.oldPrice) ?? featured.data?.content[0];

  return (
    <div className="container stack-xl">
      <section className="hero">
        <div className="hero__main">
          <span className="pill pill--dark">Nouvelle collection audio</span>
          <h1>La tech qui vous suit, livrée en 48 h.</h1>
          <p>Casques, ordinateurs, montres connectées : des produits testés, au meilleur prix, avec paiement à la livraison.</p>
          <div className="hero__actions">
            <Link to="/catalogue" className="btn btn--light btn--lg">Découvrir le catalogue <Icon name="arrowRight" size={18} /></Link>
            <Link to="/catalogue?promo=true" className="btn btn--outline-light btn--lg">Voir les promotions</Link>
          </div>
        </div>
        {hero ? (
          <Link to={`/produits/${hero.id}`} className="hero__product">
            <ProductVisual categorySlug={hero.categorySlug} imageUrl={hero.imageUrl} size="lg" />
            <span className="hero__product-info">
              <span>
                <strong>{hero.name}</strong>
                <span className="muted">{Object.values(hero.specs).slice(0, 2).join(' · ')}</span>
              </span>
              <Price price={hero.price} oldPrice={hero.oldPrice} size="lg" />
            </span>
          </Link>
        ) : (
          <div className="hero__product skeleton" aria-hidden="true" />
        )}
      </section>

      <section aria-labelledby="h-categories" className="stack-md">
        <div className="section-head">
          <h2 id="h-categories">Catégories</h2>
          <Link to="/catalogue">Tout voir</Link>
        </div>
        <div className="category-grid">
          {(categories.data ?? []).map((c) => (
            <Link key={c.id} to={`/catalogue?category=${c.slug}`} className="category-card">
              <span className={`category-card__icon tone-${c.slug}`}><Icon name={categoryIcon(c.slug)} size={30} strokeWidth={1.5} /></span>
              <span>
                <strong>{c.name}</strong>
                <span className="muted">{pluralize(c.productCount, 'produit')}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="h-featured" className="stack-md">
        <div className="section-head">
          <h2 id="h-featured">Produits vedettes</h2>
          <Link to="/catalogue">Voir le catalogue</Link>
        </div>
        {featured.isPending ? (
          <ProductGridSkeleton count={4} />
        ) : featured.isError ? (
          <ErrorState error={featured.error} onRetry={() => featured.refetch()} />
        ) : (
          <div className="product-grid">
            {featured.data.content.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      <section className="promo-banner">
        <div>
          <span className="promo-banner__eyebrow"><Icon name="tag" size={18} /> Offre limitée · jusqu'au 31 décembre</span>
          <h2>−15 % sur tout l'audio avec le code <span className="coupon">AUDIO15</span></h2>
        </div>
        <Link to="/catalogue?category=audio" className="btn btn--dark btn--lg">J'en profite <Icon name="arrowRight" size={18} /></Link>
      </section>

      <section className="promises" aria-label="Nos engagements">
        {promises.map(([icon, title, text]) => (
          <div key={title} className="promise">
            <span className="promise__icon"><Icon name={icon} size={22} /></span>
            <span><strong>{title}</strong><span className="muted">{text}</span></span>
          </div>
        ))}
      </section>
    </div>
  );
}
