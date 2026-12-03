import React from 'react';

import { ListDetailFeature } from '../../purchasing/components/list-detail-feature';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';
import { ReceiptDetailScreen, ReceiptsListScreen } from './receipts-screens';

/** A store → Receipts. Owns every route under StoresPaths.receiptsPattern. */
export const ReceiptsPage = () => {
  const { storeId } = useStore();
  return (
    <ListDetailFeature
      basePath={StoresPaths.receipts(storeId)}
      list={ReceiptsListScreen}
      routes={[{ path: StoresPaths.receiptPattern, component: ReceiptDetailScreen }]}
    />
  );
};
