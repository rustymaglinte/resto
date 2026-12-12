import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { formatPeso, parsePeso, toPesoInput } from '@lutong-bahay/shared/money';
import { categories } from '../data/categories';
import { api, type ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import { cx } from '../ui/cx';
import { roleOf, useSession } from './authClient';
import type { AdminMenuItem } from '@lutong-bahay/shared/api';
import { useApi } from './useApi';
import styles from './admin.module.css';

/** Admin → Menu: owner sets prices and what's on the menu; everyone can mark dishes sold out. */
export function MenuPage() {
  usePageTitle('Menu');
  const { data: session } = useSession();
  const isOwner = !!session && roleOf(session.user) === 'owner';
  const menu = useApi<{ items: AdminMenuItem[] }>('/admin/menu');
  const items = menu.data?.items ?? null;
  const error = menu.error?.message ?? null;

  const update = async (id: string, changes: Partial<AdminMenuItem>) => {
    const { item } = await api<{ item: AdminMenuItem }>(`/admin/menu/${id}`, { method: 'PATCH', body: changes });
    if (items) menu.mutate({ items: items.map((i) => (i.id === id ? item : i)) });
  };

  return (
    <section>
      <div className={styles.orderHead}>
        <h1 className={styles.title}>Menu</h1>
        {isOwner && (
          <Link to="/admin/menu/new" className={styles.primary}>
            Add dish
          </Link>
        )}
      </div>
      <p className={styles.lead}>
        {isOwner
          ? 'Set prices and choose what is on the menu. Price changes apply to new order lines only; orders already taken keep their price. Every change is logged.'
          : 'Mark dishes as sold out for the day. Only the owner can change prices.'}
      </p>
      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      {!items && !error && <p>Loading…</p>}
      {items &&
        categories.map((c) => {
          const inCategory = items.filter((i) => i.category === c.id);
          if (!inCategory.length) return null;
          return (
            <div key={c.id} className={styles.card}>
              <h2>{c.name.en}</h2>
              <ul className={styles.menuList}>
                {inCategory.map((item) => (
                  <MenuRow key={item.id} item={item} isOwner={isOwner} onUpdate={update} />
                ))}
              </ul>
            </div>
          );
        })}
    </section>
  );
}

function MenuRow({
  item,
  isOwner,
  onUpdate,
}: {
  item: AdminMenuItem;
  isOwner: boolean;
  onUpdate: (id: string, changes: Partial<AdminMenuItem>) => Promise<void>;
}) {
  const [price, setPrice] = useState(toPesoInput(item.priceCentavos));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const priceChanged = parsePeso(price) !== item.priceCentavos;

  const run = async (changes: Partial<AdminMenuItem>) => {
    setBusy(true);
    setError(null);
    try {
      await onUpdate(item.id, changes);
      return true;
    } catch (err) {
      setError((err as ApiError).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const savePrice = async (e: FormEvent) => {
    e.preventDefault();
    const centavos = parsePeso(price);
    if (centavos === null) return setError('Enter a price like 345 or 345.50.');
    if (!priceChanged) return;
    if (centavos < item.priceCentavos / 2 || centavos > item.priceCentavos * 2) {
      if (!window.confirm(`Change ${item.name} from ${formatPeso(item.priceCentavos)} to ${formatPeso(centavos)}?`)) return;
    }
    if (await run({ priceCentavos: centavos })) {
      setPrice(toPesoInput(centavos));
      setSaved(true);
    }
  };

  return (
    <li className={cx(styles.menuRow, !item.active && styles.inactive)}>
      <span className={styles.menuName}>
        {isOwner ? <Link to={`/admin/menu/${item.id}`}>{item.name}</Link> : item.name}
        <span className={styles.tags}>
          {item.signature && <span className={styles.tag}>Signature</span>}
          {!item.active && <span className={styles.tag}>Off the menu</span>}
          {item.active && !item.showOnWebsite && <span className={styles.tag}>POS only</span>}
          {item.active && item.showOnWebsite && !item.hasCopy && <span className={cx(styles.tag, styles.tagWarn)}>No website text</span>}
          {item.hasCopy && !item.hasFilipino && <span className={styles.tag}>No Filipino yet</span>}
        </span>
      </span>

      {isOwner ? (
        <form className={styles.priceForm} onSubmit={savePrice}>
          <label className="visually-hidden" htmlFor={`price-${item.id}`}>
            Price of {item.name} in pesos
          </label>
          <span aria-hidden="true">₱</span>
          <input
            id={`price-${item.id}`}
            inputMode="decimal"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              setSaved(false);
            }}
            aria-invalid={error ? true : undefined}
          />
          {priceChanged ? (
            <button type="submit" className={styles.secondary} disabled={busy}>
              Save
            </button>
          ) : (
            saved && <span className={styles.hint}>Saved</span>
          )}
        </form>
      ) : (
        <span className={styles.menuPrice}>{formatPeso(item.priceCentavos)}</span>
      )}

      <label className={styles.toggle}>
        <input type="checkbox" checked={item.available} disabled={busy || !item.active} onChange={(e) => run({ available: e.target.checked })} />
        Available
      </label>
      {isOwner && (
        <label className={styles.toggle}>
          <input type="checkbox" checked={item.active} disabled={busy} onChange={(e) => run({ active: e.target.checked })} />
          On menu
        </label>
      )}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </li>
  );
}
