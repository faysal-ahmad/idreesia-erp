import React from 'react';
import { Table } from 'antd';

import {
  LoanTransactionTypeNames,
  type LoanTransactionTypeValue,
} from 'meteor/idreesia-common/constants/hr/payments';

import {
  formatAmount,
  formatPaymentDate,
  formatPayrollMonth,
} from '../common/payments/payments-display';

export interface LedgerRow {
  _id?: string | null;
  month?: string | null;
  date?: string | null;
  type?: string | null;
  amount?: number | null;
  source?: string | null;
  remarks?: string | null;
}

const SOURCE_NAMES: Record<string, string> = {
  salary: 'Salary',
  manual: 'Manual',
  migration: 'Old salary sheets',
};

/** What a ledger entry does to the balance. */
const signed = (row: LedgerRow) =>
  row.type === 'disbursement' || row.type === 'adjustment'
    ? (row.amount ?? 0)
    : -(row.amount ?? 0);

/** A loan's ledger, oldest first, with the running balance. */
const LedgerTable = ({ rows }: { rows: LedgerRow[] }) => {
  let balance = 0;
  const withBalance = rows.map(row => {
    balance += signed(row);
    return { ...row, balance };
  });

  return (
    <Table
      className="list-table"
      rowKey="_id"
      dataSource={withBalance}
      bordered
      size="small"
      tableLayout="fixed"
      pagination={false}
      scroll={{ y: 360 }}
      columns={[
        {
          title: 'Month',
          key: 'month',
          width: 100,
          render: (_t: unknown, row) => formatPayrollMonth(row.month),
        },
        {
          title: 'Date',
          key: 'date',
          width: 110,
          render: (_t: unknown, row) => formatPaymentDate(row.date),
        },
        {
          title: 'Entry',
          key: 'type',
          width: 120,
          render: (_t: unknown, row) =>
            LoanTransactionTypeNames[row.type as LoanTransactionTypeValue] ?? row.type,
        },
        {
          title: 'Amount',
          key: 'amount',
          width: 110,
          align: 'right' as const,
          render: (_t: unknown, row) => formatAmount(signed(row)),
        },
        {
          title: 'Balance',
          key: 'balance',
          width: 110,
          align: 'right' as const,
          render: (_t: unknown, row) => formatAmount(row.balance),
        },
        {
          title: 'From',
          key: 'source',
          width: 130,
          render: (_t: unknown, row) => SOURCE_NAMES[row.source ?? ''] ?? row.source,
        },
        { title: 'Remarks', dataIndex: 'remarks', key: 'remarks' },
      ]}
    />
  );
};

export default LedgerTable;
