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
  SECURITY_DRILL_OUTCOMES,
  SECURITY_DRILL_TYPES,
  SecurityDrillOutcomeNames,
  SecurityDrillTypeNames,
  type SecurityDrillOutcomeValue,
  type SecurityDrillTypeValue,
} from 'meteor/idreesia-common/constants/security';
import type { PagedSecurityDrillsQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import { formatIncidentDateTime } from '../incidents/incident-display';
import { DrillOutcomeTag, drillTypeName, qmsPlace, useSecurityQmsAccess } from '../risks/qms-display';
import { PAGED_SECURITY_DRILLS } from './gql';
import DrillModal from './drill-modal';
import DrillsHelp from './list-help';

type DrillRow = NonNullable<
  NonNullable<NonNullable<PagedSecurityDrillsQuery['pagedSecurityDrills']>['data']>[number]
>;

interface FilterFormValues {
  drillType?: string;
  outcome?: string;
  eventId?: string;
  areaId?: string;
  text?: string;
  dates?: [Dayjs | null, Dayjs | null] | null;
}

const PARAM_NAMES = ['drillType', 'outcome', 'eventId', 'areaId', 'text', 'from', 'to', 'pageIndex', 'pageSize'];
const DATE_PARAM = 'YYYY-MM-DD';
const CLEARED = { drillType: '', outcome: '', eventId: '', areaId: '', text: '', from: '', to: '' };

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const toDateParam = (value?: Dayjs | null) => (value ? value.format(DATE_PARAM) : '');
const fromDateParam = (value: string) => (value ? dayjs(value, DATE_PARAM) : null);
const toDateVariable = (value: string) =>
  value ? String(dayjs(value, DATE_PARAM).startOf('day').valueOf()) : null;

/** Incidents & Quality → Drills: evacuation, fire, lockdown and medical exercises. */
const DrillsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Drills']);
  usePageHelp(<DrillsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageInspections } = useSecurityQmsAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
  });
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS);
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);

  const param = (name: string) => String(queryParams[name] ?? '');
  const drillType = param('drillType');
  const outcome = param('outcome');
  const eventId = param('eventId');
  const areaId = param('areaId');
  const text = param('text');
  const from = param('from');
  const to = param('to');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(PAGED_SECURITY_DRILLS, {
    variables: {
      drillType: drillType || null,
      outcome: outcome || null,
      eventId: eventId || null,
      areaId: areaId || null,
      text: text || null,
      dateFrom: toDateVariable(from),
      dateTo: toDateVariable(to),
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const areas = (areasData?.allSecurityAreas ?? []).filter(area => area?._id);
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));
  const rows = (data?.pagedSecurityDrills?.data ?? []).filter((row): row is DrillRow => !!row?._id);
  const nameOf = (list: Array<{ _id?: string | null; name?: string | null } | null>, id: string) =>
    list.find(item => item?._id === id)?.name ?? id;

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (drillType) {
    chips.push({
      key: 'drillType',
      label: `Drill: ${SecurityDrillTypeNames[drillType as SecurityDrillTypeValue] ?? drillType}`,
      clear: { drillType: '' },
    });
  }
  if (outcome) {
    chips.push({
      key: 'outcome',
      label: `Outcome: ${SecurityDrillOutcomeNames[outcome as SecurityDrillOutcomeValue] ?? outcome}`,
      clear: { outcome: '' },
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
    chips.push({ key: 'dates', label: `Held: ${label}`, clear: { from: '', to: '' } });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        drillType: drillType || undefined,
        outcome: outcome || undefined,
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
      drillType: values.drillType || '',
      outcome: values.outcome || '',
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
      title: 'Drill',
      key: 'drillNo',
      width: 160,
      render: (_t: unknown, record: DrillRow) => (
        <Link to={paths.drillPath(record._id as string)}>{record.drillNo}</Link>
      ),
    },
    {
      title: 'Title',
      key: 'title',
      ellipsis: true,
      render: (_t: unknown, record: DrillRow) => record.title,
    },
    {
      title: 'Kind',
      key: 'drillType',
      width: 150,
      render: (_t: unknown, record: DrillRow) => drillTypeName(record.drillType),
    },
    {
      title: 'Held',
      key: 'conductedAt',
      width: 180,
      render: (_t: unknown, record: DrillRow) => formatIncidentDateTime(record.conductedAt),
    },
    {
      title: 'Where',
      key: 'where',
      width: 200,
      ellipsis: true,
      render: (_t: unknown, record: DrillRow) => qmsPlace(record) || '-',
    },
    {
      title: 'Outcome',
      key: 'outcome',
      width: 150,
      render: (_t: unknown, record: DrillRow) => <DrillOutcomeTag value={record.outcome} />,
    },
    {
      title: 'Incidents',
      key: 'incidents',
      width: 90,
      align: 'right' as const,
      render: (_t: unknown, record: DrillRow) => (record.incidentIds ?? []).length,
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
        <Form.Item name="drillType" label="Drill" {...formItemLayout}>
          <Select
            allowClear
            options={SECURITY_DRILL_TYPES.map(value => ({ value, label: SecurityDrillTypeNames[value] }))}
          />
        </Form.Item>
        <Form.Item name="outcome" label="Outcome" {...formItemLayout}>
          <Select
            allowClear
            options={SECURITY_DRILL_OUTCOMES.map(value => ({ value, label: SecurityDrillOutcomeNames[value] }))}
          />
        </Form.Item>
        <Form.Item name="dates" label="Held" {...formItemLayout}>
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
        {canManageInspections ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            Record Drill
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
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} drills`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedSecurityDrills?.totalResults ?? 0}
            />
          )}
        />
      )}
      <DrillModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={drillId => history.push(paths.drillPath(drillId))}
      />
    </div>
  );
};

export default DrillsList;
