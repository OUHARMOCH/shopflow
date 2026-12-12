import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, type PaymentMethod, type ShippingAddress, type ShippingMethod } from '@/api';
import { Icon, type IconName } from '@/components/Icon';
import { ProductVisual } from '@/components/ProductVisual';
import { useCart } from '@/features/cart/CartContext';
import { formatMAD, pluralize } from '@/lib/format';
import { ApiError } from '@/lib/http';
import { shippingCost } from '@/lib/pricing';

type Errors = Partial<Record<keyof ShippingAddress, string>>;

const rules: Record<keyof ShippingAddress, (v: string) => string | null> = {
  fullName: (v) => (v.trim().length < 3 ? 'Indiquez votre nom complet' : null),
  phone: (v) => (/^0[5-7](\s?\d{2}){4}$/.test(v.trim()) ? null : 'Numéro marocain attendu (ex. 06 12 34 56 78)'),
  street: (v) => (v.trim().length < 5 ? 'Indiquez le numéro et la rue' : null),
  city: (v) => (v.trim().length < 2 ? 'Indiquez la ville' : null),
  postalCode: (v) => (/^\d{5}$/.test(v.trim()) ? null : '5 chiffres attendus'),
};

function validate(address: ShippingAddress): Errors {
  const errors: Errors = {};
  for (const key of Object.keys(rules) as (keyof ShippingAddress)[]) {
    const message = rules[key](address[key]);
    if (message) errors[key] = message;
  }
  return errors;
}

const fields: { key: keyof ShippingAddress; label: string; autoComplete: string; wide?: boolean; hint?: string }[] = [
  { key: 'fullName', label: 'Nom complet', autoComplete: 'name' },
  { key: 'phone', label: 'Téléphone', autoComplete: 'tel', hint: 'Le livreur vous appelle avant de passer' },
  { key: 'street', label: 'Adresse', autoComplete: 'street-address', wide: true },
  { key: 'city', label: 'Ville', autoComplete: 'address-level2' },
  { key: 'postalCode', label: 'Code postal', autoComplete: 'postal-code' },
];

function Option({ checked, onSelect, icon, title, subtitle, aside, name }: {
  checked: boolean; onSelect(): void; icon: IconName; title: string; subtitle: string; aside?: string; name: string;
}) {
  return (
    <label className={`option${checked ? ' is-selected' : ''}`}>
      <input type="radio" name={name} checked={checked} onChange={onSelect} />
      <span className="option__icon"><Icon name={icon} size={22} /></span>
      <span className="option__text"><strong>{title}</strong><span>{subtitle}</span></span>
      {aside && <strong>{aside}</strong>}
    </label>
  );
}

export default function CheckoutPage() {
  const { lines, subtotal, itemCount, clear } = useCart();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addresses = useQuery({ queryKey: ['addresses'], queryFn: api.listAddresses });

  const [address, setAddress] = useState<ShippingAddress>({ fullName: '', phone: '', street: '', city: '', postalCode: '' });
  const [touched, setTouched] = useState<Partial<Record<keyof ShippingAddress, boolean>>>({});
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CARD');

  useEffect(() => {
    const preferred = addresses.data?.find((a) => a.isDefault) ?? addresses.data?.[0];
    if (preferred) {
      const { fullName, phone, street, city, postalCode } = preferred;
      setAddress((current) => (current.fullName ? current : { fullName, phone, street, city, postalCode }));
    }
  }, [addresses.data]);

  const placeOrder = useMutation({
    mutationFn: api.placeOrder,
    onSuccess: (order) => {
      clear();
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      navigate(`/commandes/${order.id}?nouvelle=1`, { replace: true });
    },
  });

  if (lines.length === 0 && !placeOrder.isSuccess) return <Navigate to="/panier" replace />;

  const errors = validate(address);
  const shipping = shippingCost(subtotal, shippingMethod);
  const total = subtotal + shipping;

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched({ fullName: true, phone: true, street: true, city: true, postalCode: true });
    if (Object.keys(errors).length > 0) {
      document.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    placeOrder.mutate({
      items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      shippingAddress: address,
      shippingMethod,
      paymentMethod,
    });
  }

  const apiError = placeOrder.error instanceof ApiError ? placeOrder.error : null;

  return (
    <div className="container">
      <Link to="/panier" className="link-back"><Icon name="arrowLeft" size={16} /> Retour au panier</Link>
      <h1 className="page-title">Finaliser la commande</h1>
      <ol className="steps" aria-label="Étapes de la commande">
        <li className="is-done"><span><Icon name="check" size={14} strokeWidth={3} /></span>Panier</li>
        <li className="is-current" aria-current="step"><span>2</span>Livraison et paiement</li>
        <li><span>3</span>Confirmation</li>
      </ol>

      <form className="two-col" onSubmit={submit} noValidate>
        <div className="stack-md">
          {placeOrder.isError && (
            <div className="notice notice--danger" role="alert">
              <Icon name="alert" size={18} />
              <span><strong>La commande n'a pas pu être envoyée.</strong> {apiError?.problem.detail ?? 'Réessayez dans un instant.'}</span>
            </div>
          )}

          <section className="card checkout-section">
            <h2><span className="step-num">1</span> Adresse de livraison</h2>
            <div className="form-grid">
              {fields.map(({ key, label, autoComplete, wide, hint }) => {
                const error = touched[key] ? errors[key] : undefined;
                return (
                  <label key={key} className={`field${wide ? ' field--wide' : ''}${error ? ' has-error' : ''}`}>
                    <span className="field__label">{label}</span>
                    <input
                      value={address[key]}
                      autoComplete={autoComplete}
                      inputMode={key === 'postalCode' || key === 'phone' ? 'numeric' : undefined}
                      aria-invalid={!!error}
                      aria-describedby={error || hint ? `${key}-msg` : undefined}
                      onChange={(e) => setAddress((a) => ({ ...a, [key]: e.target.value }))}
                      onBlur={() => setTouched((t) => ({ ...t, [key]: true }))}
                    />
                    {error ? (
                      <span id={`${key}-msg`} className="field__error"><Icon name="alert" size={14} /> {error}</span>
                    ) : hint ? (
                      <span id={`${key}-msg`} className="field__hint">{hint}</span>
                    ) : null}
                  </label>
                );
              })}
            </div>
          </section>

          <section className="card checkout-section">
            <h2><span className="step-num">2</span> Mode de livraison</h2>
            <div className="options">
              <Option name="shipping" checked={shippingMethod === 'STANDARD'} onSelect={() => setShippingMethod('STANDARD')} icon="truck" title="Livraison standard" subtitle="Sous 48 h ouvrées" aside={shippingCost(subtotal, 'STANDARD') === 0 ? 'Offerte' : formatMAD(shippingCost(subtotal, 'STANDARD'))} />
              <Option name="shipping" checked={shippingMethod === 'EXPRESS'} onSelect={() => setShippingMethod('EXPRESS')} icon="truck" title="Livraison express" subtitle="Le lendemain avant 18 h (Agadir, Casablanca, Rabat)" aside={formatMAD(shippingCost(subtotal, 'EXPRESS'))} />
            </div>
          </section>

          <section className="card checkout-section">
            <h2><span className="step-num">3</span> Paiement</h2>
            <div className="options">
              <Option name="payment" checked={paymentMethod === 'CARD'} onSelect={() => setPaymentMethod('CARD')} icon="card" title="Carte bancaire" subtitle="Visa, Mastercard, CMI · environnement de test" />
              <Option name="payment" checked={paymentMethod === 'CASH_ON_DELIVERY'} onSelect={() => setPaymentMethod('CASH_ON_DELIVERY')} icon="cash" title="Paiement à la livraison" subtitle="En espèces au livreur" />
            </div>
            {paymentMethod === 'CARD' ? (
              <p className="notice notice--info"><Icon name="lock" size={18} /> Démo : aucune carte réelle n'est débitée. Un paiement de plus de 20 000 MAD est refusé, pour montrer l'annulation automatique.</p>
            ) : (
              <p className="notice notice--warning"><Icon name="cash" size={18} /> Préparez le montant exact : le livreur n'a pas toujours de monnaie.</p>
            )}
          </section>
        </div>

        <aside className="card summary" aria-label="Récapitulatif de la commande">
          <h2>Votre commande <span className="muted">({pluralize(itemCount, 'article')})</span></h2>
          <ul className="summary__items">
            {lines.map((l) => (
              <li key={l.productId}>
                <ProductVisual categorySlug={l.categorySlug} imageUrl={l.imageUrl} size="sm" />
                <span><strong>{l.name}</strong><span className="muted">Quantité : {l.quantity}</span></span>
                <span>{formatMAD(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="row-between"><span className="muted">Sous-total</span><span>{formatMAD(subtotal)}</span></div>
          <div className="row-between"><span className="muted">Livraison</span>{shipping === 0 ? <span className="text-success">Offerte</span> : <span>{formatMAD(shipping)}</span>}</div>
          <div className="row-between summary__total"><span>Total TTC</span><strong className="display">{formatMAD(total)}</strong></div>
          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={placeOrder.isPending} aria-busy={placeOrder.isPending}>
            {placeOrder.isPending ? (
              <><span className="spinner spinner--light" aria-hidden="true" /> Envoi en cours…</>
            ) : paymentMethod === 'CARD' ? (
              <><Icon name="lock" size={18} /> Payer {formatMAD(total)}</>
            ) : (
              <>Confirmer la commande</>
            )}
          </button>
          <p className="fine-print">En validant, vous acceptez les conditions générales de vente. Un e-mail de confirmation vous sera envoyé.</p>
        </aside>
      </form>
    </div>
  );
}
