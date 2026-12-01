import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
  BONUS_RUN_STATUSES,
  BonusPaymentMode,
  BonusPaymentModeNames,
  BonusRunStatusNames,
  type BonusPaymentModeValue,
  type BonusRunStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import type { PagedBonusRunsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  BONUS_RUN_STATUS_COLORS,
  formatAmount,
  formatPayrollMonth,
  usePaymentsAccess,
} from '../common/payments/payments-display';
import { describeBonusBasis } from './bonus-types-list';
import { ALL_BONUS_TYPES, PAGED_BONUS_RUNS } from './gql';
import BonusRunModal from './run-modal';

type RunRow = NonNullable<
  NonNullable<NonNullable<PagedBonusRunsQuery['pagedBonusRuns']>['data']>[number]
>;

interface FilterFormValues {
  status?: string;
  bonusTypeId?: string;
  year?: string;
}

const PARAM_NAMES = ['status', 'bonusTypeId', 'year', 'pageIndex', 'pageSize'];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 8 }, (_v, i) => String(CURRENT_YEAR + 1 - i));

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** HR - Employees → Bonuses: bonus runs, newest month first. */
const BonusRunsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Bonuses']);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageBonuses } = usePaymentsAccess();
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
  const bonusTypeId = String(queryParams.bonusTypeId ?? '');
  const year = String(queryParams.year ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data: typesData } = useQuery(ALL_BONUS_TYPES);
  const { data, loading, refetch } = useQuery(PAGED_BONUS_RUNS, {
    variables: {
      statuses: status && status !== 'all' ? [status] : null,
      bonusTypeId: bonusTypeId || null,
      year: year || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const bonusTypes = (typesData?.allBonusTypes ?? []).filter(type => type?._id);
  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (status && status !== 'all') {
    chips.push({
      key: 'status',
      label: `Status: ${BonusRunStatusNames[status as BonusRunStatusValue] ?? status}`,
      clear: { status: 'all' },
    });
  }
  if (bonusTypeId) {
    chips.push({
      key: 'bonusTypeId',
      label: `Type: ${bonusTypes.find(type => type?._id === bonusTypeId)?.name ?? bonusTypeId}`,
      clear: { bonusTypeId: '' },
    });
  }
  if (year) chips.push({ key: 'year', label: `Year: ${year}`, clear: { year: '' } });

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) {
      filterForm.setFieldsValue({
        status: status || 'all',
        bonusTypeId: bonusTypeId || undefined,
        year: year || undefined,
      });
    }
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      status: values.status || 'all',
      bonusTypeId: values.bonusTypeId || '',
      year: values.year || '',
    });
    setFilterOpen(false);
  };

  const rows = (data?.pagedBonusRuns?.data ?? []).filter((row): row is RunRow => !!row?._id);

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_t: unknown, record: RunRow) => (
        <Link to={paths.bonusRunPath(record._id as string)}>{record.name}</Link>
      ),
    },
    {
      title: 'Month',
      key: 'month',
      width: 100,
      render: (_t: unknown, record: RunRow) => formatPayrollMonth(record.month),
    },
    {
      title: 'Amount',
      key: 'basis',
      width: 170,
      render: (_t: unknown, record: RunRow) => describeBonusBasis(record.basis, record.value),
    },
    {
      title: 'Paid',
      key: 'paymentMode',
      width: 170,
      render: (_t: unknown, record: RunRow) =>
        record.paymentMode === BonusPaymentMode.WITH_SALARY
          ? `With ${formatPayrollMonth(record.salaryMonth)} salary`
          : BonusPaymentModeNames[record.paymentMode as BonusPaymentModeValue],
    },
    { title: 'Employees', dataIndex: 'employees', key: 'employees', width: 100 },
    {
      title: 'Total',
      key: 'total',
      width: 120,
      align: 'right' as const,
      render: (_t: unknown, record: RunRow) => formatAmount(record.total),
    },
    {
      title: 'Status',
      key: 'status',
      width: 110,
      render: (_t: unknown, record: RunRow) => (
        <Tag color={BONUS_RUN_STATUS_COLORS[record.status as BonusRunStatusValue]}>
          {BonusRunStatusNames[record.status as BonusRunStatusValue] ?? record.status}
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
              ...BONUS_RUN_STATUSES.map(value => ({ value, label: BonusRunStatusNames[value] })),
            ]}
          />
        </Form.Item>
        <Form.Item name="bonusTypeId" label="Type" {...formItemLayout}>
          <Select
            allowClear
            options={bonusTypes.map(type => ({ value: type?._id, label: type?.name }))}
          />
        </Form.Item>
        <Form.Item name="year" label="Year" {...formItemLayout}>
          <Select allowClear options={YEAR_OPTIONS.map(value => ({ value, label: value }))} />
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
        {canManageBonuses ? (
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setNewOpen(true)}>
            New Bonus Run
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
              onClick={() => setPageParams({ pageIndex: 0, status: 'all', bonusTypeId: '', year: '' })}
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
              total={data?.pagedBonusRuns?.totalResults ?? 0}
            />
          )}
        />
      )}
      <BonusRunModal
        open={newOpen}
        onClose={createdId => {
          setNewOpen(false);
          if (createdId) history.push(paths.bonusRunPath(createdId));
        }}
      />
    </div>
  );
};

export default BonusRunsList;
