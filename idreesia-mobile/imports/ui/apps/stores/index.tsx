import React from 'react';
import { FileOutline, ReceivePaymentOutline, UnorderedListOutline } from 'antd-mobile-icons';
import { Permissions } from 'meteor/idreesia-common/constants';

import type { StorePageDefinition } from './access';
import { OrdersPage } from './orders/orders-page';
import { StoresPaths } from './paths';
import { ReceiptsPage } from './receipts/receipts-page';
import { RequisitionsPage } from './requisitions/requisitions-page';

const P = Permissions;

/**
 * The pages each store has on mobile. They are listed under the store on the
 * Apps tab and gated on the store permissions held on that store.
 */
export const storePages: StorePageDefinition[] = [
  {
    key: 'requisitions',
    title: 'Requisitions',
    description: 'What the store has asked Purchasing for',
    icon: <UnorderedListOutline />,
    permissions: [P.IN_VIEW_REQUISITIONS, P.IN_MANAGE_REQUISITIONS],
    pattern: StoresPaths.requisitionsPattern,
    path: StoresPaths.requisitions,
    component: RequisitionsPage,
  },
  {
    key: 'orders',
    title: 'Orders',
    description: 'Purchase orders on their way; receive goods',
    icon: <FileOutline />,
    permissions: [P.IN_VIEW_REQUISITIONS, P.IN_MANAGE_REQUISITIONS, P.IN_VIEW_RECEIPTS, P.IN_MANAGE_RECEIPTS],
    pattern: StoresPaths.ordersPattern,
    path: StoresPaths.orders,
    component: OrdersPage,
  },
  {
    key: 'receipts',
    title: 'Receipts',
    description: 'Goods received into the store',
    icon: <ReceivePaymentOutline />,
    permissions: [P.IN_VIEW_RECEIPTS, P.IN_MANAGE_RECEIPTS],
    pattern: StoresPaths.receiptsPattern,
    path: StoresPaths.receipts,
    component: ReceiptsPage,
  },
];

export { StoresSection } from './stores-section';
export { StorePageGate } from './store-page-gate';
