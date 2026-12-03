import React from 'react';

import { useParams } from '../../../router';
import { ListDetailFeature } from '../../purchasing/components/list-detail-feature';
import { OrderDetailScreen } from '../orders/order-detail-screen';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';
import { RequisitionDetailScreen } from './requisition-detail-screen';
import { RequisitionsListScreen } from './requisitions-list-screen';

/** An order opened from its requisition: back returns to the requisition. */
const RequisitionOrder = () => {
  const { requisitionId } = useParams<{ requisitionId: string }>();
  const { storeId } = useStore();
  return <OrderDetailScreen backTo={StoresPaths.requisition(storeId, requisitionId)} />;
};

/** A store → Requisitions. Owns every route under StoresPaths.requisitionsPattern. */
export const RequisitionsPage = () => {
  const { storeId } = useStore();
  return (
    <ListDetailFeature
      basePath={StoresPaths.requisitions(storeId)}
      list={RequisitionsListScreen}
      routes={[
        { path: StoresPaths.requisitionOrderPattern, component: RequisitionOrder },
        { path: StoresPaths.requisitionPattern, component: RequisitionDetailScreen },
      ]}
    />
  );
};
