import { useState } from 'react';
import { formatPeso } from '@lutong-bahay/shared/money';
import type { AdminMenuItem } from '@lutong-bahay/shared/api';
import { categories } from '../../data/categories';
import styles from '../admin.module.css';

/** Tap-to-add dish buttons, by category. */
export function MenuPicker({ menu, disabled, onAdd }: { menu: AdminMenuItem[]; disabled: boolean; onAdd: (id: string) => void }) {
  const [category, setCategory] = useState<string>(categories[0].id);
  return (
    <div className={styles.card}>
      <div className={styles.chips} role="group" aria-label="Menu categories">
        {categories.map((c) => (
          <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
            {c.name.en}
          </button>
        ))}
      </div>
      <div className={styles.dishGrid}>
        {menu
          .filter((m) => m.category === category)
          .map((m) => (
            <button key={m.id} type="button" className={styles.dishButton} disabled={disabled || !m.available} onClick={() => onAdd(m.id)}>
              <span>{m.name}</span>
              <strong>{m.available ? formatPeso(m.priceCentavos) : 'Sold out'}</strong>
            </button>
          ))}
      </div>
    </div>
  );
}
