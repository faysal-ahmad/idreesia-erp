import { createContext, useContext } from 'react';

export interface StoreScope {
  storeId: string;
  storeName: string;
  /** Whether the user holds any of these store permissions on this store. */
  can: (...permissions: string[]) => boolean;
}

export const StoreContext = createContext<StoreScope | null>(null);

/** The store the current page is for; only inside a StorePageGate. */
export const useStore = () => {
  const scope = useContext(StoreContext);
  if (!scope) throw new Error('useStore is used outside a store page.');
  return scope;
};
