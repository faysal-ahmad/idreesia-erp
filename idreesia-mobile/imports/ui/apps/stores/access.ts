import type { ComponentType, ReactNode } from 'react';

/** A store as the current-user query returns it, with the store permissions held on it. */
export interface AccessibleStore {
  _id?: string | null;
  name?: string | null;
  permissions?: Array<string | null> | null;
}

/** One of a store's pages (e.g. Requisitions); it exists once for every store. */
export interface StorePageDefinition {
  key: string;
  title: string;
  description?: string;
  icon: ReactNode;
  /** The user needs at least one of these store permissions on the store. */
  permissions: string[];
  /** The page's route pattern; the page owns every route under it. */
  pattern: string;
  path: (storeId: string) => string;
  component: ComponentType;
}

export const findStore = (stores: Array<AccessibleStore | null>, storeId?: string) =>
  stores.find(store => !!store?._id && store._id === storeId) ?? null;

export const holdsAny = (store: AccessibleStore | null | undefined, permissions: string[]) => {
  const held = store?.permissions ?? [];
  return permissions.some(permission => held.includes(permission));
};

export const usableStorePages = (store: AccessibleStore | null | undefined, pages: StorePageDefinition[]) =>
  pages.filter(page => holdsAny(store, page.permissions));

/** The stores with at least one page this user can open, by name. */
export const storesWithPages = (stores: Array<AccessibleStore | null>, pages: StorePageDefinition[]) =>
  stores
    .filter((store): store is AccessibleStore & { _id: string } => !!store?._id)
    .filter(store => usableStorePages(store, pages).length > 0)
    .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
