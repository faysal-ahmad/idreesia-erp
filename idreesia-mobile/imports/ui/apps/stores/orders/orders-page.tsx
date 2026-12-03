import React from 'react';

import { ListDetailFeature } from '../../purchasing/components/list-detail-feature';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';
import { OrderDetailScreen } from './order-detail-screen';
import { OrdersListScreen } from './orders-list-screen';
import { ReceiveScreen } from './receive-screen';

const OrderDetail = () => <OrderDetailScreen />;

/** A store → Orders. Owns every route under StoresPaths.ordersPattern. */
export const OrdersPage = () => {
  const { storeId } = useStore();
  return (
    <ListDetailFeature
      basePath={StoresPaths.orders(storeId)}
      list={OrdersListScreen}
      routes={[
        { path: StoresPaths.receivePattern, component: ReceiveScreen },
        { path: StoresPaths.orderPattern, component: OrderDetail },
      ]}
    />
  );
};
