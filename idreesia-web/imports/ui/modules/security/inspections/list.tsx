import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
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
  Typography,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  SECURITY_INSPECTION_STATUSES,
  SecurityInspectionStatus,
  SecurityInspectionStatusNames,
  type SecurityInspectionStatusValue,
} from 'meteor/idreesia-common/constants/security';
import type { PagedSecurityInspectionsQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import ALL_SECURITY_BOOTHS from '/imports/ui/modules/security/setup/security-booths/gql/all-security-booths';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import { formatIncidentDate } from '../incidents/incident-display';
import { InspectionStatusTag, qmsPlace, useSecurityQmsAccess } from '../risks/qms-display';
import { ALL_SECURITY_INSPECTION_CHECKLISTS, PAGED_SECURITY_INSPECTIONS } from './gql';
import InspectionModal from './inspection-modal';
import InspectionsHelp from './list-help';

type InspectionRow = NonNullable<
  NonNullable<NonNullable<PagedSecurityInspectionsQuery['pagedSecurityInspections']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  checklistId?: string;
  boothId?: string;
  areaId?: string;
  eventId?: string;
  text?: string;
  dates?: [Dayjs | null, Dayjs | null] | null;
  withFailures?: boolean;
}

const PARAM_NAMES = [
  'status',
  'checklistId',
  'boothId',
  'areaId',
  'eventId',
  'text',
  'from',
  'to',
  'failed',
  'pageIndex',
  'pageSize',
];
// Planned or in progress.
const OPEN = 'open-all';
const DATE_PARAM = 'YYYY-MM-DD';
const CLEARED = {
  status: 'all',
  checklistId: '',
  boothId: '',
  areaId: '',
  eventId: '',
  text: '',
  from: '',
  to: '',
  failed: '',
};

const statusLabel = (status: string) =>
  status === OPEN
    ? 'Open'
    : SecurityInspectionStatusNames[status as SecurityInspectionStatusValue] ?? status;
const toDateParam = (value?: Dayjs | null) => (value ? value.format(DATE_PARAM) : '');
const fromDateParam = (value: string) => (value ? dayjs(value, DATE_PARAM) : null);
const toDateVariable = (value: string) =>
  value ? String(dayjs(value, DATE_PARAM).startOf('day').valueOf()) : null;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Incidents & Quality → Inspections: booth and area checks against a checklist. */
const InspectionsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Inspections']);
  usePageHelp(<InspectionsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageInspections } = useSecurityQmsAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: OPEN },
  });
  const { data: checklistsData } = useQuery(ALL_SECURITY_INSPECTION_CHECKLISTS);
  const { data: boothsData } = useQuery(ALL_SECURITY_BOOTHS);
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS);
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);

  const param = (name: string) => String(queryParams[name] ?? '');
  const status = param('status');
  const checklistId = param('checklistId');
  const boothId = param('boothId');
  const areaId = param('areaId');
  const eventId = param('eventId');
  const text = param('text');
  const from = param('from');
  const to = param('to');
  const failed = param('failed') === 'true';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  let statuses: string[] | null = null;
  if (status === OPEN) statuses = [SecurityInspectionStatus.PLANNED, SecurityInspectionStatus.IN_PROGRESS];
  else if (status && status !== 'all') statuses = [status];

  const { data, loading, refetch } = useQuery(PAGED_SECURITY_INSPECTIONS, {
    variables: {
      statuses,
      checklistId: checklistId || null,
      boothId: boothId || null,
      areaId: areaId || null,
      eventId: eventId || null,
      withFailures: failed || null,
      text: text || null,
      dateFrom: toDateVariable(from),
      dateTo: toDateVariable(to),
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const checklists = (checklistsData?.allSecurityInspectionChecklists ?? []).filter(item => item?._id);
  const booths = (boothsData?.allSecurityBooths ?? []).filter(booth => booth?._id);
  const areas = (areasData?.allSecurityAreas ?? []).filter(area => area?._id);
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));
  const rows = (data?.pagedSecurityInspections?.data ?? []).filter(
    (row): row is InspectionRow => !!row?._id
  );
  const nameOf = (list: Array<{ _id?: string | null; name?: string | null } | null>, id: string) =>
    list.find(item => item?._id === id)?.name ?? id;

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({ key: 'status', label: `Status: ${statusLabel(status)}`, clear: { status: 'all' } });
  }
  if (failed) chips.push({ key: 'failed', label: 'With failures', clear: { failed: '' } });
  if (checklistId) {
    chips.push({
      key: 'checklistId',
      label: `Checklist: ${nameOf(checklists, checklistId)}`,
      clear: { checklistId: '' },
    });
  }
  if (boothId) {
    chips.push({ key: 'boothId', label: `Booth: ${nameOf(booths, boothId)}`, clear: { boothId: '' } });
  }
  if (areaId) {
    chips.push({ key: 'areaId', label: `Area: ${nameOf(areas, areaId)}`, clear: { areaId: '' } });
  }
  if (eventId) {
    chips.push({ key: 'eventId', label: `Event: ${nameOf(events, eventId)}`, clear: { eventId: '' } });
  }
  if (text) chips.push({ key: 'text', label: `Text: ${text}`, clear: { text: '' } });
  if (from || to) {
    const label = [from ? dayjs(from).format('DD MMM YYYY') : '…', to ? dayjs(to).format('DD MMM YYYY') : '…'].join(' – ');
    chips.push({ key: 'dates', label: `Date: ${label}`, clear: { from: '', to: '' } });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        checklistId: checklistId || undefined,
        boothId: boothId || undefined,
        areaId: areaId || undefined,
        eventId: eventId || undefined,
        text: text || undefined,
        dates: from || to ? [fromDateParam(from), fromDateParam(to)] : null,
        withFailures: failed,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      checklistId: values.checklistId || '',
      boothId: values.boothId || '',
      areaId: values.areaId || '',
      eventId: values.eventId || '',
      text: values.text?.trim() || '',
      from: toDateParam(values.dates?.[0]),
      to: toDateParam(values.dates?.[1]),
      failed: values.withFailures ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Inspection',
      key: 'inspectionNo',
      width: 160,
      render: (_t: unknown, record: InspectionRow) => (
        <Link to={paths.inspectionPath(record._id as string)}>{record.inspectionNo}</Link>
      ),
    },
    {
      title: 'Title',
      key: 'title',
      ellipsis: true,
      render: (_t: unknown, record: InspectionRow) => record.title,
    },
    {
      title: 'Date',
      key: 'inspectionDate',
      width: 120,
      render: (_t: unknown, record: InspectionRow) => formatIncidentDate(record.inspectionDate),
    },
    {
      title: 'Where',
      key: 'where',
      width: 220,
      ellipsis: true,
      render: (_t: unknown, record: InspectionRow) => qmsPlace(record) || '-',
    },
    {
      title: 'Checklist',
      key: 'checklist',
      width: 170,
      ellipsis: true,
      render: (_t: unknown, record: InspectionRow) => record.checklistName,
    },
    {
      title: 'Failed',
      key: 'failed',
      width: 80,
      align: 'right' as const,
      render: (_t: unknown, record: InspectionRow) =>
        record.failedCount ? <Typography.Text type="danger">{record.failedCount}</Typography.Text> : 0,
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, record: InspectionRow) => <InspectionStatusTag value={record.status} />,
    },
  ];

  const selectOptions = (list: Array<{ _id?: string | null; name?: string | null } | null>) =>
    list.map(item => ({ value: item?._id as string, label: item?.name }));

  const filterPanel = (
    <div className="list-filter-panel">
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="text" label="Text" {...formItemLayout}>
          <Input allowClear placeholder="Number or title" />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: OPEN, label: 'Open' },
              ...SECURITY_INSPECTION_STATUSES.map(value => ({
                value,
                label: SecurityInspectionStatusNames[value],
              })),
            ]}
          />
        </Form.Item>
        <Form.Item name="dates" label="Date" {...formItemLayout}>
          <DatePicker.RangePicker format="DD MMM YYYY" allowEmpty={[true, true]} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="checklistId" label="Checklist" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(checklists)} />
        </Form.Item>
        <Form.Item name="boothId" label="Booth" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(booths)} />
        </Form.Item>
        <Form.Item name="areaId" label="Area" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(areas)} />
        </Form.Item>
        <Form.Item name="eventId" label="Event" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={selectOptions(events)} />
        </Form.Item>
        <Form.Item name="withFailures" valuePropName="checked" wrapperCol={{ offset: 6, span: 18 }}>
          <Checkbox>Only inspections with a failed finding</Checkbox>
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
        {canManageInspections ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            Plan Inspection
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
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} inspections`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedSecurityInspections?.totalResults ?? 0}
            />
          )}
        />
      )}
      <InspectionModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={inspectionId => history.push(paths.inspectionPath(inspectionId))}
      />
    </div>
  );
};

export default InspectionsList;
