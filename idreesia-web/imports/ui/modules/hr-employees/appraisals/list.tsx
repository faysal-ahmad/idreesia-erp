import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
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
  APPRAISAL_STATUSES,
  APPRAISAL_TYPES,
  AppraisalStatus,
  AppraisalStatusNames,
  AppraisalTypeNames,
  type AppraisalStatusValue,
  type AppraisalTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { PagedAppraisalsQuery } from 'meteor/idreesia-common/types/client-operations';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { useAllJobs } from '../common/hooks';
import { formatQmsDate, useQmsAccess } from '../common/qms/qms-display';
import AppraisalModal, { type AppraisalModalTarget } from './appraisal-modal';
import AppraisalStatusTag, { formatOverallRating } from './appraisal-status-tag';
import { PAGED_APPRAISALS } from './gql';
import AppraisalsHelp from './list-help';

type AppraisalRow = NonNullable<
  NonNullable<NonNullable<PagedAppraisalsQuery['pagedAppraisals']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  type?: string;
  jobId?: string;
}

const PARAM_NAMES = ['status', 'type', 'jobId', 'pageIndex', 'pageSize'];

// Any status before closed, other than cancelled.
const OPEN = 'open';
const OPEN_STATUSES = [
  AppraisalStatus.DRAFT,
  AppraisalStatus.SUBMITTED,
  AppraisalStatus.REVIEWED,
  AppraisalStatus.ACKNOWLEDGED,
];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const statusLabel = (status: string) =>
  status === OPEN ? 'Open' : AppraisalStatusNames[status as AppraisalStatusValue] ?? status;

/** Quality → Appraisals: employee appraisals and where each one stands. */
const AppraisalsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Quality', 'Appraisals']);
  usePageHelp(<AppraisalsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageAppraisals } = useQmsAccess();
  const { allJobs } = useAllJobs();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [appraisalTarget, setAppraisalTarget] = useState<AppraisalModalTarget | null>(null);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: OPEN },
  });

  const status = String(queryParams.status ?? '');
  const type = String(queryParams.type ?? '');
  const jobId = String(queryParams.jobId ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  let statuses: string[] | null = null;
  if (status === OPEN) statuses = OPEN_STATUSES;
  else if (status && status !== 'all') statuses = [status];

  const { data, loading, refetch } = useQuery(PAGED_APPRAISALS, {
    variables: {
      statuses,
      type: type || null,
      jobId: jobId || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const jobName = (allJobs ?? []).find(job => job?._id === jobId)?.name ?? jobId;
  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({ key: 'status', label: `Status: ${statusLabel(status)}`, clear: { status: 'all' } });
  }
  if (type) {
    chips.push({
      key: 'type',
      label: `Type: ${AppraisalTypeNames[type as AppraisalTypeValue] ?? type}`,
      clear: { type: '' },
    });
  }
  if (jobId) chips.push({ key: 'jobId', label: `Job: ${jobName}`, clear: { jobId: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        type: type || undefined,
        jobId: jobId || undefined,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      type: values.type || '',
      jobId: values.jobId || '',
    });
    setFilterOpen(false);
  };

  const rows = (data?.pagedAppraisals?.data ?? []).filter(
    (row): row is AppraisalRow => !!row?._id
  );

  const columns = [
    {
      title: 'Employee',
      key: 'person',
      render: (_t: unknown, record: AppraisalRow) =>
        record.person?._id ? (
          <PersonName
            person={{
              _id: record.person._id,
              name: record.person.sharedData?.name ?? '',
              imageUrl: record.person.sharedData?.imageUrl ?? undefined,
              imageThumbnailUrl: record.person.sharedData?.imageThumbnailUrl ?? undefined,
            }}
            onPersonNameClicked={() => history.push(paths.appraisalPath(record._id as string))}
          />
        ) : null,
    },
    {
      title: 'Job',
      key: 'job',
      width: 160,
      render: (_t: unknown, record: AppraisalRow) => record.person?.employeeData?.job?.name ?? '',
    },
    {
      title: 'Appraisal',
      key: 'template',
      width: 200,
      render: (_t: unknown, record: AppraisalRow) => (
        <Link to={paths.appraisalPath(record._id as string)}>{record.templateName}</Link>
      ),
    },
    {
      title: 'Type',
      key: 'type',
      width: 100,
      render: (_t: unknown, record: AppraisalRow) =>
        AppraisalTypeNames[record.type as AppraisalTypeValue] ?? record.type,
    },
    {
      title: 'Period',
      key: 'period',
      width: 220,
      render: (_t: unknown, record: AppraisalRow) =>
        `${formatQmsDate(record.periodFrom)} - ${formatQmsDate(record.periodTo)}`,
    },
    {
      title: 'Reviewer',
      key: 'reviewer',
      width: 160,
      render: (_t: unknown, record: AppraisalRow) => record.reviewer?.sharedData?.name || '-',
    },
    {
      title: 'Overall',
      key: 'overallRating',
      width: 90,
      render: (_t: unknown, record: AppraisalRow) => formatOverallRating(record.overallRating),
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, record: AppraisalRow) => <AppraisalStatusTag status={record.status} />,
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 460 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              { value: OPEN, label: 'Open' },
              ...APPRAISAL_STATUSES.map(value => ({ value, label: AppraisalStatusNames[value] })),
            ]}
          />
        </Form.Item>
        <Form.Item name="type" label="Type" {...formItemLayout}>
          <Select
            allowClear
            options={APPRAISAL_TYPES.map(value => ({ value, label: AppraisalTypeNames[value] }))}
          />
        </Form.Item>
        <Form.Item name="jobId" label="Job" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={(allJobs ?? [])
              .filter(job => job?._id)
              .map(job => ({ value: job?._id as string, label: job?.name }))}
          />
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
        {canManageAppraisals ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setAppraisalTarget({})}>
            New Appraisal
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
              onClick={() => setPageParams({ pageIndex: 0, status: 'all', type: '', jobId: '' })}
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
              total={data?.pagedAppraisals?.totalResults ?? 0}
            />
          )}
        />
      )}
      <AppraisalModal
        target={appraisalTarget}
        onClose={() => setAppraisalTarget(null)}
        onCreated={appraisalId => history.push(paths.appraisalPath(appraisalId))}
      />
    </div>
  );
};

export default AppraisalsList;
