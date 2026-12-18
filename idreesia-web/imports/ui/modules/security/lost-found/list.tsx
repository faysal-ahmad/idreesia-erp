import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  DatePicker,
  Flex,
  Form,
  Input,
  Pagination,
  Popover,
  Select,
  Space,
  Spin,
  Table,
  Tag,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  SECURITY_LOST_FOUND_KINDS,
  SECURITY_LOST_FOUND_STATUSES,
  SecurityLostFoundKindNames,
  SecurityLostFoundStatus,
  SecurityLostFoundStatusNames,
  type SecurityLostFoundKindValue,
  type SecurityLostFoundStatusValue,
} from 'meteor/idreesia-common/constants/security';
import type { PagedSecurityLostFoundItemsQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import LostFoundHelp from './list-help';
import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import { PAGED_SECURITY_LOST_FOUND_ITEMS } from './gql';
import LostFoundItemModal from './item-modal';
import {
  LostFoundKindTag,
  LostFoundStatusTag,
  formatLostFoundTime,
  lostFoundPlace,
  useSecurityLostFoundAccess,
} from './lost-found-display';

type ItemRow = NonNullable<
  NonNullable<NonNullable<PagedSecurityLostFoundItemsQuery['pagedSecurityLostFoundItems']>['data']>[number]
>;

interface FilterFormValues {
  kind?: string;
  status?: string;
  eventId?: string;
  areaId?: string;
  text?: string;
  dates?: [Dayjs | null, Dayjs | null] | null;
}

const PARAM_NAMES = ['kind', 'status', 'eventId', 'areaId', 'text', 'from', 'to', 'pageIndex', 'pageSize'];

// Open or matched: still to be returned.
const PENDING = 'pending';
const DATE_PARAM = 'YYYY-MM-DD';

const CLEARED = { kind: '', status: 'all', eventId: '', areaId: '', text: '', from: '', to: '' };

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const statusLabel = (status: string) =>
  status === PENDING
    ? 'Not returned'
    : SecurityLostFoundStatusNames[status as SecurityLostFoundStatusValue] ?? status;

const toDateParam = (value?: Dayjs | null) => (value ? value.format(DATE_PARAM) : '');
const fromDateParam = (value: string) => (value ? dayjs(value, DATE_PARAM) : null);
const toDateVariable = (value: string) =>
  value ? String(dayjs(value, DATE_PARAM).startOf('day').valueOf()) : null;

/** Incidents & Quality → Lost & Found: what was lost, what was found, and what went back. */
const LostFoundList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Lost & Found']);
  usePageHelp(<LostFoundHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManage } = useSecurityLostFoundAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: PENDING },
  });
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS);
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);

  const param = (name: string) => String(queryParams[name] ?? '');
  const kind = param('kind');
  const status = param('status');
  const eventId = param('eventId');
  const areaId = param('areaId');
  const text = param('text');
  const from = param('from');
  const to = param('to');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  let statuses: string[] | null = null;
  if (status === PENDING) statuses = [SecurityLostFoundStatus.OPEN, SecurityLostFoundStatus.MATCHED];
  else if (status && status !== 'all') statuses = [status];

  const { data, loading, refetch } = useQuery(PAGED_SECURITY_LOST_FOUND_ITEMS, {
    variables: {
      kind: kind || null,
      statuses,
      eventId: eventId || null,
      areaId: areaId || null,
      text: text || null,
      occurredFrom: toDateVariable(from),
      occurredTo: toDateVariable(to),
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const areas = (areasData?.allSecurityAreas ?? []).filter(area => area?._id);
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));
  const rows = (data?.pagedSecurityLostFoundItems?.data ?? []).filter(
    (row): row is ItemRow => !!row?._id
  );
  const nameOf = (list: Array<{ _id?: string | null; name?: string | null } | null>, id: string) =>
    list.find(item => item?._id === id)?.name ?? id;

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({ key: 'status', label: `Status: ${statusLabel(status)}`, clear: { status: 'all' } });
  }
  if (kind) {
    chips.push({
      key: 'kind',
      label: `Item: ${SecurityLostFoundKindNames[kind as SecurityLostFoundKindValue] ?? kind}`,
      clear: { kind: '' },
    });
  }
  if (eventId) {
    chips.push({ key: 'eventId', label: `Event: ${nameOf(events, eventId)}`, clear: { eventId: '' } });
  }
  if (areaId) {
    chips.push({ key: 'areaId', label: `Area: ${nameOf(areas, areaId)}`, clear: { areaId: '' } });
  }
  if (text) chips.push({ key: 'text', label: `Text: ${text}`, clear: { text: '' } });
  if (from || to) {
    const label = [from ? dayjs(from).format('DD MMM YYYY') : '…', to ? dayjs(to).format('DD MMM YYYY') : '…'].join(' – ');
    chips.push({ key: 'dates', label: `When: ${label}`, clear: { from: '', to: '' } });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        kind: kind || undefined,
        status: status || 'all',
        eventId: eventId || undefined,
        areaId: areaId || undefined,
        text: text || undefined,
        dates: from || to ? [fromDateParam(from), fromDateParam(to)] : null,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      kind: values.kind || '',
      status: values.status || 'all',
      eventId: values.eventId || '',
      areaId: values.areaId || '',
      text: values.text?.trim() || '',
      from: toDateParam(values.dates?.[0]),
      to: toDateParam(values.dates?.[1]),
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Item',
      key: 'itemNo',
      width: 160,
      render: (_t: unknown, record: ItemRow) => (
        <Link to={paths.lostFoundItemPath(record._id as string)}>{record.itemNo}</Link>
      ),
    },
    {
      title: 'Lost / Found',
      key: 'kind',
      width: 110,
      render: (_t: unknown, record: ItemRow) => <LostFoundKindTag value={record.kind} />,
    },
    {
      title: 'Description',
      key: 'description',
      ellipsis: true,
      render: (_t: unknown, record: ItemRow) => record.description,
    },
    {
      title: 'When',
      key: 'occurredAt',
      width: 180,
      render: (_t: unknown, record: ItemRow) => formatLostFoundTime(record.occurredAt),
    },
    {
      title: 'Where',
      key: 'where',
      width: 200,
      render: (_t: unknown, record: ItemRow) => lostFoundPlace(record) || '-',
    },
    {
      title: 'Contact',
      key: 'contact',
      width: 170,
      render: (_t: unknown, record: ItemRow) =>
        [record.contactName, record.contactPhone].filter(Boolean).join(', ') || '-',
    },
    {
      title: 'Status',
      key: 'status',
      width: 130,
      render: (_t: unknown, record: ItemRow) => <LostFoundStatusTag value={record.status} />,
    },
  ];

  const selectOptions = (list: Array<{ _id?: string | null; name?: string | null } | null>) =>
    list.map(item => ({ value: item?._id as string, label: item?.name }));

  const filterPanel = (
    <div className="list-filter-panel">
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="text" label="Text" {...formItemLayout}>
          <Input allowClear placeholder="Number, description, contact or location" />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: PENDING, label: 'Not returned' },
              ...SECURITY_LOST_FOUND_STATUSES.map(value => ({
                value,
                label: SecurityLostFoundStatusNames[value],
              })),
            ]}
          />
        </Form.Item>
        <Form.Item name="kind" label="Item" {...formItemLayout}>
          <Select
            allowClear
            options={SECURITY_LOST_FOUND_KINDS.map(value => ({
              value,
              label: SecurityLostFoundKindNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="dates" label="When" {...formItemLayout}>
          <DatePicker.RangePicker format="DD MMM YYYY" allowEmpty={[true, true]} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="eventId" label="Event" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(events)} />
        </Form.Item>
        <Form.Item name="areaId" label="Area" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(areas)} />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0 }}>
          <Flex justify="flex-end">
            <Button type="primary" htmlType="submit">
              Search
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </div>
  );

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManage ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            Record Item
          </Button>
        ) : null}
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Popover
            trigger="click"
            placement="bottomRight"
            open={filterOpen}
            onOpenChange={openFilter}
            content={filterPanel}
          >
            <Badge count={chips.length} size="small" offset={[-2, 2]}>
              <Button icon={<FilterOutlined />}>Filter</Button>
            </Badge>
          </Popover>
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
        {chips.length > 0 ? (
          <Flex wrap="wrap" gap={8} align="center" justify="flex-end" className="list-filter-chips">
            {chips.map(chip => (
              <Tag
                key={chip.key}
                closable
                onClose={event => {
                  event.preventDefault();
                  setPageParams({ pageIndex: 0, ...chip.clear });
                }}
              >
                {chip.label}
              </Tag>
            ))}
            <Button type="link" size="small" onClick={() => setPageParams({ pageIndex: 0, ...CLEARED })}>
              Clear all
            </Button>
          </Flex>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="list-container" ref={containerRef}>
      {loading && !data ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={rows}
          columns={columns}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          footer={() => (
            <Pagination
              current={pageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedSecurityLostFoundItems?.totalResults ?? 0}
            />
          )}
        />
      )}
      <LostFoundItemModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={itemId => history.push(paths.lostFoundItemPath(itemId))}
      />
    </div>
  );
};

export default LostFoundList;
