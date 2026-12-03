import React from 'react';
import { List } from 'antd-mobile';
import { useQuery } from '@apollo/client/react';

import { PagedList } from '../../../components';
import { usePagedQuery } from '../../../hooks';
import { Page } from '../../../layout';
import { useHistory, useParams } from '../../../router';
import { AppsPaths } from '../../paths';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import { DocumentPage } from '../../purchasing/components/document-page';
import { LinesCard } from '../../purchasing/components/lines-card';
import { useListControls } from '../../purchasing/components/list-controls';
import { StatusTag } from '../../purchasing/components/status-tag';
import { formatDate, formatQuantity, RECEIPT_STATUSES } from '../../purchasing/format';
import { MOBILE_STORES_PAGED_RECEIPTS, MOBILE_STORES_RECEIPT_BY_ID } from '../gql';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';

/** A store → Receipts: the goods received into the store. */
export const ReceiptsListScreen = () => {
  const history = useHistory();
  const { storeId, storeName } = useStore();
  const controls = useListControls({ statuses: RECEIPT_STATUSES, placeholder: 'Receipt or delivery note number' });

  const paged = usePagedQuery(MOBILE_STORES_PAGED_RECEIPTS, {
    filter: { physicalStoreId: storeId, search: controls.search, status: controls.status },
    toVariables: (filter, paging) => ({
      ...filter,
      pageIndex: Number(paging.pageIndex),
      pageSize: Number(paging.pageSize),
    }),
    getPage: data => data.pagedStoreReceipts,
    getKey: receipt => receipt._id,
  });

  return (
    <Page
      backTo={AppsPaths.apps}
      right={<div className="page-nav-actions">{controls.filterAction}</div>}
      title={storeName}
    >
      {controls.toolbar}
      <PagedList
        emptyTitle="No receipts found"
        getKey={receipt => receipt._id ?? ''}
        itemsLabel="receipts"
        paged={paged}
        renderItem={receipt => (
          <List.Item
            arrowIcon
            description={[receipt.orderNumber, formatDate(receipt.receivedDate)].filter(Boolean).join(' · ')}
            extra={<StatusTag status={receipt.status} />}
            onClick={() => receipt._id && history.push(StoresPaths.receipt(storeId, receipt._id))}
          >
            {receipt.number}
          </List.Item>
        )}
      />
    </Page>
  );
};

/** A store → a goods receipt. Read-only. */
export const ReceiptDetailScreen = () => {
  const { id } = useParams<{ id: string }>();
  const { storeId } = useStore();
  const { data, loading, error, refetch } = useQuery(MOBILE_STORES_RECEIPT_BY_ID, {
    variables: { physicalStoreId: storeId, _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const receipt = data?.storeReceiptById;

  return (
    <DocumentPage
      backTo={StoresPaths.receipts(storeId)}
      error={error}
      found={Boolean(receipt)}
      loading={loading}
      notFoundTitle="Receipt not found"
      refetch={() => refetch()}
      title="Goods receipt"
    >
      {receipt && (
        <>
          <DetailSummary eyebrow={receipt.number} tag={<StatusTag status={receipt.status} />} title={receipt.orderNumber} />
          <DetailFields
            fields={[
              { label: 'Received on', value: formatDate(receipt.receivedDate) },
              { label: 'Received by', value: receipt.receivedByPerson?.sharedData?.name },
              { label: 'Delivery note', value: receipt.deliveryNoteNo },
              { label: 'Notes', value: receipt.notes },
              { label: 'Voided because', value: receipt.status === 'voided' ? receipt.voidReason : null },
            ]}
          />
          <LinesCard
            rows={(receipt.lines ?? []).map((line, index) => ({
              key: line?._id ?? String(index),
              title: line?.description,
              detail: [
                `Received ${formatQuantity(line?.receivedQuantity)} ${line?.unit ?? ''}`.trim(),
                line?.rejectedQuantity ? `rejected ${formatQuantity(line.rejectedQuantity)}` : null,
                line?.remarks,
              ]
                .filter(Boolean)
                .join(' · '),
            }))}
            title="Goods received"
          />
        </>
      )}
    </DocumentPage>
  );
};
