import React, { useState } from 'react';
import { List } from 'antd-mobile';
import { AppstoreOutline, DownOutline, UpOutline } from 'antd-mobile-icons';

import { CollapsibleSection } from '../../components/collapsible-section';
import { useHistory } from '../../router';
import { type AccessibleStore, type StorePageDefinition, usableStorePages } from './access';

interface Props {
  /** The stores to list: those with at least one usable page (storesWithPages). */
  stores: Array<AccessibleStore & { _id: string }>;
  pages: StorePageDefinition[];
}

/**
 * Apps tab → Stores: every store the user can work in. Tapping a store shows
 * its pages under it; a page opens for that store.
 */
export const StoresSection = ({ stores, pages }: Props) => {
  const history = useHistory();
  const [expanded, setExpanded] = useState<string[]>([]);
  const toggle = (storeId: string) =>
    setExpanded(current =>
      current.includes(storeId) ? current.filter(id => id !== storeId) : [...current, storeId]
    );

  return (
    <CollapsibleSection count={stores.length} title="Stores">
      {stores.flatMap(store => {
        const open = expanded.includes(store._id);
        return [
          <List.Item
            key={store._id}
            arrowIcon={open ? <UpOutline /> : <DownOutline />}
            prefix={<span className="list-icon">{<AppstoreOutline />}</span>}
            onClick={() => toggle(store._id)}
          >
            {store.name}
          </List.Item>,
          ...(open
            ? usableStorePages(store, pages).map(page => (
                <List.Item
                  key={`${store._id}-${page.key}`}
                  className="stores-page-link"
                  description={page.description}
                  prefix={<span className="list-icon">{page.icon}</span>}
                  onClick={() => history.push(page.path(store._id))}
                >
                  {page.title}
                </List.Item>
              ))
            : []),
        ];
      })}
    </CollapsibleSection>
  );
};
