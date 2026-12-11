import { useEffect } from 'react';

// Shared across all callers: the page stays locked until every dialog/menu that locked it has released.
let locks = 0;

/** Prevents page scrolling while `active` is true (dialogs, the mobile menu). */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    locks += 1;
    document.body.style.overflow = 'hidden';
    return () => {
      locks -= 1;
      if (locks === 0) document.body.style.overflow = '';
    };
  }, [active]);
}
