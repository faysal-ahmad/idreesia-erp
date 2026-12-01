import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import {
  FilterOutlined,
  PlusCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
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

import {
  useBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import {
  LOAN_STATUSES,
  LOAN_TYPES,
  LoanStatusNames,
  LoanTypeNames,
  type LoanStatusValue,
  type LoanTypeValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import type { PagedHrLoansQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  formatAmount,
  formatPayrollMonth,
  LOAN_STATUS_COLORS,
  usePaymentsAccess,
} from '../common/payments/payments-display';
import { PAGED_HR_LOANS } from './gql';
import LoanRequestModal from './request-modal';

type LoanRow = NonNullable<
  NonNullable<NonNullable<PagedHrLoansQuery['pagedHrLoans']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  loanType?: string;
}

const PARAM_NAMES = ['status', 'loanType', 'pageIndex', 'pageSize'];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** HR - Employees → Loans: loans and salary advances, newest first. */
const LoansList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Loans']);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageLoans } = usePaymentsAccess();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: 'all' },
  });

  const status = String(queryParams.status ?? '');
  const loanType = String(queryParams.loanType ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(PAGED_HR_LOANS, {
    variables: {
      statuses: status && status !== 'all' ? [status] : null,
      loanType: loanType || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${LoanStatusNames[status as LoanStatusValue] ?? status}`,
      clear: { status: 'all' },
    });
  }
  if (loanType) {
    chips.push({
      key: 'loanType',
      label: `Type: ${LoanTypeNames[loanType as LoanTypeValue] ?? loanType}`,
      clear: { loanType: '' },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        loanType: loanType || undefined,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      loanType: values.loanType || '',
    });
    setFilterOpen(false);
  };

  const handleRefresh = () => {
    refetch().then(() => message.success('Data Reloaded', 2));
  };

  const rows = (data?.pagedHrLoans?.data ?? []).filter(
    (row): row is LoanRow => !!row?._id
  );
  const openLoan = (record: LoanRow) =>
    history.push(paths.loanPath(record._id as string));

  const columns = [
    {
      title: 'Employee',
      key: 'person',
      render: (_t: unknown, record: LoanRow) =>
        record.person?._id ? (
          <PersonName
            person={{
              _id: record.person._id,
              name: record.person.sharedData?.name ?? '',
              imageUrl: record.person.sharedData?.imageUrl ?? undefined,
              imageThumbnailUrl: record.person.sharedData?.imageThumbnailUrl ?? undefined,
            }}
            onPersonNameClicked={() => openLoan(record)}
          />
        ) : null,
    },
    {
      title: 'Type',
      key: 'loanType',
      width: 140,
      render: (_t: unknown, record: LoanRow) => (
        <Space size={4}>
          {LoanTypeNames[record.loanType as LoanTypeValue] ?? record.loanType}
          {record.isLegacy ? <Tag>Migrated</Tag> : null}
        </Space>
      ),
    },
    {
      title: 'Amount',
      key: 'amount',
      width: 120,
      align: 'right' as const,
      render: (_t: unknown, record: LoanRow) => formatAmount(record.amount),
    },
    {
      title: 'Outstanding',
      key: 'outstanding',
      width: 120,
      align: 'right' as const,
      render: (_t: unknown, record: LoanRow) => formatAmount(record.outstanding),
    },
    {
      title: 'Installment',
      key: 'installmentAmount',
      width: 160,
      render: (_t: unknown, record: LoanRow) =>
        record.startMonth
          ? `${formatAmount(record.installmentAmount)} from ${formatPayrollMonth(record.startMonth)}`
          : formatAmount(record.installmentAmount),
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, record: LoanRow) => (
        <Tag color={LOAN_STATUS_COLORS[record.status as LoanStatusValue]}>
          {LoanStatusNames[record.status as LoanStatusValue] ?? record.status}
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
              ...LOAN_STATUSES.map(value => ({ value, label: LoanStatusNames[value] })),
            ]}
          />
        </Form.Item>
        <Form.Item name="loanType" label="Type" {...formItemLayout}>
          <Select
            allowClear
            options={LOAN_TYPES.map(value => ({ value, label: LoanTypeNames[value] }))}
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
        {canManageLoans ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setNewOpen(true)}>
            New Loan Request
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
          <Button icon={<SyncOutlined />} onClick={handleRefresh} title="Reload Data" />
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
              onClick={() => setPageParams({ pageIndex: 0, status: 'all', loanType: '' })}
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
              total={data?.pagedHrLoans?.totalResults ?? 0}
            />
          )}
        />
      )}
      <LoanRequestModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
};

export default LoansList;
