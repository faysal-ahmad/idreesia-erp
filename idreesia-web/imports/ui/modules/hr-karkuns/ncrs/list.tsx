import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, LockOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  Checkbox,
  Flex,
  Form,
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
  KARKUN_NCR_SEVERITIES,
  KARKUN_NCR_SOURCES,
  KARKUN_NCR_STATUSES,
  KarkunNcrSeverityNames,
  KarkunNcrSourceNames,
  KarkunNcrStatusNames,
  OPEN_KARKUN_NCR_STATUSES,
  type KarkunNcrSeverityValue,
  type KarkunNcrStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { PagedHrKarkunNcrsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { useAllMSDuties } from '../common/hooks';
import { formatQmsDate, useKarkunQmsAccess } from '../common/qms/qms-display';
import { PAGED_HR_KARKUN_NCRS } from './gql';
import KarkunNcrModal from './ncr-modal';
import { KarkunNcrSeverityTag, KarkunNcrStatusTag, karkunNcrSourceName } from './ncr-tags';
import KarkunNcrsHelp from './list-help';

type NcrRow = NonNullable<
  NonNullable<NonNullable<PagedHrKarkunNcrsQuery['pagedHrKarkunNcrs']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  severity?: string;
  source?: string;
  dutyId?: string;
  overdue?: boolean;
}

// personId has no filter field: it comes from links to a karkun's NCRs.
const PARAM_NAMES = [
  'status',
  'severity',
  'source',
  'dutyId',
  'personId',
  'overdue',
  'pageIndex',
  'pageSize',
];

// Any status before closed, other than cancelled.
const OPEN = 'open-all';

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const statusLabel = (status: string) =>
  status === OPEN ? 'Not closed' : KarkunNcrStatusNames[status as KarkunNcrStatusValue] ?? status;

/** Quality → Corrective Actions: nonconformities on duties and the actions taken on them. */
const KarkunNcrsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'Corrective Actions']);
  usePageHelp(<KarkunNcrsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageCapa } = useKarkunQmsAccess();
  const { allMSDuties } = useAllMSDuties();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: OPEN },
  });

  const status = String(queryParams.status ?? '');
  const severity = String(queryParams.severity ?? '');
  const source = String(queryParams.source ?? '');
  const dutyId = String(queryParams.dutyId ?? '');
  const personId = String(queryParams.personId ?? '');
  const overdue = String(queryParams.overdue ?? '') === 'true';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  let statuses: string[] | null = null;
  if (status === OPEN) statuses = OPEN_KARKUN_NCR_STATUSES;
  else if (status && status !== 'all') statuses = [status];

  const { data, loading, refetch } = useQuery(PAGED_HR_KARKUN_NCRS, {
    variables: {
      statuses,
      severity: severity || null,
      source: source || null,
      dutyId: dutyId || null,
      personId: personId || null,
      overdueActions: overdue || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });
  const duties = (allMSDuties ?? []).filter(duty => duty?._id);
  const rows = (data?.pagedHrKarkunNcrs?.data ?? []).filter((row): row is NcrRow => !!row?._id);

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({ key: 'status', label: `Status: ${statusLabel(status)}`, clear: { status: 'all' } });
  }
  if (severity) {
    chips.push({
      key: 'severity',
      label: `Severity: ${KarkunNcrSeverityNames[severity as KarkunNcrSeverityValue] ?? severity}`,
      clear: { severity: '' },
    });
  }
  if (source) {
    chips.push({
      key: 'source',
      label: `Source: ${karkunNcrSourceName(source)}`,
      clear: { source: '' },
    });
  }
  if (dutyId) {
    const name = duties.find(duty => duty?._id === dutyId)?.name ?? dutyId;
    chips.push({ key: 'dutyId', label: `Duty: ${name}`, clear: { dutyId: '' } });
  }
  if (personId) {
    const name = rows.find(row => row.personId === personId)?.person?.sharedData?.name;
    chips.push({ key: 'personId', label: `Karkun: ${name ?? 'Selected'}`, clear: { personId: '' } });
  }
  if (overdue) chips.push({ key: 'overdue', label: 'Overdue actions', clear: { overdue: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        severity: severity || undefined,
        source: source || undefined,
        dutyId: dutyId || undefined,
        overdue,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      severity: values.severity || '',
      source: values.source || '',
      dutyId: values.dutyId || '',
      overdue: values.overdue ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const columns = [
    {
      title: 'NCR',
      key: 'ncrNo',
      width: 140,
      render: (_t: unknown, record: NcrRow) => (
        <Link to={paths.ncrPath(record._id as string)}>
          {record.ncrNo}
          {record.isRestricted ? (
            <LockOutlined style={{ marginLeft: 6 }} title="Restricted" />
          ) : null}
        </Link>
      ),
    },
    {
      title: 'Title',
      key: 'title',
      render: (_t: unknown, record: NcrRow) => record.title,
    },
    {
      title: 'Raised',
      key: 'raisedOn',
      width: 120,
      render: (_t: unknown, record: NcrRow) => formatQmsDate(record.raisedOn),
    },
    {
      title: 'Source',
      key: 'source',
      width: 130,
      render: (_t: unknown, record: NcrRow) => karkunNcrSourceName(record.source),
    },
    {
      title: 'About',
      key: 'about',
      width: 200,
      render: (_t: unknown, record: NcrRow) =>
        [record.duty?.name, record.location?.name, record.person?.sharedData?.name]
          .filter(Boolean)
          .join(', ') || '-',
    },
    {
      title: 'Severity',
      key: 'severity',
      width: 100,
      render: (_t: unknown, record: NcrRow) => <KarkunNcrSeverityTag value={record.severity} />,
    },
    {
      title: 'Overdue',
      key: 'overdue',
      width: 90,
      render: (_t: unknown, record: NcrRow) =>
        record.overdueActionCount ? <Tag color="red">{record.overdueActionCount}</Tag> : '-',
    },
    {
      title: 'Status',
      key: 'status',
      width: 130,
      render: (_t: unknown, record: NcrRow) => <KarkunNcrStatusTag value={record.status} />,
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 460 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: OPEN, label: 'Not closed' },
              ...KARKUN_NCR_STATUSES.map(value => ({ value, label: KarkunNcrStatusNames[value] })),
            ]}
          />
        </Form.Item>
        <Form.Item name="severity" label="Severity" {...formItemLayout}>
          <Select
            allowClear
            options={KARKUN_NCR_SEVERITIES.map(value => ({
              value,
              label: KarkunNcrSeverityNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="source" label="Source" {...formItemLayout}>
          <Select
            allowClear
            options={KARKUN_NCR_SOURCES.map(value => ({
              value,
              label: KarkunNcrSourceNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="dutyId" label="Duty" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={duties.map(duty => ({ value: duty?._id as string, label: duty?.name }))}
          />
        </Form.Item>
        <Form.Item
          name="overdue"
          valuePropName="checked"
          wrapperCol={{ offset: 6, span: 18 }}
        >
          <Checkbox>Only with overdue actions</Checkbox>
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
        {canManageCapa ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setCreating(true)}>
            New NCR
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
            <Button
              type="link"
              size="small"
              onClick={() =>
                setPageParams({
                  pageIndex: 0,
                  status: 'all',
                  severity: '',
                  source: '',
                  dutyId: '',
                  personId: '',
                  overdue: '',
                })
              }
            >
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
              total={data?.pagedHrKarkunNcrs?.totalResults ?? 0}
            />
          )}
        />
      )}
      <KarkunNcrModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={ncrId => history.push(paths.ncrPath(ncrId))}
      />
    </div>
  );
};

export default KarkunNcrsList;
