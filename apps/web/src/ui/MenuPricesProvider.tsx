import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import { MenuPricesContext, type MenuPrice } from './menuPrices';

/**
 * Loads current prices once per visit. Prices are managed in Admin → Menu, so they come from the API
 * rather than the dish files; if the API can't be reached the menu simply shows no prices.
 */
export function MenuPricesProvider({ children }: { children: ReactNode }) {
  const [prices, setPrices] = useState<ReadonlyMap<string, MenuPrice>>(new Map());

  useEffect(() => {
    let cancelled = false;
    api<{ items: ({ id: string } & MenuPrice)[] }>('/menu')
      .then(({ items }) => {
        if (!cancelled) setPrices(new Map(items.map(({ id, ...p }) => [id, p])));
      })
      .catch(() => {
        /* no prices shown; the rest of the menu works */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <MenuPricesContext.Provider value={prices}>{children}</MenuPricesContext.Provider>;
}
