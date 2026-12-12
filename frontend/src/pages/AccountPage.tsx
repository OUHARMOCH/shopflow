import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, type Address, type AddressInput, type UserProfile } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { EmptyState, ErrorState, PageLoader } from '@/components/Feedback';
import { Icon } from '@/components/Icon';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatMAD, pluralize } from '@/lib/format';

const tabs = [
  ['commandes', 'Mes commandes', 'box'],
  ['profil', 'Profil', 'user'],
  ['adresses', 'Adresses', 'pin'],
] as const;
type Tab = (typeof tabs)[number][0];

export default function AccountPage() {
  const [params, setParams] = useSearchParams();
  const { user, logout } = useAuth();
  const tab = (tabs.find(([id]) => id === params.get('onglet'))?.[0] ?? 'commandes') as Tab;

  return (
    <div className="container">
      <h1 className="page-title">Mon compte</h1>
      <div className="account">
        <aside className="card account__nav">
          <div className="account__user">
            <span className="avatar avatar--lg">{user?.initials}</span>
            <span><strong>{user?.name}</strong><span className="muted ellipsis">{user?.email}</span></span>
          </div>
          <nav aria-label="Espace client">
            {tabs.map(([id, label, icon]) => (
              <button key={id} type="button" className={`account__tab${tab === id ? ' is-active' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setParams({ onglet: id })}>
                <Icon name={icon} size={18} /> {label}
              </button>
            ))}
            <button type="button" className="account__tab account__tab--danger" onClick={logout}>
              <Icon name="logout" size={18} /> Se déconnecter
            </button>
          </nav>
        </aside>
        <div className="account__content">
          {tab === 'commandes' && <OrdersTab />}
          {tab === 'profil' && <ProfileTab />}
          {tab === 'adresses' && <AddressesTab />}
        </div>
      </div>
    </div>
  );
}

function OrdersTab() {
  const orders = useQuery({ queryKey: ['orders', 'mine'], queryFn: api.listMyOrders });
  if (orders.isPending) return <PageLoader label="Chargement de vos commandes…" />;
  if (orders.isError) return <ErrorState error={orders.error} onRetry={() => orders.refetch()} />;
  if (orders.data.length === 0) {
    return (
      <EmptyState icon="box" title="Aucune commande pour l'instant" actions={<Link to="/catalogue" className="btn btn--primary">Découvrir le catalogue</Link>}>
        Vos commandes et leur suivi apparaîtront ici.
      </EmptyState>
    );
  }
  return (
    <div className="card table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Commande</th>
            <th scope="col">Date</th>
            <th scope="col" className="center">Articles</th>
            <th scope="col" className="num">Montant</th>
            <th scope="col">Statut</th>
            <th scope="col"><span className="sr-only">Détail</span></th>
          </tr>
        </thead>
        <tbody>
          {orders.data.map((o) => (
            <tr key={o.id}>
              <th scope="row">{o.reference}</th>
              <td>{formatDate(o.createdAt)}</td>
              <td className="center">{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
              <td className="num">{formatMAD(o.totalAmount)}</td>
              <td><StatusBadge status={o.status} /></td>
              <td className="num"><Link to={`/commandes/${o.id}`}>Suivre <span className="sr-only">la commande {o.reference}</span>→</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProfileTab() {
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: ['profile'], queryFn: api.getProfile });
  const [draft, setDraft] = useState<Omit<UserProfile, 'id' | 'email'> | null>(null);
  const save = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (data) => queryClient.setQueryData(['profile'], data),
  });

  useEffect(() => {
    if (profile.data) setDraft({ firstName: profile.data.firstName, lastName: profile.data.lastName, phone: profile.data.phone });
  }, [profile.data]);

  if (profile.isPending || !draft) return <PageLoader />;
  if (profile.isError) return <ErrorState error={profile.error} onRetry={() => profile.refetch()} />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate(draft);
  };

  return (
    <form className="card checkout-section" onSubmit={submit}>
      <h2>Informations personnelles</h2>
      <div className="form-grid">
        <label className="field"><span className="field__label">Prénom</span><input value={draft.firstName} autoComplete="given-name" required onChange={(e) => setDraft({ ...draft, firstName: e.target.value })} /></label>
        <label className="field"><span className="field__label">Nom</span><input value={draft.lastName} autoComplete="family-name" required onChange={(e) => setDraft({ ...draft, lastName: e.target.value })} /></label>
        <label className="field"><span className="field__label">Adresse e-mail</span><input value={profile.data.email} disabled /><span className="field__hint">Gérée par votre compte de connexion</span></label>
        <label className="field"><span className="field__label">Téléphone</span><input value={draft.phone ?? ''} autoComplete="tel" onChange={(e) => setDraft({ ...draft, phone: e.target.value })} /></label>
      </div>
      <div className="row">
        <button type="submit" className="btn btn--primary" disabled={save.isPending}>{save.isPending ? 'Enregistrement…' : 'Enregistrer les modifications'}</button>
        {save.isSuccess && <span className="text-success row" role="status"><Icon name="check" size={18} /> Modifications enregistrées</span>}
      </div>
    </form>
  );
}

const emptyAddress: AddressInput = { label: '', fullName: '', phone: '', street: '', city: '', postalCode: '', isDefault: false };

function AddressesTab() {
  const queryClient = useQueryClient();
  const addresses = useQuery({ queryKey: ['addresses'], queryFn: api.listAddresses });
  const [editing, setEditing] = useState<{ id?: string; value: AddressInput } | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['addresses'] });
  const save = useMutation({ mutationFn: ({ id, value }: { id?: string; value: AddressInput }) => api.saveAddress(value, id), onSuccess: () => { setEditing(null); refresh(); } });
  const remove = useMutation({ mutationFn: api.deleteAddress, onSuccess: refresh });

  if (addresses.isPending) return <PageLoader />;
  if (addresses.isError) return <ErrorState error={addresses.error} onRetry={() => addresses.refetch()} />;

  const edit = (a?: Address) => setEditing(a ? { id: a.id, value: { ...a } } : { value: { ...emptyAddress, isDefault: addresses.data.length === 0 } });

  return (
    <div className="stack-md">
      <div className="address-grid">
        {addresses.data.map((a) => (
          <article key={a.id} className={`card address-card${a.isDefault ? ' is-default' : ''}`}>
            <div className="row-between">
              <strong className="row"><Icon name="pin" size={18} /> {a.label}</strong>
              {a.isDefault && <span className="badge badge--accent">Par défaut</span>}
            </div>
            <p>{a.fullName}<br />{a.street}<br />{a.postalCode} {a.city} · {a.phone}</p>
            <div className="row">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => edit(a)}><Icon name="edit" size={16} /> Modifier</button>
              <button type="button" className="btn btn--ghost btn--sm text-danger" onClick={() => remove.mutate(a.id)} disabled={remove.isPending}><Icon name="trash" size={16} /> Supprimer</button>
            </div>
          </article>
        ))}
        {!editing && (
          <button type="button" className="address-card address-card--add" onClick={() => edit()}>
            <Icon name="plus" size={24} /> Ajouter une adresse
          </button>
        )}
      </div>

      {editing && (
        <form className="card checkout-section" onSubmit={(e) => { e.preventDefault(); save.mutate(editing); }}>
          <h2>{editing.id ? 'Modifier l’adresse' : 'Nouvelle adresse'}</h2>
          <div className="form-grid">
            {([
              ['label', 'Nom de l’adresse (ex. Domicile)'],
              ['fullName', 'Nom complet'],
              ['street', 'Adresse'],
              ['phone', 'Téléphone'],
              ['city', 'Ville'],
              ['postalCode', 'Code postal'],
            ] as const).map(([key, label]) => (
              <label key={key} className="field">
                <span className="field__label">{label}</span>
                <input required value={editing.value[key]} onChange={(e) => setEditing({ ...editing, value: { ...editing.value, [key]: e.target.value } })} />
              </label>
            ))}
          </div>
          <label className="check"><input type="checkbox" checked={editing.value.isDefault} onChange={(e) => setEditing({ ...editing, value: { ...editing.value, isDefault: e.target.checked } })} /> Utiliser par défaut</label>
          <div className="row">
            <button type="submit" className="btn btn--primary" disabled={save.isPending}>Enregistrer</button>
            <button type="button" className="btn btn--secondary" onClick={() => setEditing(null)}>Annuler</button>
          </div>
        </form>
      )}
      <p className="muted">{pluralize(addresses.data.length, 'adresse enregistrée', 'adresses enregistrées')}</p>
    </div>
  );
}
