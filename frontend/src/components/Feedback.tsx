import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { ApiError } from '@/lib/http';

export function PageLoader({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="product-grid" role="status" aria-label="Chargement des produits">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="product-card product-card--skeleton" aria-hidden="true">
          <div className="skeleton skeleton--visual" />
          <div className="product-card__body">
            <div className="skeleton" style={{ width: '40%', height: 10 }} />
            <div className="skeleton" style={{ width: '85%', height: 16 }} />
            <div className="skeleton" style={{ width: '55%', height: 12 }} />
            <div className="skeleton" style={{ width: '35%', height: 22, marginTop: 12 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

interface StateProps {
  icon: IconName;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  tone?: 'neutral' | 'danger';
}

export function EmptyState({ icon, title, children, actions, tone = 'neutral' }: StateProps) {
  return (
    <section className={`state state--${tone}`} role={tone === 'danger' ? 'alert' : undefined}>
      <span className="state__icon">
        <Icon name={icon} size={36} />
      </span>
      <h2 className="state__title">{title}</h2>
      {children && <p className="state__text">{children}</p>}
      {actions && <div className="state__actions">{actions}</div>}
    </section>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const apiError = error instanceof ApiError ? error : null;
  const notFound = apiError?.status === 404;
  return (
    <EmptyState
      icon="alert"
      tone="danger"
      title={notFound ? 'Introuvable' : 'Ce service est momentanément indisponible'}
      actions={
        onRetry && !notFound ? (
          <button type="button" className="btn btn--primary" onClick={onRetry}>
            <Icon name="refresh" size={18} /> Réessayer
          </button>
        ) : undefined
      }
    >
      {apiError?.problem.detail ?? 'Votre panier et vos commandes ne sont pas touchés. Réessayez dans quelques secondes.'}
      {apiError && apiError.status >= 500 && <span className="state__code">Code {apiError.status}</span>}
    </EmptyState>
  );
}
