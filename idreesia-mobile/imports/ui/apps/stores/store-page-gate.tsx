import React, { useMemo } from 'react';

import { useCurrentUser } from '../../hooks';
import { NoAccess, Page, PageError, PageLoading } from '../../layout';
import { useParams } from '../../router';
import { AppsPaths } from '../paths';
import { findStore, holdsAny, type StorePageDefinition } from './access';
import { StoreContext, type StoreScope } from './store-context';

/**
 * Renders a store page only for users holding one of its permissions on the
 * store in the route, so a deep link can't open what the Apps tab would have
 * hidden. The server checks the store on every query; this is for the UI.
 */
export const StorePageGate = ({ page }: { page: StorePageDefinition }) => {
  const { physicalStoreId } = useParams<{ physicalStoreId: string }>();
  const { user, stores, userLoading, userError, refetchUser } = useCurrentUser();
  const store = findStore(stores, physicalStoreId);
  const allowed = !!user && holdsAny(store, page.permissions);

  const scope = useMemo<StoreScope | null>(
    () =>
      store?._id
        ? {
            storeId: store._id,
            storeName: store.name ?? 'Store',
            can: (...permissions: string[]) => holdsAny(store, permissions),
          }
        : null,
    [store]
  );

  if (allowed && scope) {
    const Component = page.component;
    return (
      <StoreContext.Provider value={scope}>
        <Component />
      </StoreContext.Provider>
    );
  }

  let content;
  if (userLoading && !user) content = <PageLoading />;
  else if (userError && !user) content = <PageError error={userError} onRetry={refetchUser} />;
  else content = <NoAccess />;

  return (
    <Page backTo={AppsPaths.apps} title={page.title}>
      {content}
    </Page>
  );
};
