import React from 'react';
import { List } from 'antd-mobile';

import { PagedList } from '../../../components';
import { usePagedQuery } from '../../../hooks';
import { Page } from '../../../layout';
import { useHistory } from '../../../router';
import { AppsPaths } from '../../paths';
import { useListControls } from '../../purchasing/components/list-controls';
import { StatusTag } from '../../purchasing/components/status-tag';
import { formatDate } from '../../purchasing/format';
import { OPEN, requisitionStatusVariables, STORE_REQUISITION_FILTERS } from '../filters';
import { MOBILE_STORES_PAGED_REQUISITIONS } from '../gql';
import { StoresPaths } from '../paths';
import { useStore } from '../store-context';

/** A store → Requisitions: what the store has asked Purchasing for, open ones first. */
export const RequisitionsListScreen = () => {
  const history = useHistory();
  const { storeId, storeName } = useStore();
  const controls = useListControls({
    statuses: STORE_REQUISITION_FILTERS,
    initialStatus: OPEN,
    placeholder: 'Number or title',
  });

  const paged = usePagedQuery(MOBILE_STORES_PAGED_REQUISITIONS, {
    filter: { physicalStoreId: storeId, search: controls.search, status: controls.status },
    toVariables: ({ status, ...filter }, paging) => ({
      ...filter,
      ...requisitionStatusVariables(status),
      pageIndex: Number(paging.pageIndex),
      pageSize: Number(paging.pageSize),
    }),
    getPage: data => data.pagedStoreRequisitions,
    getKey: requisition => requisition._id,
  });

  return (
    <Page
      backTo={AppsPaths.apps}
      right={<div className="page-nav-actions">{controls.filterAction}</div>}
      title={storeName}
    >
      {controls.toolbar}
      <PagedList
        emptyTitle="No requisitions found"
        getKey={requisition => requisition._id ?? ''}
        itemsLabel="requisitions"
        paged={paged}
        renderItem={requisition => (
          <List.Item
            arrowIcon
            description={[
              requisition.number,
              requisition.requestedByPerson?.sharedData?.name,
              requisition.neededBy ? `Needed by ${formatDate(requisition.neededBy)}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
            extra={<StatusTag status={requisition.status} />}
            onClick={() => requisition._id && history.push(StoresPaths.requisition(storeId, requisition._id))}
          >
            {requisition.title ?? requisition.number}
          </List.Item>
        )}
      />
    </Page>
  );
};
