import type { OrderStatus } from '@/api/types';

const labels: Record<OrderStatus, [string, string]> = {
  PENDING: ['En cours', 'warning'],
  STOCK_RESERVED: ['En cours', 'warning'],
  CONFIRMED: ['Confirmée', 'success'],
  CANCELLED: ['Annulée', 'danger'],
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const [label, tone] = labels[status];
  return <span className={`badge badge--${tone}`}>{label}</span>;
}
