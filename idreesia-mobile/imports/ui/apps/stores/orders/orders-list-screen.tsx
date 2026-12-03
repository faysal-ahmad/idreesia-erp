import React from 'react';
import { List, Tag } from 'antd-mobile';

import { PagedList } from '../../../components';
import { usePagedQuery } from '../../../hooks';
import { Page } from '../../../layout';
import { useHistory } from '../../../router';
import { AppsPaths } from '../../paths';
import { useListControls } from '../../purchasing/components/list-controls';
import { StatusTag } from '../../purchasing/components/status-tag';
import { formatDate, RECEIVABLE_ORDER_STATUSES, toDate } from '../../purchasing/format';
import { AWAITING_DELIVERY, orderStatusesVariable, STORE_ORDER_FILTERS } from '../filters';
import { MOBILE_STORES_PAGED_ORDERS } from '../gql';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';

export const isLate = (status?: string | null, expected?: string | null) => {
  const date = toDate(expected);
  return Boolean(
    RECEIVABLE_ORDER_STATUSES.includes(status ?? '') && date && date.getTime() < new Date().setHours(0, 0, 0, 0)
  );
};

/** A store → Orders: the purchase orders made from its requisitions, awaiting delivery first. */
export const OrdersListScreen = () => {
  const history = useHistory();
  const { storeId, storeName } = useStore();
  const controls = useListControls({
    statuses: STORE_ORDER_FILTERS,
    initialStatus: AWAITING_DELIVERY,
    placeholder: 'Order number',
  });

  const paged = usePagedQuery(MOBILE_STORES_PAGED_ORDERS, {
    filter: { physicalStoreId: storeId, search: controls.search, status: controls.status },
    toVariables: ({ status, ...filter }, paging) => ({
      ...filter,
      statuses: orderStatusesVariable(status),
      pageIndex: Number(paging.pageIndex),
      pageSize: Number(paging.pageSize),
    }),
    getPage: data => data.pagedStoreOrders,
    getKey: order => order._id,
  });

  return (
    <Page
      backTo={AppsPaths.apps}
      right={<div className="page-nav-actions">{controls.filterAction}</div>}
      title={storeName}
    >
      {controls.toolbar}
      <PagedList
        emptyDescription="Orders Purchasing makes from this store's requisitions appear here once approved."
        emptyTitle="No purchase orders found"
        getKey={order => order._id ?? ''}
        itemsLabel="purchase orders"
        paged={paged}
        renderItem={order => (
          <List.Item
            arrowIcon
            description={[
              order.number,
              order.requisitionNumber,
              order.expectedDeliveryDate ? `Expected ${formatDate(order.expectedDeliveryDate)}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
            extra={
              <div className="purchasing-row-tags">
                {isLate(order.status, order.expectedDeliveryDate) && (
                  <Tag color="danger" fill="outline">
                    Late
                  </Tag>
                )}
                <StatusTag status={order.status} />
              </div>
            }
            onClick={() => order._id && history.push(StoresPaths.order(storeId, order._id))}
          >
            {order.vendorName ?? order.number}
          </List.Item>
        )}
      />
    </Page>
  );
};
