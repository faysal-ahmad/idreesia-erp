import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, LockOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  Checkbox,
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
  OPEN_SECURITY_INCIDENT_STATUSES,
  SECURITY_INCIDENT_SEVERITIES,
  SECURITY_INCIDENT_STATUSES,
  SecurityIncidentSeverityNames,
  SecurityIncidentStatusNames,
  type SecurityIncidentSeverityValue,
  type SecurityIncidentStatusValue,
} from 'meteor/idreesia-common/constants/security';
import type { PagedSecurityIncidentsQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import ALL_SECURITY_BOOTHS from '/imports/ui/modules/security/setup/security-booths/gql/all-security-booths';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import { PAGED_SECURITY_INCIDENTS } from './gql';
import {
  IncidentSeverityTag,
  IncidentStatusTag,
  formatIncidentDateTime,
  incidentPlace,
  useSecurityIncidentAccess,
} from './incident-display';
import IncidentModal from './incident-modal';
import IncidentsHelp from './list-help';
import { ALL_SECURITY_AREAS, ALL_SECURITY_INCIDENT_CATEGORIES } from './setup-gql';

type IncidentRow = NonNullable<
  NonNullable<NonNullable<PagedSecurityIncidentsQuery['pagedSecurityIncidents']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  categoryId?: string;
  severity?: string;
  eventId?: string;
  boothId?: string;
  areaId?: string;
  text?: string;
  dates?: [Dayjs | null, Dayjs | null] | null;
  overdue?: boolean;
  restricted?: boolean;
}

// personId has no filter field: it comes from links to a person's incidents.
const PARAM_NAMES = [
  'status',
  'categoryId',
  'severity',
  'eventId',
  'boothId',
  'areaId',
  'personId',
  'text',
  'from',
  'to',
  'overdue',
  'restricted',
  'pageIndex',
  'pageSize',
];

// Any status before closed, other than cancelled.
const OPEN = 'open-all';
const DATE_PARAM = 'YYYY-MM-DD';

const CLEARED = {
  status: 'all',
  categoryId: '',
  severity: '',
  eventId: '',
  boothId: '',
  areaId: '',
  personId: '',
  text: '',
  from: '',
  to: '',
  overdue: '',
  restricted: '',
};

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const statusLabel = (status: string) =>
  status === OPEN
    ? 'Not closed'
    : SecurityIncidentStatusNames[status as SecurityIncidentStatusValue] ?? status;

const toDateParam = (value?: Dayjs | null) => (value ? value.format(DATE_PARAM) : '');
const fromDateParam = (value: string) => (value ? dayjs(value, DATE_PARAM) : null);
const toDateVariable = (value: string) =>
  value ? String(dayjs(value, DATE_PARAM).startOf('day').valueOf()) : null;

/** Incidents & Quality → Incidents: everything reported, and where each stands. */
const IncidentsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Incidents']);
  usePageHelp(<IncidentsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canReport, canViewRestricted } = useSecurityIncidentAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: OPEN },
  });
  const { data: categoriesData } = useQuery(ALL_SECURITY_INCIDENT_CATEGORIES);
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS);
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);
  const { data: boothsData } = useQuery(ALL_SECURITY_BOOTHS);

  const param = (name: string) => String(queryParams[name] ?? '');
  const status = param('status');
  const categoryId = param('categoryId');
  const severity = param('severity');
  const eventId = param('eventId');
  const boothId = param('boothId');
  const areaId = param('areaId');
  const personId = param('personId');
  const text = param('text');
  const from = param('from');
  const to = param('to');
  const overdue = param('overdue') === 'true';
  const restricted = param('restricted') === 'true';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  let statuses: string[] | null = null;
  if (status === OPEN) statuses = OPEN_SECURITY_INCIDENT_STATUSES;
  else if (status && status !== 'all') statuses = [status];

  const { data, loading, refetch } = useQuery(PAGED_SECURITY_INCIDENTS, {
    variables: {
      statuses,
      categoryId: categoryId || null,
      severity: severity || null,
      eventId: eventId || null,
      boothId: boothId || null,
      areaId: areaId || null,
      personId: personId || null,
      text: text || null,
      occurredFrom: toDateVariable(from),
      occurredTo: toDateVariable(to),
      overdueActions: overdue || null,
      onlyRestricted: restricted || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const categories = (categoriesData?.allSecurityIncidentCategories ?? []).filter(c => c?._id);
  const areas = (areasData?.allSecurityAreas ?? []).filter(a => a?._id);
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));
  const booths = (boothsData?.allSecurityBooths ?? []).filter(b => b?._id);
  const rows = (data?.pagedSecurityIncidents?.data ?? []).filter(
    (row): row is IncidentRow => !!row?._id
  );

  const nameOf = (list: Array<{ _id?: string | null; name?: string | null } | null>, id: string) =>
    list.find(item => item?._id === id)?.name ?? id;

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({ key: 'status', label: `Status: ${statusLabel(status)}`, clear: { status: 'all' } });
  }
  if (categoryId) {
    chips.push({
      key: 'categoryId',
      label: `Category: ${nameOf(categories, categoryId)}`,
      clear: { categoryId: '' },
    });
  }
  if (severity) {
    chips.push({
      key: 'severity',
      label: `Severity: ${SecurityIncidentSeverityNames[severity as SecurityIncidentSeverityValue] ?? severity}`,
      clear: { severity: '' },
    });
  }
  if (eventId) {
    chips.push({ key: 'eventId', label: `Event: ${nameOf(events, eventId)}`, clear: { eventId: '' } });
  }
  if (boothId) {
    chips.push({ key: 'boothId', label: `Booth: ${nameOf(booths, boothId)}`, clear: { boothId: '' } });
  }
  if (areaId) {
    chips.push({ key: 'areaId', label: `Area: ${nameOf(areas, areaId)}`, clear: { areaId: '' } });
  }
  if (personId) chips.push({ key: 'personId', label: 'Person: Selected', clear: { personId: '' } });
  if (text) chips.push({ key: 'text', label: `Text: ${text}`, clear: { text: '' } });
  if (from || to) {
    const label = [from ? dayjs(from).format('DD MMM YYYY') : '…', to ? dayjs(to).format('DD MMM YYYY') : '…'].join(' – ');
    chips.push({ key: 'dates', label: `Happened: ${label}`, clear: { from: '', to: '' } });
  }
  if (overdue) chips.push({ key: 'overdue', label: 'Overdue actions', clear: { overdue: '' } });
  if (restricted) chips.push({ key: 'restricted', label: 'Restricted only', clear: { restricted: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        categoryId: categoryId || undefined,
        severity: severity || undefined,
        eventId: eventId || undefined,
        boothId: boothId || undefined,
        areaId: areaId || undefined,
        text: text || undefined,
        dates: from || to ? [fromDateParam(from), fromDateParam(to)] : null,
        overdue,
        restricted,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      categoryId: values.categoryId || '',
      severity: values.severity || '',
      eventId: values.eventId || '',
      boothId: values.boothId || '',
      areaId: values.areaId || '',
      text: values.text?.trim() || '',
      from: toDateParam(values.dates?.[0]),
      to: toDateParam(values.dates?.[1]),
      overdue: values.overdue ? 'true' : '',
      restricted: values.restricted ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Incident',
      key: 'incidentNo',
      width: 170,
      render: (_t: unknown, record: IncidentRow) => (
        <Link to={paths.incidentPath(record._id as string)}>
          {record.incidentNo}
          {record.isRestricted ? (
            <LockOutlined style={{ marginLeft: 6 }} title="Restricted" />
          ) : null}
        </Link>
      ),
    },
    {
      title: 'Title',
      key: 'title',
      render: (_t: unknown, record: IncidentRow) => record.title,
    },
    {
      title: 'Happened',
      key: 'occurredAt',
      width: 180,
      render: (_t: unknown, record: IncidentRow) => formatIncidentDateTime(record.occurredAt),
    },
    {
      title: 'Category',
      key: 'category',
      width: 170,
      render: (_t: unknown, record: IncidentRow) => record.category?.name ?? '-',
    },
    {
      title: 'Where',
      key: 'where',
      width: 200,
      render: (_t: unknown, record: IncidentRow) => incidentPlace(record) || '-',
    },
    {
      title: 'Severity',
      key: 'severity',
      width: 100,
      render: (_t: unknown, record: IncidentRow) => <IncidentSeverityTag value={record.severity} />,
    },
    {
      title: 'Overdue',
      key: 'overdue',
      width: 90,
      render: (_t: unknown, record: IncidentRow) =>
        record.overdueActionCount ? <Tag color="red">{record.overdueActionCount}</Tag> : '-',
    },
    {
      title: 'Status',
      key: 'status',
      width: 130,
      render: (_t: unknown, record: IncidentRow) => <IncidentStatusTag value={record.status} />,
    },
  ];

  const selectOptions = (list: Array<{ _id?: string | null; name?: string | null } | null>) =>
    list.map(item => ({ value: item?._id as string, label: item?.name }));

  const filterPanel = (
    <div className="list-filter-panel">
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="text" label="Number / Title" {...formItemLayout}>
          <Input allowClear />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: OPEN, label: 'Not closed' },
              ...SECURITY_INCIDENT_STATUSES.map(value => ({
                value,
                label: SecurityIncidentStatusNames[value],
              })),
            ]}
          />
        </Form.Item>
        <Form.Item name="categoryId" label="Category" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(categories)} />
        </Form.Item>
        <Form.Item name="severity" label="Severity" {...formItemLayout}>
          <Select
            allowClear
            options={SECURITY_INCIDENT_SEVERITIES.map(value => ({
              value,
              label: SecurityIncidentSeverityNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="dates" label="Happened" {...formItemLayout}>
          <DatePicker.RangePicker format="DD MMM YYYY" allowEmpty={[true, true]} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="eventId" label="Event" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(events)} />
        </Form.Item>
        <Form.Item name="boothId" label="Booth" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(booths)} />
        </Form.Item>
        <Form.Item name="areaId" label="Area" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(areas)} />
        </Form.Item>
        <Form.Item name="overdue" valuePropName="checked" wrapperCol={{ offset: 6, span: 18 }}>
          <Checkbox>Only with overdue actions</Checkbox>
        </Form.Item>
        {canViewRestricted ? (
          <Form.Item name="restricted" valuePropName="checked" wrapperCol={{ offset: 6, span: 18 }}>
            <Checkbox>Only restricted incidents</Checkbox>
          </Form.Item>
        ) : null}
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
        {canReport ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            Report Incident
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
              total={data?.pagedSecurityIncidents?.totalResults ?? 0}
            />
          )}
        />
      )}
      <IncidentModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={incidentId => history.push(paths.incidentPath(incidentId))}
      />
    </div>
  );
};

export default IncidentsList;
