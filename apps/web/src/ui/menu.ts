import { createContext, useContext, useMemo } from 'react';
import type { CategoryId } from '@lutong-bahay/shared/categories';
import type { Dish } from '../data/dishes';

export interface MenuState {
  status: 'loading' | 'ready' | 'error';
  /** In menu order (by category, then the order set in Admin → Menu). */
  dishes: Dish[];
  retry: () => void;
}

export const MenuContext = createContext<MenuState>({ status: 'loading', dishes: [], retry: () => {} });

/** The menu from GET /api/menu, plus helpers. Provided by <MenuProvider>. */
export function useMenu() {
  const menu = useContext(MenuContext);
  const { dishes } = menu;
  return useMemo(
    () => ({
      ...menu,
      dishesIn: (category: CategoryId) => dishes.filter((d) => d.category === category),
      /** One featured dish per category (where the owner picked one), in category order. */
      signatureDishes: dishes.filter((d) => d.signature),
    }),
    [menu, dishes],
  );
}
