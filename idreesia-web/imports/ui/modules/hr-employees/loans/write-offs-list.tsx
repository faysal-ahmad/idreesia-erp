import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import { FilterOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  DatePicker,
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

import {
  useBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import {
  LOAN_WRITE_OFF_STATUSES,
  LoanWriteOffStatusNames,
  type LoanWriteOffStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import type { PagedHrLoanWriteOffsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  formatAmount,
  formatPaymentDate,
  WRITE_OFF_STATUS_COLORS,
} from '../common/payments/payments-display';
import { PAGED_HR_LOAN_WRITE_OFFS } from './gql';

type WriteOffRow = NonNullable<
  NonNullable<NonNullable<PagedHrLoanWriteOffsQuery['pagedHrLoanWriteOffs']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  dates?: [Dayjs, Dayjs] | null;
}

const PARAM_NAMES = ['status', 'fromDate', 'toDate', 'pageIndex', 'pageSize'];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** HR - Employees → Write-offs: requests to write off loan balances. */
const LoanWriteOffsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Write-offs']);
  const { containerRef, scrollY } = useListScrollY();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    // Waiting requests first: that's what approvers act on.
    paramDefaultValues: { status: 'requested' },
  });

  const status = String(queryParams.status ?? '');
  const fromDate = String(queryParams.fromDate ?? '');
  const toDate = String(queryParams.toDate ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(PAGED_HR_LOAN_WRITE_OFFS, {
    variables: {
      statuses: status && status !== 'all' ? [status] : null,
      fromDate: fromDate ? dayjs(fromDate).startOf('day').toISOString() : null,
      toDate: toDate ? dayjs(toDate).endOf('day').toISOString() : null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${LoanWriteOffStatusNames[status as LoanWriteOffStatusValue] ?? status}`,
      clear: { status: 'all' },
    });
  }
  if (fromDate || toDate) {
    chips.push({
      key: 'dates',
      label: `Requested: ${fromDate || '…'} to ${toDate || '…'}`,
      clear: { fromDate: '', toDate: '' },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        dates: fromDate && toDate ? [dayjs(fromDate), dayjs(toDate)] : null,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      fromDate: values.dates?.[0]?.format('YYYY-MM-DD') ?? '',
      toDate: values.dates?.[1]?.format('YYYY-MM-DD') ?? '',
    });
    setFilterOpen(false);
  };

  const rows = (data?.pagedHrLoanWriteOffs?.data ?? []).filter(
    (row): row is WriteOffRow => !!row?._id
  );
  const open = (record: WriteOffRow) =>
    history.push(paths.loanWriteOffPath(record._id as string));

  const columns = [
    {
      title: 'Employee',
      key: 'person',
      render: (_t: unknown, record: WriteOffRow) =>
        record.person?._id ? (
          <PersonName
            person={{
              _id: record.person._id,
              name: record.person.sharedData?.name ?? '',
              imageUrl: record.person.sharedData?.imageUrl ?? undefined,
              imageThumbnailUrl: record.person.sharedData?.imageThumbnailUrl ?? undefined,
            }}
            onPersonNameClicked={() => open(record)}
          />
        ) : null,
    },
    {
      title: 'Loan',
      key: 'loan',
      width: 120,
      align: 'right' as const,
      render: (_t: unknown, record: WriteOffRow) => (
        <Link to={paths.loanPath(record.loanId as string)}>{formatAmount(record.loan?.amount)}</Link>
      ),
    },
    {
      title: 'Write Off',
      key: 'amount',
      width: 110,
      align: 'right' as const,
      render: (_t: unknown, record: WriteOffRow) => formatAmount(record.amount),
    },
    {
      title: 'Owed Now',
      key: 'outstanding',
      width: 110,
      align: 'right' as const,
      render: (_t: unknown, record: WriteOffRow) => formatAmount(record.loan?.outstanding),
    },
    { title: 'Reason', dataIndex: 'reason', key: 'reason' },
    {
      title: 'Requested',
      key: 'createdAt',
      width: 120,
      render: (_t: unknown, record: WriteOffRow) => formatPaymentDate(record.createdAt),
    },
    {
      title: 'Status',
      key: 'status',
      width: 110,
      render: (_t: unknown, record: WriteOffRow) => (
        <Tag color={WRITE_OFF_STATUS_COLORS[record.status as LoanWriteOffStatusValue]}>
          {LoanWriteOffStatusNames[record.status as LoanWriteOffStatusValue] ?? record.status}
        </Tag>
      ),
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 480 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: 'all', label: 'All' },
              ...LOAN_WRITE_OFF_STATUSES.map(value => ({
                value,
                label: LoanWriteOffStatusNames[value],
              })),
            ]}
          />
        </Form.Item>
        <Form.Item name="dates" label="Requested" {...formItemLayout}>
          <DatePicker.RangePicker format="DD MMM YYYY" style={{ width: '100%' }} />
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
      <Space size={12} />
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
              onClick={() => setPageParams({ pageIndex: 0, status: 'all', fromDate: '', toDate: '' })}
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
              total={data?.pagedHrLoanWriteOffs?.totalResults ?? 0}
            />
          )}
        />
      )}
    </div>
  );
};

export default LoanWriteOffsList;
