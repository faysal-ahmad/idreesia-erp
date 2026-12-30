import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Alert,
  Button,
  Collapse,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Table,
  Tag,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  LoanStatus,
  LoanStatusNames,
  LoanTypeNames,
  LoanWriteOffStatus,
  LoanWriteOffStatusNames,
  type LoanStatusValue,
  type LoanTypeValue,
  type LoanWriteOffStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';

import {
  formatAmount,
  formatPaymentDate,
  formatPayrollMonth,
  fromPayrollMonth,
  LOAN_STATUS_COLORS,
  toPayrollMonth,
  usePaymentsAccess,
  WRITE_OFF_STATUS_COLORS,
} from '../common/payments/payments-display';
import {
  APPROVE_HR_LOAN,
  CANCEL_HR_LOAN,
  DISBURSE_HR_LOAN,
  HR_LOAN_BY_ID,
  LOAN_REFETCH_QUERIES,
  RECORD_HR_LOAN_REPAYMENT,
  REJECT_HR_LOAN,
  REQUEST_HR_LOAN_WRITE_OFF,
  RESCHEDULE_HR_LOAN,
} from './gql';
import LedgerTable, { type LedgerRow } from './ledger-table';
import OutstandingLoansAlert from './outstanding-loans-alert';
import LoanRequestModal from './request-modal';

type Props = RouteComponentProps<{ loanId: string }>;

type ModalName = 'reject' | 'disburse' | 'repayment' | 'reschedule' | 'writeOff' | 'edit' | null;

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** One loan or salary advance, its ledger, and the actions its status allows. */
const LoanView = ({ match, history }: Props) => {
  const { loanId } = match.params;
  const { canManageLoans, canApproveLoans } = usePaymentsAccess();
  const [form] = Form.useForm();
  const [modal, setModal] = useState<ModalName>(null);
  const { data, loading } = useQuery(HR_LOAN_BY_ID, { variables: { _id: loanId } });
  const options = { refetchQueries: LOAN_REFETCH_QUERIES };
  const [approve, { loading: approving }] = useMutation(APPROVE_HR_LOAN, options);
  const [reject, { loading: rejecting }] = useMutation(REJECT_HR_LOAN, options);
  const [cancel, { loading: cancelling }] = useMutation(CANCEL_HR_LOAN, options);
  const [disburse, { loading: disbursing }] = useMutation(DISBURSE_HR_LOAN, options);
  const [repay, { loading: repaying }] = useMutation(RECORD_HR_LOAN_REPAYMENT, options);
  const [reschedule, { loading: rescheduling }] = useMutation(RESCHEDULE_HR_LOAN, options);
  const [requestWriteOff, { loading: writingOff }] = useMutation(REQUEST_HR_LOAN_WRITE_OFF, options);

  const loan = data?.hrLoanById;
  const personName = loan?.person?.sharedData?.name;
  useDynamicBreadcrumbs(['HR - Employees', 'Loans', personName || 'Loan']);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!loan?._id) {
    return <Empty description="Loan not found" style={{ padding: '80px 0' }} />;
  }

  const status = loan.status as LoanStatusValue;
  const isActive = status === LoanStatus.ACTIVE;
  const writeOffs = (loan.writeOffs ?? []).filter(Boolean);
  const pendingWriteOff = writeOffs.find(w => w?.status === LoanWriteOffStatus.REQUESTED);
  const run = (promise: Promise<unknown>, success: string) =>
    promise
      .then(() => message.success(success, 2))
      .catch((error: Error) => message.error(error.message, 5));

  const openModal = (name: ModalName) => {
    form.resetFields();
    if (name === 'disburse') {
      form.setFieldsValue({ disbursedOn: dayjs(), startMonth: fromPayrollMonth(loan.startMonth) });
    } else if (name === 'repayment') {
      form.setFieldsValue({ date: dayjs() });
    } else if (name === 'reschedule') {
      form.setFieldsValue({
        installmentAmount: loan.installmentAmount,
        startMonth: fromPayrollMonth(loan.startMonth),
      });
    } else if (name === 'writeOff') {
      form.setFieldsValue({ amount: loan.outstanding });
    }
    setModal(name);
  };

  const submit = async () => {
    let values: Record<string, any>;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const _id = loan._id as string;
    try {
      if (modal === 'reject') {
        await reject({ variables: { _id, rejectionReason: values.rejectionReason || null } });
        message.success('Loan rejected', 2);
      } else if (modal === 'disburse') {
        await disburse({
          variables: {
            _id,
            disbursedOn: (values.disbursedOn as Dayjs).toISOString(),
            startMonth: toPayrollMonth(values.startMonth),
          },
        });
        message.success('Recorded as paid out', 2);
      } else if (modal === 'repayment') {
        await repay({
          variables: {
            _id,
            amount: values.amount,
            date: (values.date as Dayjs).toISOString(),
            remarks: values.remarks || null,
          },
        });
        message.success('Repayment recorded', 2);
      } else if (modal === 'reschedule') {
        await reschedule({
          variables: {
            _id,
            version: loan.version as number,
            installmentAmount: values.installmentAmount,
            startMonth: toPayrollMonth(values.startMonth) as string,
          },
        });
        message.success('Loan rescheduled', 2);
      } else if (modal === 'writeOff') {
        await requestWriteOff({
          variables: { loanId: _id, amount: values.amount, reason: values.reason },
        });
        message.success('Write-off requested; it needs approval', 3);
      }
      setModal(null);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const details = [
    {
      key: 'employee',
      label: 'Employee',
      children: loan.person?._id ? (
        <Link to={`${paths.employeeEditFormPath(loan.person._id)}?default-active-tab=loans`}>
          {personName}
        </Link>
      ) : (
        ''
      ),
    },
    { key: 'job', label: 'Job', children: loan.person?.employeeData?.job?.name ?? '-' },
    {
      key: 'type',
      label: 'Type',
      children: (
        <Space size={4}>
          {LoanTypeNames[loan.loanType as LoanTypeValue] ?? loan.loanType}
          {loan.isLegacy ? <Tag>Migrated from salary sheets</Tag> : null}
        </Space>
      ),
    },
    { key: 'amount', label: 'Amount', children: formatAmount(loan.amount) },
    { key: 'outstanding', label: 'Outstanding', children: formatAmount(loan.outstanding) },
    {
      key: 'installment',
      label: 'Monthly Deduction',
      children: loan.startMonth
        ? `${formatAmount(loan.installmentAmount)} from ${formatPayrollMonth(loan.startMonth)}`
        : formatAmount(loan.installmentAmount),
    },
    { key: 'reason', label: 'Reason', children: loan.reason || '-' },
    {
      key: 'status',
      label: 'Status',
      children: (
        <Tag color={LOAN_STATUS_COLORS[status]}>{LoanStatusNames[status] ?? loan.status}</Tag>
      ),
    },
    loan.approvedAt ? { key: 'approved', label: 'Approved On', children: formatPaymentDate(loan.approvedAt) } : null,
    loan.disbursedOn ? { key: 'disbursed', label: 'Paid Out On', children: formatPaymentDate(loan.disbursedOn) } : null,
    loan.settledOn ? { key: 'settled', label: 'Settled On', children: formatPaymentDate(loan.settledOn) } : null,
    loan.writtenOffAt ? { key: 'writtenOff', label: 'Written Off On', children: formatPaymentDate(loan.writtenOffAt) } : null,
    loan.rejectedAt ? { key: 'rejected', label: 'Rejected On', children: formatPaymentDate(loan.rejectedAt) } : null,
    loan.rejectionReason ? { key: 'rejectionReason', label: 'Rejection Reason', children: loan.rejectionReason } : null,
    loan.cancelledAt ? { key: 'cancelled', label: 'Cancelled On', children: formatPaymentDate(loan.cancelledAt) } : null,
  ].filter(Boolean) as Array<{ key: string; label: string; children: React.ReactNode }>;

  const sections: CollapseProps['items'] = [
    {
      key: 'loan',
      label: 'Loan',
      children: <Descriptions column={1} size="small" labelStyle={{ width: 180 }} items={details} />,
    },
    {
      key: 'ledger',
      label: 'Ledger',
      className: 'visitor-form-section-flush',
      children: <LedgerTable rows={(loan.transactions ?? []).filter(Boolean) as LedgerRow[]} />,
    },
  ];
  if (writeOffs.length) {
    sections.push({
      key: 'writeOffs',
      label: 'Write-offs',
      className: 'visitor-form-section-flush',
      children: (
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={writeOffs}
          bordered
          size="small"
          pagination={false}
          columns={[
            {
              title: 'Requested',
              key: 'createdAt',
              width: 120,
              render: (_t: unknown, row) => (
                <Link to={paths.loanWriteOffPath(row?._id as string)}>
                  {formatPaymentDate(row?.createdAt)}
                </Link>
              ),
            },
            {
              title: 'Amount',
              key: 'amount',
              width: 110,
              align: 'right' as const,
              render: (_t: unknown, row) => formatAmount(row?.amount),
            },
            { title: 'Reason', key: 'reason', render: (_t: unknown, row) => row?.reason },
            {
              title: 'Status',
              key: 'status',
              width: 120,
              render: (_t: unknown, row) => (
                <Tag color={WRITE_OFF_STATUS_COLORS[row?.status as LoanWriteOffStatusValue]}>
                  {LoanWriteOffStatusNames[row?.status as LoanWriteOffStatusValue] ?? row?.status}
                </Tag>
              ),
            },
          ]}
        />
      ),
    });
  }

  const modalTitles: Record<Exclude<ModalName, null | 'edit'>, string> = {
    reject: 'Reject Loan',
    disburse: 'Record Paid Out',
    repayment: 'Record Repayment',
    reschedule: 'Reschedule Deductions',
    writeOff: 'Request Write-off',
  };

  return (
    <div>
      {status === LoanStatus.REQUESTED && loan.personId ? (
        <OutstandingLoansAlert personId={loan.personId} />
      ) : null}
      {pendingWriteOff ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message={
            <>
              A write-off of {formatAmount(pendingWriteOff.amount)} is waiting for approval.{' '}
              <Link to={paths.loanWriteOffPath(pendingWriteOff._id as string)}>Open it</Link>
            </>
          }
        />
      ) : null}
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['loan', 'ledger', 'writeOffs']}
        items={sections}
      />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.loansPath)}>Back</Button>
        {canManageLoans && (status === LoanStatus.REQUESTED || status === LoanStatus.APPROVED) ? (
          <Popconfirm
            title="Cancel this loan?"
            onConfirm={() => run(cancel({ variables: { _id: loan._id as string } }), 'Loan cancelled')}
            okText="Yes"
            cancelText="No"
          >
            <Button loading={cancelling}>Cancel Loan</Button>
          </Popconfirm>
        ) : null}
        {canManageLoans && status === LoanStatus.REQUESTED ? (
          <Button onClick={() => setModal('edit')}>Edit Request</Button>
        ) : null}
        {canApproveLoans && status === LoanStatus.REQUESTED ? (
          <>
            <Button danger loading={rejecting} onClick={() => openModal('reject')}>
              Reject
            </Button>
            <Popconfirm
              title="Approve this loan?"
              onConfirm={() => run(approve({ variables: { _id: loan._id as string } }), 'Loan approved')}
              okText="Approve"
              cancelText="No"
            >
              <Button type="primary" loading={approving}>
                Approve
              </Button>
            </Popconfirm>
          </>
        ) : null}
        {canManageLoans && status === LoanStatus.APPROVED ? (
          <Button type="primary" onClick={() => openModal('disburse')}>
            Record Paid Out
          </Button>
        ) : null}
        {canManageLoans && isActive ? (
          <>
            <Button onClick={() => openModal('reschedule')}>Reschedule</Button>
            <Button onClick={() => openModal('repayment')}>Record Repayment</Button>
            {!pendingWriteOff ? (
              <Button danger onClick={() => openModal('writeOff')}>
                Request Write-off
              </Button>
            ) : null}
          </>
        ) : null}
      </Space>
      <AuditInfo record={loan} />

      <Modal
        title={modal && modal !== 'edit' ? modalTitles[modal] : ''}
        open={!!modal && modal !== 'edit'}
        okText="Save"
        okButtonProps={{ danger: modal === 'reject' || modal === 'writeOff' }}
        confirmLoading={rejecting || disbursing || repaying || rescheduling || writingOff}
        onOk={submit}
        onCancel={() => setModal(null)}
        width={560}
        forceRender
      >
        <Form form={form} layout="horizontal" style={{ width: '100%' }}>
          {modal === 'reject' ? (
            <Form.Item name="rejectionReason" label="Reason" {...formItemLayout}>
              <Input.TextArea rows={3} />
            </Form.Item>
          ) : null}
          {modal === 'disburse' ? (
            <>
              <Form.Item
                name="disbursedOn"
                label="Paid Out On"
                rules={[{ required: true, message: 'Please enter the date.' }]}
                {...formItemLayout}
              >
                <DatePicker format="DD MMM YYYY" style={{ width: 180 }} />
              </Form.Item>
              <Form.Item
                name="startMonth"
                label="First Deduction"
                extra="Leave empty for the month after it is paid out."
                {...formItemLayout}
              >
                <DatePicker picker="month" format="MMM YYYY" style={{ width: 180 }} />
              </Form.Item>
            </>
          ) : null}
          {modal === 'repayment' ? (
            <>
              <Form.Item
                name="amount"
                label="Amount"
                extra={`Outstanding: ${formatAmount(loan.outstanding)}`}
                rules={[{ required: true, message: 'Please enter the amount.' }]}
                {...formItemLayout}
              >
                <InputNumber min={1} max={loan.outstanding ?? undefined} style={{ width: 180 }} />
              </Form.Item>
              <Form.Item
                name="date"
                label="Date"
                rules={[{ required: true, message: 'Please enter the date.' }]}
                {...formItemLayout}
              >
                <DatePicker format="DD MMM YYYY" style={{ width: 180 }} />
              </Form.Item>
              <Form.Item name="remarks" label="Remarks" {...formItemLayout}>
                <Input.TextArea rows={2} />
              </Form.Item>
            </>
          ) : null}
          {modal === 'reschedule' ? (
            <>
              <Form.Item
                name="installmentAmount"
                label="Monthly Deduction"
                rules={[{ required: true, message: 'Please enter the amount.' }]}
                {...formItemLayout}
              >
                <InputNumber min={1} style={{ width: 180 }} />
              </Form.Item>
              <Form.Item
                name="startMonth"
                label="Deduct From"
                extra="A later month pauses deductions until then."
                rules={[{ required: true, message: 'Please choose the month.' }]}
                {...formItemLayout}
              >
                <DatePicker picker="month" format="MMM YYYY" style={{ width: 180 }} />
              </Form.Item>
            </>
          ) : null}
          {modal === 'writeOff' ? (
            <>
              <Form.Item
                name="amount"
                label="Amount"
                extra={`Outstanding: ${formatAmount(loan.outstanding)}. Less than that leaves the rest to be repaid.`}
                rules={[{ required: true, message: 'Please enter the amount.' }]}
                {...formItemLayout}
              >
                <InputNumber min={1} max={loan.outstanding ?? undefined} style={{ width: 180 }} />
              </Form.Item>
              <Form.Item
                name="reason"
                label="Reason"
                rules={[{ required: true, message: 'Please give the reason.' }]}
                {...formItemLayout}
              >
                <Input.TextArea rows={3} />
              </Form.Item>
            </>
          ) : null}
        </Form>
      </Modal>
      <LoanRequestModal
        open={modal === 'edit'}
        loan={{
          _id: loan._id as string,
          version: loan.version as number,
          personId: loan.personId as string,
          loanType: loan.loanType as string,
          amount: loan.amount as number,
          installmentAmount: loan.installmentAmount as number,
          startMonth: loan.startMonth,
          reason: loan.reason,
        }}
        onClose={() => setModal(null)}
      />
    </div>
  );
};

export default LoanView;
