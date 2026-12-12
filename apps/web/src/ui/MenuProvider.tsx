import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { PublicDish } from '@lutong-bahay/shared/api';
import { CATEGORY_IDS } from '@lutong-bahay/shared/categories';
import { toDish, type Dish } from '../data/dishes';
import { api } from '../lib/api';
import { MenuContext, type MenuState } from './menu';

/** How often an open page re-checks the menu (prices, sold out, new dishes). */
const REFRESH_MS = 5 * 60_000;

/** Category order, then the order the API gives (set in Admin → Menu). Unknown categories go last. */
const categoryRank = (category: string) => {
  const i = (CATEGORY_IDS as readonly string[]).indexOf(category);
  return i === -1 ? CATEGORY_IDS.length : i;
};

/**
 * Loads the menu (dishes, prices, sold-out) from the API, which Admin → Menu manages, and keeps it
 * current: again whenever the visitor comes back to the tab, and every few minutes while it's open.
 * If a refresh fails, the menu already on screen stays.
 */
export function MenuProvider({ children }: { children: ReactNode }) {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [status, setStatus] = useState<MenuState['status']>('loading');

  const load = useCallback(async () => {
    try {
      const { dishes: list } = await api<{ dishes: PublicDish[] }>('/menu');
      setDishes([...list].sort((a, b) => categoryRank(a.category) - categoryRank(b.category)).map(toDish));
      setStatus('ready');
    } catch {
      setStatus((s) => (s === 'ready' ? 'ready' : 'error'));
    }
  }, []);

  useEffect(() => {
    // load() only sets state after its request finishes, never synchronously in the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const timer = setInterval(load, REFRESH_MS);
    const onVisible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  const retry = useCallback(() => {
    setStatus('loading');
    void load();
  }, [load]);

  // One object per change, so pages only re-render when the menu actually changes.
  const value = useMemo<MenuState>(() => ({ status, dishes, retry }), [status, dishes, retry]);
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}
