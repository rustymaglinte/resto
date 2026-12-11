import { createContext, useContext } from 'react';
import type { Dish } from '../data/dishes';

/** Opens the site-wide dialogs from any page. Provided by Layout. */
export interface UIActions {
  openReserve: () => void;
  openDish: (dish: Dish) => void;
  openStory: () => void;
}

export const UIContext = createContext<UIActions>({
  openReserve: () => {},
  openDish: () => {},
  openStory: () => {},
});

export const useUI = () => useContext(UIContext);
