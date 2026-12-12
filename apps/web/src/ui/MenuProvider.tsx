import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { PublicDish } from '@lutong-bahay/shared/api';
import { CATEGORY_IDS } from '@lutong-bahay/shared/categories';
import { toDish } from '../data/dishes';
import { api } from '../lib/api';
import { MenuContext, type MenuState } from './menu';

/** Loads the menu once per visit (dishes, prices, sold-out) from the API, which Admin → Menu manages. */
export function MenuProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<MenuState, 'retry'>>({ status: 'loading', dishes: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api<{ dishes: PublicDish[] }>('/menu')
      .then(({ dishes }) => {
        const ordered = [...dishes].sort((a, b) => CATEGORY_IDS.indexOf(a.category) - CATEGORY_IDS.indexOf(b.category));
        if (!cancelled) setState({ status: 'ready', dishes: ordered.map(toDish) });
      })
      .catch(() => {
        if (!cancelled) setState((s) => ({ ...s, status: s.dishes.length ? 'ready' : 'error' }));
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }));
    setAttempt((n) => n + 1);
  }, []);

  return <MenuContext.Provider value={{ ...state, retry }}>{children}</MenuContext.Provider>;
}
