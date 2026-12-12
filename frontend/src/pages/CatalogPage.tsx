import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, type ProductQuery, type ProductSort } from '@/api';
import { EmptyState, ErrorState, ProductGridSkeleton } from '@/components/Feedback';
import { Icon } from '@/components/Icon';
import { Pagination } from '@/components/Pagination';
import { ProductCard } from '@/components/ProductCard';
import { pluralize } from '@/lib/format';

const PAGE_SIZE = 9;
const sorts: [ProductSort, string][] = [
  ['relevance', 'Pertinence'],
  ['price,asc', 'Prix croissant'],
  ['price,desc', 'Prix décroissant'],
  ['rating,desc', 'Meilleures notes'],
  ['createdAt,desc', 'Nouveautés'],
];

const num = (v: string | null) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);

/** Les filtres vivent dans l'URL : une recherche se partage et survit au rafraîchissement. */
function useCatalogQuery() {
  const [params, setParams] = useSearchParams();
  const query: ProductQuery = {
    q: params.get('q') ?? undefined,
    category: params.get('category') ?? undefined,
    minPrice: num(params.get('minPrice')),
    maxPrice: num(params.get('maxPrice')),
    inStock: params.get('inStock') === 'true',
    promo: params.get('promo') === 'true',
    sort: (params.get('sort') as ProductSort | null) ?? 'relevance',
    page: Math.max(0, (num(params.get('page')) ?? 1) - 1),
    size: PAGE_SIZE,
  };

  function update(changes: Record<string, string | number | boolean | undefined>, resetPage = true) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === undefined || value === '' || value === false) next.delete(key);
      else next.set(key, String(value));
    }
    if (resetPage && !('page' in changes)) next.delete('page');
    setParams(next);
  }

  return { query, update, reset: () => setParams(params.get('q') ? { q: params.get('q')! } : {}) };
}

export default function CatalogPage() {
  const { query, update, reset } = useCatalogQuery();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceDraft, setPriceDraft] = useState({ min: query.minPrice?.toString() ?? '', max: query.maxPrice?.toString() ?? '' });

  useEffect(() => {
    setPriceDraft({ min: query.minPrice?.toString() ?? '', max: query.maxPrice?.toString() ?? '' });
  }, [query.minPrice, query.maxPrice]);

  const categories = useQuery({ queryKey: ['categories'], queryFn: api.listCategories });
  const products = useQuery({
    queryKey: ['products', query],
    queryFn: () => api.listProducts(query),
    placeholderData: keepPreviousData,
  });

  const activeCategory = categories.data?.find((c) => c.slug === query.category);
  const chips = [
    query.q && { label: `« ${query.q} »`, clear: () => update({ q: undefined }) },
    activeCategory && { label: activeCategory.name, clear: () => update({ category: undefined }) },
    (query.minPrice !== undefined || query.maxPrice !== undefined) && {
      label: `${query.minPrice ?? 0} – ${query.maxPrice ?? '∞'} MAD`,
      clear: () => update({ minPrice: undefined, maxPrice: undefined }),
    },
    query.inStock && { label: 'En stock', clear: () => update({ inStock: undefined }) },
    query.promo && { label: 'En promotion', clear: () => update({ promo: undefined }) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const title = query.promo ? 'Promotions' : activeCategory?.name ?? 'Catalogue';

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link to="/">Accueil</Link> / <span aria-current="page">{title}</span>
      </nav>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="muted">
            {products.data ? pluralize(products.data.totalElements, 'produit') : 'Chargement…'}
            {query.q && <> pour « {query.q} »</>}
          </p>
        </div>
        <div className="page-head__tools">
          <button type="button" className="btn btn--secondary filters-toggle" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen} aria-controls="filters">
            <Icon name="filter" size={18} /> Filtres {chips.length > 0 && <span className="count-dot">{chips.length}</span>}
          </button>
          <label className="select-label">
            Trier par
            <select value={query.sort} onChange={(e) => update({ sort: e.target.value === 'relevance' ? undefined : e.target.value })}>
              {sorts.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="catalog">
        <aside id="filters" className={`filters card${filtersOpen ? ' is-open' : ''}`} aria-label="Filtres">
          <div className="filters__group">
            <h2 className="filters__title">Catégories</h2>
            <button type="button" className={`filters__option${!query.category ? ' is-active' : ''}`} aria-pressed={!query.category} onClick={() => update({ category: undefined })}>
              Toutes
            </button>
            {(categories.data ?? []).map((c) => (
              <button key={c.slug} type="button" className={`filters__option${query.category === c.slug ? ' is-active' : ''}`} aria-pressed={query.category === c.slug} onClick={() => update({ category: c.slug })}>
                {c.name} <span>{c.productCount}</span>
              </button>
            ))}
          </div>

          <form
            className="filters__group"
            onSubmit={(e) => {
              e.preventDefault();
              update({ minPrice: priceDraft.min || undefined, maxPrice: priceDraft.max || undefined });
            }}
          >
            <h2 className="filters__title">Prix (MAD)</h2>
            <div className="price-range">
              <input inputMode="numeric" aria-label="Prix minimum" placeholder="0" value={priceDraft.min} onChange={(e) => setPriceDraft((d) => ({ ...d, min: e.target.value.replace(/\D/g, '') }))} />
              <span>à</span>
              <input inputMode="numeric" aria-label="Prix maximum" placeholder="10 000" value={priceDraft.max} onChange={(e) => setPriceDraft((d) => ({ ...d, max: e.target.value.replace(/\D/g, '') }))} />
            </div>
            <button type="submit" className="btn btn--secondary btn--sm btn--block">Appliquer</button>
          </form>

          <fieldset className="filters__group">
            <legend className="filters__title">Disponibilité</legend>
            <label className="check"><input type="checkbox" checked={query.inStock} onChange={(e) => update({ inStock: e.target.checked })} /> En stock uniquement</label>
            <label className="check"><input type="checkbox" checked={query.promo} onChange={(e) => update({ promo: e.target.checked })} /> En promotion</label>
          </fieldset>

          {chips.length > 0 && <button type="button" className="btn btn--ghost btn--block" onClick={reset}>Réinitialiser les filtres</button>}
        </aside>

        <section className="catalog__results" aria-label="Résultats" aria-busy={products.isFetching}>
          {chips.length > 0 && (
            <div className="chips">
              {chips.map((chip) => (
                <button key={chip.label} type="button" className="chip" onClick={chip.clear} aria-label={`Retirer le filtre ${chip.label}`}>
                  {chip.label} <Icon name="close" size={14} />
                </button>
              ))}
            </div>
          )}

          {products.isPending ? (
            <ProductGridSkeleton count={PAGE_SIZE} />
          ) : products.isError ? (
            <ErrorState error={products.error} onRetry={() => products.refetch()} />
          ) : products.data.content.length === 0 ? (
            <EmptyState
              icon="search"
              title="Aucun produit ne correspond"
              actions={
                <>
                  <button type="button" className="btn btn--primary" onClick={reset}>Réinitialiser les filtres</button>
                  <Link to="/catalogue?promo=true" className="btn btn--secondary">Voir les promotions</Link>
                </>
              }
            >
              Essayez un autre mot ou élargissez la fourchette de prix.
            </EmptyState>
          ) : (
            <>
              <div className={`product-grid${products.isPlaceholderData ? ' is-stale' : ''}`}>
                {products.data.content.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
              <Pagination
                page={products.data.page}
                totalPages={products.data.totalPages}
                onChange={(page) => {
                  update({ page: page + 1 }, false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
