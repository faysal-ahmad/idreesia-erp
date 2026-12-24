import React, { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { SyncOutlined } from '@ant-design/icons';
import { Alert, Button, Pagination, Select, Space, Spin, Table, Tag, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { ChatGroupsUsageQuery } from 'meteor/idreesia-common/types/client-operations';
import { usePageHelp } from '/imports/ui/modules/common/page-help';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import ChatGroupsHelp from './chat-groups-help';
import { CHAT_GROUPS_USAGE } from './gql';

type Row = NonNullable<ChatGroupsUsageQuery['chatGroupsUsage']>[number];

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  ACTIVE: { label: 'Active', color: 'green' },
  DISCUSSIONS_OFF: { label: 'Discussions off', color: 'default' },
  NOT_IN_ENVIRONMENT: { label: 'Not in this environment', color: 'orange' },
  MISSING_IN_CHAT: { label: 'Missing in chat', color: 'red' },
};

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All groups' },
  ...Object.entries(STATUS_LABELS).map(([value, { label }]) => ({ value, label })),
];

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unit]}`;
};

const formatDate = (value?: string | null) =>
  value ? dayjs(value).format('DD MMM YYYY') : null;

const muted = (text = '—') => <span style={{ color: '#98a2b3' }}>{text}</span>;

const notReadable = () => (
  <Tooltip title="This ERP's chat account is not a member of this group, so the size of its files can't be read.">
    {muted('n/a')}
  </Tooltip>
);

const compareNumbers = (a?: number | null, b?: number | null) => (a ?? -1) - (b ?? -1);
const compareText = (a?: string | null, b?: string | null) => (a ?? '').localeCompare(b ?? '');

// Sorting covers the whole list, not just the page shown, so it is done here
// rather than by the table.
const COMPARATORS: Record<string, (a: Row, b: Row) => number> = {
  name: (a, b) => compareText(a.name, b.name),
  committee: (a, b) => compareText(a.committeeName, b.committeeName),
  memberCount: (a, b) => compareNumbers(a.memberCount, b.memberCount),
  fileBytes: (a, b) => compareNumbers(a.fileBytes, b.fileBytes),
  createdAt: (a, b) => compareText(a.createdAt, b.createdAt),
};

type SortOrder = 'ascend' | 'descend' | null;

/**
 * Admin → Configuration → Chat Groups. Every private group on the shared chat
 * server, the committee here that uses it, and how much data it holds.
 * Read only.
 */
const ChatGroupsList = () => {
  useBreadcrumbs(['Admin', 'Configuration', 'Chat Groups']);
  usePageHelp(<ChatGroupsHelp />);

  const { containerRef, scrollY } = useListScrollY();
  const [status, setStatus] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState<{ key: string; order: SortOrder }>({
    key: 'fileBytes',
    order: 'descend',
  });
  const { data, loading, error, refetch } = useQuery(CHAT_GROUPS_USAGE, {
    fetchPolicy: 'network-only',
    notifyOnNetworkStatusChange: true,
  });

  const allRows = useMemo(() => (data?.chatGroupsUsage ?? []) as Row[], [data]);
  const rows = useMemo(() => {
    const filtered = status ? allRows.filter(row => row.status === status) : allRows;
    const compare = sort.order ? COMPARATORS[sort.key] : undefined;
    if (!compare) return filtered;
    const sorted = [...filtered].sort(compare);
    return sort.order === 'descend' ? sorted.reverse() : sorted;
  }, [allRows, status, sort]);

  const totalBytes = useMemo(
    () => rows.reduce((sum, row) => sum + (row.fileBytes ?? 0), 0),
    [rows]
  );

  const pageRows = rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  const handleRefresh = () => {
    refetch().then(() => {
      message.success('Data Reloaded', 2);
    });
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPageIndex(0);
  };

  const handlePaginationChange = (page: number, size?: number) => {
    setPageIndex(page - 1);
    if (size) setPageSize(size);
  };

  const handleTableChange = (
    _pagination: unknown,
    _filters: unknown,
    sorter: { columnKey?: React.Key; order?: SortOrder } | unknown
  ) => {
    const { columnKey, order } = (Array.isArray(sorter) ? sorter[0] : sorter) as {
      columnKey?: React.Key;
      order?: SortOrder;
    };
    setSort({ key: String(columnKey ?? ''), order: order ?? null });
    setPageIndex(0);
  };

  const sortOrderOf = (key: string) => (sort.key === key ? sort.order : null);

  const columns = [
    {
      title: 'Chat Group',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      sorter: true,
      sortOrder: sortOrderOf('name'),
    },
    {
      title: 'Committee',
      key: 'committee',
      ellipsis: true,
      render: (_: unknown, row: Row) =>
        row.committeeName ? (
          <>
            {row.committeeName}
            {row.locationName ? (
              <div style={{ color: '#667085', fontSize: 12 }}>{row.locationName}</div>
            ) : null}
          </>
        ) : (
          muted()
        ),
      sorter: true,
      sortOrder: sortOrderOf('committee'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 190,
      render: (value: string, row: Row) => (
        <Space size={4} wrap>
          <Tag color={STATUS_LABELS[value]?.color}>{STATUS_LABELS[value]?.label ?? value}</Tag>
          {row.archived && value !== 'DISCUSSIONS_OFF' ? <Tag>Archived</Tag> : null}
        </Space>
      ),
    },
    {
      title: 'Members',
      dataIndex: 'memberCount',
      key: 'memberCount',
      width: 100,
      align: 'right' as const,
      render: (value?: number | null) => value ?? muted(),
      sorter: true,
      sortOrder: sortOrderOf('memberCount'),
    },
    {
      title: 'File Size',
      dataIndex: 'fileBytes',
      key: 'fileBytes',
      width: 110,
      align: 'right' as const,
      render: (value: number | null | undefined, row: Row) => {
        if (value === null || value === undefined) {
          return row.status === 'MISSING_IN_CHAT' ? muted() : notReadable();
        }
        return formatBytes(value);
      },
      sorter: true,
      sortOrder: sortOrderOf('fileBytes'),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      render: (value?: string | null) => formatDate(value) ?? muted(),
      sorter: true,
      sortOrder: sortOrderOf('createdAt'),
    },
  ];

  const header = () => (
    <div className="list-table-header">
      <Space size={12}>
        <span style={{ color: '#344054' }}>
          {rows.length} group{rows.length === 1 ? '' : 's'} · {formatBytes(totalBytes)} of files
        </span>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Select
            value={status}
            options={STATUS_FILTER_OPTIONS}
            onChange={handleStatusChange}
            style={{ width: 220 }}
          />
          <Button icon={<SyncOutlined />} onClick={handleRefresh} title="Reload Data" />
        </Space>
      </div>
    </div>
  );

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="list-container" ref={containerRef}>
      {error ? (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 12 }}
          message="The chat groups could not be loaded."
          description={error.message}
        />
      ) : null}
      <Table
        className="list-table"
        rowKey="chatGroupId"
        dataSource={pageRows}
        columns={columns}
        loading={loading}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        onChange={handleTableChange}
        title={header}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total: number, range: [number, number]) =>
              `${range[0]}-${range[1]} of ${total} groups`
            }
            onChange={handlePaginationChange}
            onShowSizeChange={handlePaginationChange}
            total={rows.length}
          />
        )}
      />
    </div>
  );
};

export default ChatGroupsList;
