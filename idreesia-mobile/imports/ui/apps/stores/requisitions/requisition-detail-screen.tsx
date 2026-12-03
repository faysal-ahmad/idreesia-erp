import React from 'react';
import { List } from 'antd-mobile';
import { useQuery } from '@apollo/client/react';

import { useHistory, useParams } from '../../../router';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import { DocumentPage } from '../../purchasing/components/document-page';
import { LinesCard } from '../../purchasing/components/lines-card';
import { StatusTag } from '../../purchasing/components/status-tag';
import { formatDate, formatQuantity } from '../../purchasing/format';
import { MOBILE_STORES_REQUISITION_BY_ID, MOBILE_STORES_REQUISITION_ORDERS } from '../gql';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';

/** A store → a requisition: what was asked for, and the purchase orders made from it. Read-only. */
export const RequisitionDetailScreen = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { storeId } = useStore();

  const { data, loading, error, refetch } = useQuery(MOBILE_STORES_REQUISITION_BY_ID, {
    variables: { physicalStoreId: storeId, _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const { data: ordersData, refetch: refetchOrders } = useQuery(MOBILE_STORES_REQUISITION_ORDERS, {
    variables: { physicalStoreId: storeId, requisitionId: id },
    fetchPolicy: 'cache-and-network',
  });
  const requisition = data?.storeRequisitionById;
  const orders = (ordersData?.storeOrdersByRequisition ?? []).filter(
    (order): order is NonNullable<typeof order> & { _id: string } => !!order?._id
  );

  return (
    <DocumentPage
      backTo={StoresPaths.requisitions(storeId)}
      error={error}
      found={Boolean(requisition)}
      loading={loading}
      notFoundTitle="Requisition not found"
      refetch={() => Promise.all([refetch(), refetchOrders()])}
      title="Requisition"
    >
      {requisition && (
        <>
          <DetailSummary
            eyebrow={requisition.number}
            tag={<StatusTag status={requisition.status} />}
            title={requisition.title}
          />
          <DetailFields
            fields={[
              { label: 'Requested by', value: requisition.requestedByPerson?.sharedData?.name },
              { label: 'Needed by', value: formatDate(requisition.neededBy) },
              { label: 'Purpose', value: requisition.purpose },
              {
                label: 'Rejected because',
                value: requisition.status === 'rejected' ? requisition.rejectionReason : null,
              },
            ]}
          />
          <LinesCard
            rows={(requisition.lines ?? []).map((line, index) => ({
              key: line?._id ?? String(index),
              title: line?.description,
              detail: `${formatQuantity(line?.quantity)} ${line?.unit ?? ''}`.trim(),
            }))}
            title="Items"
          />
          {orders.length > 0 && (
            <List header="Purchase orders" mode="card">
              {orders.map(order => (
                <List.Item
                  key={order._id}
                  arrowIcon
                  description={[
                    order.number,
                    order.expectedDeliveryDate ? `Expected ${formatDate(order.expectedDeliveryDate)}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  extra={<StatusTag status={order.status} />}
                  onClick={() => history.push(StoresPaths.requisitionOrder(storeId, id, order._id))}
                >
                  {order.vendorName ?? order.number}
                </List.Item>
              ))}
            </List>
          )}
        </>
      )}
    </DocumentPage>
  );
};
