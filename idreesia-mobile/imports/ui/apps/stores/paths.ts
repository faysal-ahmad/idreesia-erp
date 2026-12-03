import { ModulePaths } from 'meteor/idreesia-common/constants';

const base = ModulePaths.stores;
const store = (storeId: string) => `${base}/${storeId}`;
const storePattern = `${base}/:physicalStoreId`;

/**
 * Every store page lives under its store (/stores/:physicalStoreId/...), so
 * the store chosen on the Apps tab carries through to each screen.
 */
export const StoresPaths = {
  requisitionsPattern: `${storePattern}/requisitions`,
  requisitions: (storeId: string) => `${store(storeId)}/requisitions`,
  requisitionPattern: `${storePattern}/requisitions/:id`,
  requisition: (storeId: string, id: string) => `${store(storeId)}/requisitions/${id}`,
  requisitionOrderPattern: `${storePattern}/requisitions/:requisitionId/orders/:id`,
  requisitionOrder: (storeId: string, requisitionId: string, id: string) =>
    `${store(storeId)}/requisitions/${requisitionId}/orders/${id}`,

  ordersPattern: `${storePattern}/orders`,
  orders: (storeId: string) => `${store(storeId)}/orders`,
  orderPattern: `${storePattern}/orders/:id`,
  order: (storeId: string, id: string) => `${store(storeId)}/orders/${id}`,
  receivePattern: `${storePattern}/orders/:id/receive`,
  receive: (storeId: string, orderId: string) => `${store(storeId)}/orders/${orderId}/receive`,

  receiptsPattern: `${storePattern}/receipts`,
  receipts: (storeId: string) => `${store(storeId)}/receipts`,
  receiptPattern: `${storePattern}/receipts/:id`,
  receipt: (storeId: string, id: string) => `${store(storeId)}/receipts/${id}`,
};
