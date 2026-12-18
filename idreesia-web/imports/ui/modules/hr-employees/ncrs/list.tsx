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
  NCR_SEVERITIES,
  NCR_SOURCES,
  NCR_STATUSES,
  NcrSeverityNames,
  NcrSourceNames,
  NcrStatusNames,
  OPEN_NCR_STATUSES,
  type NcrSeverityValue,
  type NcrStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { PagedNcrsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { formatQmsDate, useQmsAccess } from '../common/qms/qms-display';
import { PAGED_NCRS } from './gql';
import NcrModal from './ncr-modal';
import { NcrSeverityTag, NcrStatusTag, ncrSourceName } from './ncr-tags';
import NcrsHelp from './list-help';

type NcrRow = NonNullable<NonNullable<NonNullable<PagedNcrsQuery['pagedNcrs']>['data']>[number]>;

interface FilterFormValues {
  status?: string;
  severity?: string;
  source?: string;
  overdue?: boolean;
}

const PARAM_NAMES = ['status', 'severity', 'source', 'overdue', 'pageIndex', 'pageSize'];

// Any status before closed, other than cancelled.
const OPEN = 'open-all';

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const statusLabel = (status: string) =>
  status === OPEN ? 'Not closed' : NcrStatusNames[status as NcrStatusValue] ?? status;

/** Quality → Corrective Actions: nonconformities and the actions taken on them. */
const NcrsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Quality', 'Corrective Actions']);
  usePageHelp(<NcrsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageCapa } = useQmsAccess();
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
  const overdue = String(queryParams.overdue ?? '') === 'true';
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  let statuses: string[] | null = null;
  if (status === OPEN) statuses = OPEN_NCR_STATUSES;
  else if (status && status !== 'all') statuses = [status];

  const { data, loading, refetch } = useQuery(PAGED_NCRS, {
    variables: {
      statuses,
      severity: severity || null,
      source: source || null,
      overdueActions: overdue || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({ key: 'status', label: `Status: ${statusLabel(status)}`, clear: { status: 'all' } });
  }
  if (severity) {
    chips.push({
      key: 'severity',
      label: `Severity: ${NcrSeverityNames[severity as NcrSeverityValue] ?? severity}`,
      clear: { severity: '' },
    });
  }
  if (source) {
    chips.push({ key: 'source', label: `Source: ${ncrSourceName(source)}`, clear: { source: '' } });
  }
  if (overdue) chips.push({ key: 'overdue', label: 'Overdue actions', clear: { overdue: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        severity: severity || undefined,
        source: source || undefined,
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
      overdue: values.overdue ? 'true' : '',
    });
    setFilterOpen(false);
  };

  const rows = (data?.pagedNcrs?.data ?? []).filter((row): row is NcrRow => !!row?._id);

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
      render: (_t: unknown, record: NcrRow) => ncrSourceName(record.source),
    },
    {
      title: 'About',
      key: 'about',
      width: 200,
      render: (_t: unknown, record: NcrRow) =>
        [record.person?.sharedData?.name, record.job?.name].filter(Boolean).join(', ') || '-',
    },
    {
      title: 'Severity',
      key: 'severity',
      width: 100,
      render: (_t: unknown, record: NcrRow) => <NcrSeverityTag value={record.severity} />,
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
      render: (_t: unknown, record: NcrRow) => <NcrStatusTag value={record.status} />,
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
              ...NCR_STATUSES.map(value => ({ value, label: NcrStatusNames[value] })),
            ]}
          />
        </Form.Item>
        <Form.Item name="severity" label="Severity" {...formItemLayout}>
          <Select
            allowClear
            options={NCR_SEVERITIES.map(value => ({ value, label: NcrSeverityNames[value] }))}
          />
        </Form.Item>
        <Form.Item name="source" label="Source" {...formItemLayout}>
          <Select
            allowClear
            options={NCR_SOURCES.map(value => ({ value, label: NcrSourceNames[value] }))}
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
                setPageParams({ pageIndex: 0, status: 'all', severity: '', source: '', overdue: '' })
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
              total={data?.pagedNcrs?.totalResults ?? 0}
            />
          )}
        />
      )}
      <NcrModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={ncrId => history.push(paths.ncrPath(ncrId))}
      />
    </div>
  );
};

export default NcrsList;
