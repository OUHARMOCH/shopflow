import { Icon } from './Icon';

interface Props {
  page: number; // 0-indexé
  totalPages: number;
  onChange(page: number): void;
}

function pageWindow(page: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const pages = new Set([0, total - 1, page - 1, page, page + 1].filter((p) => p >= 0 && p < total));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1]! > 1 ? (['gap', p] as const) : [p]));
}

export function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn--secondary btn--sm" disabled={page === 0} onClick={() => onChange(page - 1)}>
        <Icon name="arrowLeft" size={16} /> Précédent
      </button>
      {pageWindow(page, totalPages).map((p, i) =>
        p === 'gap' ? (
          <span key={`gap-${i}`} className="pagination__gap">…</span>
        ) : (
          <button
            key={p}
            type="button"
            className={`pagination__page${p === page ? ' is-current' : ''}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}
          >
            {p + 1}
          </button>
        ),
      )}
      <button type="button" className="btn btn--secondary btn--sm" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        Suivant <Icon name="arrowRight" size={16} />
      </button>
    </nav>
  );
}
