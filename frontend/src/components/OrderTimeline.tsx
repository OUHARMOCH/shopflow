import type { Order } from '@/api/types';
import { formatTime } from '@/lib/format';
import { Icon } from './Icon';

type StepState = 'done' | 'active' | 'todo' | 'failed';
interface Step { title: string; detail: string; state: StepState }

/** Traduit l'historique de la saga (événements Kafka) en étapes lisibles. */
export function buildSteps(order: Order): Step[] {
  const at = (status: Order['status']) => order.history.find((h) => h.status === status)?.changedAt;
  const reserved = at('STOCK_RESERVED');
  const confirmed = at('CONFIRMED');
  const cancelledAt = at('CANCELLED');
  const stockFailed = order.status === 'CANCELLED' && !reserved;
  const paymentFailed = order.status === 'CANCELLED' && !!reserved;
  const payLabel = order.paymentMethod === 'CARD' ? 'Paiement accepté' : 'Paiement à la livraison validé';

  return [
    { title: 'Commande créée', detail: `Enregistrée à ${formatTime(order.createdAt)}`, state: 'done' },
    stockFailed
      ? { title: 'Stock insuffisant', detail: order.cancellationReason ?? '', state: 'failed' }
      : reserved
        ? { title: 'Stock réservé', detail: `Articles bloqués pour vous à ${formatTime(reserved)}`, state: 'done' }
        : { title: 'Réservation du stock…', detail: 'Vérification de la disponibilité', state: 'active' },
    paymentFailed
      ? { title: 'Paiement refusé', detail: order.cancellationReason ?? '', state: 'failed' }
      : confirmed
        ? { title: payLabel, detail: `Validé à ${formatTime(confirmed)}`, state: 'done' }
        : { title: 'Paiement', detail: reserved ? 'Traitement en cours…' : 'En attente', state: reserved && !stockFailed ? 'active' : 'todo' },
    order.status === 'CANCELLED'
      ? { title: 'Commande annulée', detail: cancelledAt ? `À ${formatTime(cancelledAt)} · aucun montant prélevé` : '', state: 'failed' }
      : confirmed
        ? { title: 'Commande confirmée', detail: 'E-mail de confirmation envoyé · préparation en entrepôt', state: 'done' }
        : { title: 'Commande confirmée', detail: 'En attente', state: 'todo' },
  ];
}

export function OrderTimeline({ order }: { order: Order }) {
  const steps = buildSteps(order);
  return (
    <ol className="timeline" aria-label="Suivi de la commande">
      {steps.map((step, i) => (
        <li key={step.title} className={`timeline__step timeline__step--${step.state}`} aria-current={step.state === 'active' ? 'step' : undefined}>
          <span className="timeline__dot" aria-hidden="true">
            {step.state === 'done' ? <Icon name="check" size={16} strokeWidth={3} /> : step.state === 'failed' ? <Icon name="close" size={16} strokeWidth={3} /> : i + 1}
          </span>
          <div className="timeline__content">
            <strong>{step.title}</strong>
            {step.detail && <span>{step.detail}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
