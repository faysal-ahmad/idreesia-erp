import React, { useCallback, type MutableRefObject } from 'react';
import { type RouteComponentProps } from 'react-router';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { useMask } from '@react-input/mask';
import { SyncOutlined } from '@ant-design/icons';
import { Alert, Button, Checkbox, Pagination, Space, Spin, Table, type InputRef } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { PeghamTokenStatus } from 'meteor/idreesia-common/constants/correspondence';
import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { PagedCorrespondencePeghamTokensQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import SearchBox from '../common/search-box';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import { formatDateTime, PeghamTokenStatusTag } from '../conversations/display';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import { PAGED_CORRESPONDENCE_PEGHAM_TOKENS } from './gql';
import TokenActions from './token-actions';

type TokenRow = NonNullable<
  NonNullable<PagedCorrespondencePeghamTokensQuery['pagedCorrespondencePeghamTokens']>['data']
>[number];

const PARAM_NAMES = ['searchText', 'showPending', 'showEnded', 'pageIndex', 'pageSize'];

/** The numbers given to people with a response, latest first. */
const PeghamTokensList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.peghamTokens]);
  const { queryParams } = useQueryParams({ history, location, paramNames: PARAM_NAMES });
  const searchText = String(queryParams.searchText ?? '');
  // Both are shown unless turned off.
  const showPending = queryParams.showPending !== 'false';
  const showEnded = queryParams.showEnded !== 'false';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  // Replaces the URL, so that going back doesn't go through everything typed.
  const setParams = (changes: Record<string, string | number | boolean>) => {
    const { pathname, search } = history.location;
    const params = new URLSearchParams(search);
    Object.entries({ pageIndex: 0, ...changes }).forEach(([name, value]) =>
      params.set(name, String(value))
    );
    history.replace(`${pathname}?${params.toString()}`);
  };

  const maskRef = useMask({
    mask: '____-__-____',
    replacement: { _: /\d/ },
  }) as MutableRefObject<HTMLInputElement | null>;
  const maskInput = useCallback(
    (input: InputRef | null) => {
      maskRef.current = input?.input ?? null;
    },
    [maskRef]
  );

  const { containerRef, scrollY } = useListScrollY();
  const { canManagePeghamTokens, canViewConversations } = useCorrespondenceAccess();
  const { data, previousData, loading, error, refetch } = useQuery(
    PAGED_CORRESPONDENCE_PEGHAM_TOKENS,
    {
      variables: {
        showPending,
        showEnded,
        searchText: searchText || null,
        pageIndex: String(pageIndex),
        pageSize: String(pageSize),
      },
      fetchPolicy: 'cache-and-network',
    }
  );
  // While searching, the previous rows stay, and with them the search box and its focus.
  const page = (data ?? (loading ? previousData : undefined))?.pagedCorrespondencePeghamTokens;
  const tokens = page?.data ?? [];

  const handleEnded = (isDone: boolean) => {
    // It leaves the list, and if it was the last one of a page, leaves that empty.
    if (isDone && !showEnded && tokens.length === 1 && pageIndex > 0) {
      setParams({ pageIndex: pageIndex - 1 });
    }
    // A failure shows through the query's own error.
    refetch().catch(() => undefined);
  };

  const columns = [
    { title: 'Token', dataIndex: 'tokenNumber', key: 'tokenNumber', width: 140 },
    {
      title: 'Conversation',
      key: 'conversation',
      width: 160,
      render: (_t: unknown, { conversationId, conversationNumber }: TokenRow) =>
        canViewConversations ? (
          <Link
            to={{
              pathname: paths.conversationPath(conversationId),
              state: { listSearch: location.search, isFromPeghamTokens: true },
            }}
          >
            {conversationNumber}
          </Link>
        ) : (
          conversationNumber
        ),
    },
    {
      title: 'Person',
      key: 'person',
      render: (_t: unknown, { personId, personName }: TokenRow) =>
        canViewConversations ? (
          <Link to={paths.personPath(personId)}>
            <bdi>{personName}</bdi>
          </Link>
        ) : (
          <bdi>{personName}</bdi>
        ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 110,
      render: (_t: unknown, record: TokenRow) => <PeghamTokenStatusTag value={record.status} />,
    },
    {
      title: 'Assigned',
      key: 'createdAt',
      width: 190,
      render: (_t: unknown, record: TokenRow) => formatDateTime(record.createdAt),
    },
    { title: 'Assigned By', dataIndex: 'createdByName', key: 'createdByName' },
    {
      title: 'Closed / Cancelled',
      key: 'endedAt',
      width: 190,
      render: (_t: unknown, record: TokenRow) => formatDateTime(record.endedAt),
    },
    { title: 'Closed / Cancelled By', dataIndex: 'endedByName', key: 'endedByName' },
    ...(canManagePeghamTokens
      ? [
          {
            key: 'action',
            width: 80,
            render: (_t: unknown, record: TokenRow) =>
              record.status === PeghamTokenStatus.PENDING ? (
                <div className="list-actions-column">
                  <TokenActions token={record} onEnded={handleEnded} />
                </div>
              ) : null,
          },
        ]
      : []),
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={16} wrap>
        <SearchBox
          value={searchText}
          loading={loading}
          placeholder="Token, such as 2027-01-0001"
          onSearch={value => setParams({ searchText: value })}
          inputRef={maskInput}
        />
        <Checkbox
          checked={showPending}
          onChange={event => setParams({ showPending: event.target.checked })}
        >
          Show Pending
        </Checkbox>
        <Checkbox
          checked={showEnded}
          onChange={event => setParams({ showEnded: event.target.checked })}
        >
          Show Closed and Cancelled
        </Checkbox>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Button
            icon={<SyncOutlined />}
            title="Reload Data"
            onClick={() =>
              refetch()
                .then(() => message.success('Data Reloaded', 2))
                .catch(() => undefined)
            }
          />
        </Space>
      </div>
    </div>
  );

  if (loading && !page) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="list-container" ref={containerRef}>
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Table
        className="list-table"
        rowKey="_id"
        dataSource={tokens}
        columns={columns}
        title={getTableHeader}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'No tokens' }}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            onChange={(pageNumber, size) => setParams({ pageIndex: pageNumber - 1, pageSize: size })}
            total={page?.totalResults ?? 0}
          />
        )}
      />
    </div>
  );
};

export default PeghamTokensList;
