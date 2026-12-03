import React from 'react';
import { Button } from 'antd-mobile';
import { useQuery } from '@apollo/client/react';
import { Permissions } from 'meteor/idreesia-common/constants';

import { useHistory, useParams } from '../../../router';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import { DocumentPage } from '../../purchasing/components/document-page';
import { LinesCard } from '../../purchasing/components/lines-card';
import { StatusTag } from '../../purchasing/components/status-tag';
import { formatDate, formatQuantity, RECEIVABLE_ORDER_STATUSES } from '../../purchasing/format';
import { MOBILE_STORES_ORDER_BY_ID } from '../gql';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';

interface Props {
  /** Where the back arrow goes: the screen the order was opened from. */
  backTo?: string;
}

/**
 * A store → a purchase order: what is coming and how much has arrived (no
 * prices). People who receive goods for the store can start a receipt here.
 */
export const OrderDetailScreen = ({ backTo }: Props) => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { storeId, can } = useStore();

  const { data, loading, error, refetch } = useQuery(MOBILE_STORES_ORDER_BY_ID, {
    variables: { physicalStoreId: storeId, _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const order = data?.storeOrderById;
  const status = order?.status ?? '';

  const footer =
    RECEIVABLE_ORDER_STATUSES.includes(status) && can(Permissions.IN_MANAGE_RECEIPTS) ? (
      <Button block color="primary" onClick={() => history.push(StoresPaths.receive(storeId, id))}>
        Receive goods
      </Button>
    ) : undefined;

  return (
    <DocumentPage
      backTo={backTo ?? StoresPaths.orders(storeId)}
      error={error}
      footer={footer}
      found={Boolean(order)}
      loading={loading}
      notFoundTitle="Purchase order not found"
      refetch={() => refetch()}
      title="Purchase order"
    >
      {order && (
        <>
          <DetailSummary eyebrow={order.number} tag={<StatusTag status={order.status} />} title={order.vendorName} />
          <DetailFields
            fields={[
              { label: 'Requisition', value: order.requisitionNumber },
              { label: 'Order date', value: formatDate(order.orderDate) },
              { label: 'Expected delivery', value: formatDate(order.expectedDeliveryDate) },
            ]}
          />
          <LinesCard
            rows={(order.lines ?? []).map((line, index) => ({
              key: line?._id ?? String(index),
              title: line?.description,
              detail: [
                `Ordered ${formatQuantity(line?.quantity)} ${line?.unit ?? ''}`.trim(),
                `received ${formatQuantity(line?.receivedQuantity ?? 0)}`,
              ].join(' · '),
            }))}
            title="Items"
          />
        </>
      )}
    </DocumentPage>
  );
};
