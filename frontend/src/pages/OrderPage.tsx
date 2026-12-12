import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, type Order } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { ErrorState, PageLoader } from '@/components/Feedback';
import { Icon } from '@/components/Icon';
import { OrderTimeline } from '@/components/OrderTimeline';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatMAD, formatTime } from '@/lib/format';

const isFinal = (order?: Order) => order?.status === 'CONFIRMED' || order?.status === 'CANCELLED';

export default function OrderPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const isNew = params.get('nouvelle') === '1';

  // Suivi en direct : on relit la commande toutes les 2 s tant que la saga n'est pas terminée.
  const order = useQuery({
    queryKey: ['orders', id],
    queryFn: () => api.getOrder(id),
    refetchInterval: (query) => (isFinal(query.state.data) ? false : 2000),
  });

  if (order.isPending) return <PageLoader label="Chargement de la commande…" />;
  if (order.isError) return <div className="container"><ErrorState error={order.error} onRetry={() => order.refetch()} /></div>;

  const o = order.data;
  const firstName = user?.name.split(' ')[0];

  return (
    <div className="container container--narrow stack-lg">
      {isNew && (
        <section className={`hero-status hero-status--${o.status === 'CANCELLED' ? 'danger' : o.status === 'CONFIRMED' ? 'success' : 'pending'}`} role="status" aria-live="polite">
          <span className="hero-status__icon">
            {o.status === 'CANCELLED' ? <Icon name="close" size={40} strokeWidth={2.4} /> : o.status === 'CONFIRMED' ? <Icon name="check" size={40} strokeWidth={2.4} /> : <span className="spinner spinner--lg" aria-hidden="true" />}
          </span>
          <h1>
            {o.status === 'CANCELLED'
              ? 'Votre commande a été annulée'
              : o.status === 'CONFIRMED'
                ? `Merci${firstName ? ` ${firstName}` : ''}, votre commande est confirmée !`
                : 'Nous validons votre commande…'}
          </h1>
          <p>
            Commande <strong>{o.reference}</strong> · {formatMAD(o.totalAmount)}.{' '}
            {o.status === 'CANCELLED' ? o.cancellationReason : o.status === 'CONFIRMED' ? 'Un e-mail de confirmation vient de vous être envoyé.' : 'Cela prend généralement quelques secondes.'}
          </p>
          <div className="row row--center">
            {o.status === 'CANCELLED' ? (
              <Link to="/catalogue" className="btn btn--primary">Retourner au catalogue</Link>
            ) : (
              <Link to="/compte" className="btn btn--primary">Voir mes commandes <Icon name="arrowRight" size={18} /></Link>
            )}
            <Link to="/catalogue" className="btn btn--secondary">Continuer mes achats</Link>
          </div>
        </section>
      )}

      <div className="two-col two-col--even">
        <section className="card stack-md">
          <div className="row-between">
            <div>
              <h2 className="card-title">{isNew ? 'Suivi en temps réel' : `Commande ${o.reference}`}</h2>
              <p className="muted">Passée le {formatDate(o.createdAt)} à {formatTime(o.createdAt)}</p>
            </div>
            <StatusBadge status={o.status} />
          </div>
          <OrderTimeline order={o} />
        </section>

        <section className="card stack-md order-summary">
          <h2 className="card-title">Récapitulatif</h2>
          <div>
            <span className="label">Livraison {o.shippingMethod === 'EXPRESS' ? 'express' : 'standard'}</span>
            {o.shippingAddress.fullName}<br />
            {o.shippingAddress.street}<br />
            {o.shippingAddress.postalCode} {o.shippingAddress.city} · {o.shippingAddress.phone}
          </div>
          <div>
            <span className="label">Paiement</span>
            {o.paymentMethod === 'CARD' ? 'Carte bancaire' : 'À la livraison'}
          </div>
          <div>
            <span className="label">Articles</span>
            <ul className="plain-list">
              {o.items.map((item) => (
                <li key={item.productId} className="row-between">
                  <span>{item.productName} × {item.quantity}</span>
                  <span>{formatMAD(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="row-between"><span className="muted">Livraison</span><span>{o.shippingCost === 0 ? 'Offerte' : formatMAD(o.shippingCost)}</span></div>
          <div className="row-between summary__total"><strong>Total</strong><strong className="display">{formatMAD(o.totalAmount)}</strong></div>
        </section>
      </div>
    </div>
  );
}
