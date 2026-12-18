import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import {
  CalendarOutlined,
  FilterOutlined,
  PlusCircleOutlined,
  SyncOutlined,
  TableOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  DatePicker,
  Flex,
  Form,
  Input,
  Pagination,
  Popover,
  Segmented,
  Select,
  Space,
  Spin,
  Table,
  Tag,
} from 'antd';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import {
  VISIT_PHASES,
  VisitPhase,
  VisitPhaseNames,
  type VisitPhaseValue,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import { message } from '/imports/ui/antd-feedback';
import {
  CITY_MEHFIL_TYPES,
  LocationPickerField,
  PersonPickerField,
  useReferenceLocations,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useMehfilCoordinationAccess } from '../../common/use-mehfil-coordination-access';
import { default as paths } from '../../submodule-paths';
import { PAGED_VISITS, VISIT_CALENDAR, visitKarkunSource } from '../gql';
import {
  API_DATE_FORMAT,
  formatVisitDate,
  formatVisitDates,
  personLabel,
  placeName,
  VISIT_DATE_FORMAT,
  visitCities,
  VisitPhaseTag,
  type VisitSummary,
} from '../visit-display';
import VisitModal from '../visit-modal';
import VisitsCalendar from './visits-calendar';

type Mode = 'table' | 'calendar';

interface FilterFormValues {
  text?: string;
  phase?: string;
  dates?: [Dayjs | null, Dayjs | null] | null;
  locationId?: string;
  traveller?: PickedPerson | null;
}

// Everything that is neither completed nor cancelled.
const OPEN = 'open-all';
const OPEN_PHASES: string[] = [
  VisitPhase.UPCOMING,
  VisitPhase.IN_PROGRESS,
  VisitPhase.TO_BE_COMPLETED,
];
const PARAM_NAMES = [
  'mode',
  'month',
  'text',
  'phase',
  'from',
  'to',
  'locationId',
  'travellerId',
  'travellerName',
  'pageIndex',
  'pageSize',
];
const CLEARED = {
  text: '',
  phase: 'all',
  from: '',
  to: '',
  locationId: '',
  travellerId: '',
  travellerName: '',
};

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const phasesOf = (phase: string) => {
  if (phase === OPEN) return OPEN_PHASES;
  return phase && phase !== 'all' ? [phase] : null;
};

/** Visits as a filtered list, or on a month calendar. */
const VisitsPage = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Mehfil Coordination', 'Visits']);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageVisits } = useMehfilCoordinationAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { phase: OPEN },
  });
  const { locations } = useReferenceLocations(CITY_MEHFIL_TYPES);

  const param = (name: string) => String(queryParams[name] ?? '');
  const mode: Mode = param('mode') === 'calendar' ? 'calendar' : 'table';
  const month = /^\d{4}-\d{2}$/.test(param('month'))
    ? dayjs(`${param('month')}-01`)
    : dayjs().startOf('month');
  const text = param('text');
  const phase = param('phase');
  const from = param('from');
  const to = param('to');
  const locationId = param('locationId');
  const travellerId = param('travellerId');
  const travellerName = param('travellerName');
  const pageIndex = Number(param('pageIndex')) || 0;
  const pageSize = Number(param('pageSize')) || 20;

  // Visits change on their own page, so both always ask the server again.
  const list = useQuery(PAGED_VISITS, {
    variables: {
      filter: {
        text: text || null,
        phases: phasesOf(phase),
        dateFrom: from || null,
        dateTo: to || null,
        locationId: locationId || null,
        travellerId: travellerId || null,
        pageIndex: String(pageIndex),
        pageSize: String(pageSize),
      },
    },
    fetchPolicy: 'cache-and-network',
    skip: mode !== 'table',
  });
  const calendar = useQuery(VISIT_CALENDAR, {
    variables: {
      // The visible grid spans parts of the months either side.
      dateFrom: month.subtract(7, 'day').format(API_DATE_FORMAT),
      dateTo: month.endOf('month').add(14, 'day').format(API_DATE_FORMAT),
    },
    fetchPolicy: 'cache-and-network',
    skip: mode !== 'calendar',
  });

  const rows = (list.data?.pagedMehfilCoordinationVisits?.data ?? []).filter(
    (visit): visit is VisitSummary => !!visit
  );
  const openVisit = (visitId: string) => history.push(paths.visitPath(visitId));

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (text) chips.push({ key: 'text', label: `Text: ${text}`, clear: { text: '' } });
  if (phase && phase !== 'all') {
    const label = phase === OPEN ? 'Open' : VisitPhaseNames[phase as VisitPhaseValue] ?? phase;
    chips.push({ key: 'phase', label: `Status: ${label}`, clear: { phase: 'all' } });
  }
  if (from || to) {
    const label = `${formatVisitDate(from) || '…'} – ${formatVisitDate(to) || '…'}`;
    chips.push({ key: 'dates', label: `Dates: ${label}`, clear: { from: '', to: '' } });
  }
  if (locationId) {
    const name = locations.find(item => item._id === locationId)?.name ?? '…';
    chips.push({ key: 'locationId', label: `Location: ${name}`, clear: { locationId: '' } });
  }
  if (travellerId) {
    chips.push({
      key: 'travellerId',
      label: `Traveller: ${travellerName}`,
      clear: { travellerId: '', travellerName: '' },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        text: text || undefined,
        phase: phase || 'all',
        dates: from || to ? [from ? dayjs(from) : null, to ? dayjs(to) : null] : null,
        locationId: locationId || undefined,
        traveller: travellerId ? { _id: travellerId, name: travellerName } : null,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      text: encodeURIComponent(values.text?.trim() ?? ''),
      phase: values.phase || 'all',
      from: values.dates?.[0]?.format(API_DATE_FORMAT) ?? '',
      to: values.dates?.[1]?.format(API_DATE_FORMAT) ?? '',
      locationId: values.locationId ?? '',
      travellerId: values.traveller?._id ?? '',
      travellerName: encodeURIComponent(values.traveller?.name ?? ''),
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'Dates',
      key: 'dates',
      width: 190,
      render: (_: unknown, visit: VisitSummary) => formatVisitDates(visit.startDate, visit.endDate),
    },
    {
      title: 'Visit',
      key: 'title',
      ellipsis: true,
      render: (_: unknown, visit: VisitSummary) => (
        <Link to={paths.visitPath(visit._id)}>{visit.title}</Link>
      ),
    },
    {
      title: 'Locations',
      key: 'locations',
      width: 240,
      ellipsis: true,
      render: (_: unknown, visit: VisitSummary) => (
        <span title={visit.locations.map(stop => placeName(stop.location)).join('\n')}>
          {visitCities(visit.locations) || '-'}
        </span>
      ),
    },
    {
      title: 'Travellers',
      key: 'travellers',
      width: 240,
      ellipsis: true,
      render: (_: unknown, visit: VisitSummary) =>
        visit.travellers.map(({ person }) => personLabel(person)).join(', ') || '-',
    },
    {
      title: 'Open Items',
      key: 'openActionItemCount',
      width: 110,
      align: 'right' as const,
      render: (_: unknown, visit: VisitSummary) => visit.openActionItemCount,
    },
    {
      title: 'Status',
      key: 'phase',
      width: 150,
      render: (_: unknown, visit: VisitSummary) => <VisitPhaseTag phase={visit.phase} />,
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel">
      <Form
        name="visitsFilter"
        form={filterForm}
        layout="horizontal"
        style={{ width: '100%' }}
        onFinish={handleFilter}
      >
        <Form.Item name="text" label="Text" {...formItemLayout}>
          <Input allowClear placeholder="Title or purpose" />
        </Form.Item>
        <Form.Item name="phase" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: OPEN, label: 'Open' },
              ...VISIT_PHASES.map(value => ({
                value: value as string,
                label: VisitPhaseNames[value],
              })),
            ]}
          />
        </Form.Item>
        <Form.Item name="dates" label="Dates" {...formItemLayout}>
          <DatePicker.RangePicker
            format={VISIT_DATE_FORMAT}
            allowEmpty={[true, true]}
            style={{ width: '100%' }}
          />
        </Form.Item>
        <LocationPickerField
          fieldName="locationId"
          fieldLabel="City / Mehfil"
          types={CITY_MEHFIL_TYPES}
          fieldLayout={formItemLayout}
          allowClear
        />
        <PersonPickerField
          fieldName="traveller"
          fieldLabel="Traveller"
          source={visitKarkunSource}
          drawerTitle="Select a Traveller"
          fieldLayout={formItemLayout}
        />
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

  // setPageParams writes the values into the URL as they are.
  const keepText = {
    text: encodeURIComponent(text),
    travellerName: encodeURIComponent(travellerName),
  };
  const changeParams = (params: Record<string, string | number>) =>
    setPageParams({ ...keepText, ...params });

  const header = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManageVisits ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            New Visit
          </Button>
        ) : null}
        <Segmented<Mode>
          value={mode}
          onChange={value => changeParams({ mode: value === 'calendar' ? value : '' })}
          options={[
            { value: 'table', icon: <TableOutlined />, label: 'List' },
            { value: 'calendar', icon: <CalendarOutlined />, label: 'Calendar' },
          ]}
        />
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          {mode === 'table' ? (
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
          ) : null}
          <Button
            icon={<SyncOutlined />}
            onClick={() =>
              (mode === 'table' ? list.refetch() : calendar.refetch()).then(() =>
                message.success('Data Reloaded', 2)
              )
            }
            title="Reload Data"
          />
        </Space>
        {mode === 'table' && chips.length > 0 ? (
          <Flex wrap="wrap" gap={8} align="center" justify="flex-end" className="list-filter-chips">
            {chips.map(chip => (
              <Tag
                key={chip.key}
                closable
                onClose={event => {
                  event.preventDefault();
                  changeParams({ pageIndex: 0, ...chip.clear });
                }}
              >
                {chip.label}
              </Tag>
            ))}
            <Button
              type="link"
              size="small"
              onClick={() => changeParams({ pageIndex: 0, ...CLEARED })}
            >
              Clear all
            </Button>
          </Flex>
        ) : null}
      </div>
    </div>
  );

  let content: React.ReactNode;
  if (mode === 'calendar') {
    content = (
      <>
        {header()}
        <Spin spinning={calendar.loading && !calendar.data}>
          <VisitsCalendar
            month={month}
            visits={calendar.data?.mehfilCoordinationVisitCalendar ?? []}
            onMonthChange={value => changeParams({ month: value })}
            onOpenVisit={openVisit}
          />
        </Spin>
      </>
    );
  } else if (list.loading && !list.data) {
    content = (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  } else {
    content = (
      <Table
        className="list-table"
        rowKey="_id"
        dataSource={rows}
        columns={columns}
        title={header}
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
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} visits`}
            onChange={(page, size) => changeParams({ pageIndex: page - 1, pageSize: size })}
            total={list.data?.pagedMehfilCoordinationVisits?.totalResults ?? 0}
          />
        )}
      />
    );
  }

  return (
    <div className="list-container" ref={containerRef}>
      {content}
      <VisitModal open={creating} onClose={() => setCreating(false)} onCreated={openVisit} />
    </div>
  );
};

export default VisitsPage;
