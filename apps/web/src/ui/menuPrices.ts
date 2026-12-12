import { createContext, useContext } from 'react';

export interface MenuPrice {
  priceCentavos: number;
  available: boolean;
}

/** Current prices by dish id, from GET /api/menu. Empty until loaded (or if the API is unreachable). */
export const MenuPricesContext = createContext<ReadonlyMap<string, MenuPrice>>(new Map());

export const useMenuPrice = (dishId: string): MenuPrice | undefined => useContext(MenuPricesContext).get(dishId);
