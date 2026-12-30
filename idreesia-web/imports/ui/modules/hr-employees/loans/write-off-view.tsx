import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Alert,
  Button,
  Collapse,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Tag,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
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
  LOAN_STATUS_COLORS,
  usePaymentsAccess,
  WRITE_OFF_STATUS_COLORS,
} from '../common/payments/payments-display';
import {
  APPROVE_HR_LOAN_WRITE_OFF,
  CANCEL_HR_LOAN_WRITE_OFF,
  HR_LOAN_WRITE_OFF_BY_ID,
  LOAN_REFETCH_QUERIES,
  REJECT_HR_LOAN_WRITE_OFF,
  UPDATE_HR_LOAN_WRITE_OFF,
} from './gql';
import LedgerTable, { type LedgerRow } from './ledger-table';

type Props = RouteComponentProps<{ writeOffId: string }>;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** One write-off request, with the loan it is for. */
const LoanWriteOffView = ({ match, history }: Props) => {
  const { writeOffId } = match.params;
  const { canManageLoans, canApproveWriteOffs } = usePaymentsAccess();
  const [form] = Form.useForm();
  const [modal, setModal] = useState<'edit' | 'reject' | null>(null);
  const { data, loading } = useQuery(HR_LOAN_WRITE_OFF_BY_ID, { variables: { _id: writeOffId } });
  const options = { refetchQueries: LOAN_REFETCH_QUERIES };
  const [approve, { loading: approving }] = useMutation(APPROVE_HR_LOAN_WRITE_OFF, options);
  const [reject, { loading: rejecting }] = useMutation(REJECT_HR_LOAN_WRITE_OFF, options);
  const [cancel, { loading: cancelling }] = useMutation(CANCEL_HR_LOAN_WRITE_OFF, options);
  const [update, { loading: updating }] = useMutation(UPDATE_HR_LOAN_WRITE_OFF, options);

  const writeOff = data?.hrLoanWriteOffById;
  const personName = writeOff?.person?.sharedData?.name;
  useDynamicBreadcrumbs(['HR - Employees', 'Write-offs', personName || 'Write-off']);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!writeOff?._id) {
    return <Empty description="Write-off not found" style={{ padding: '80px 0' }} />;
  }

  const status = writeOff.status as LoanWriteOffStatusValue;
  const isRequested = status === LoanWriteOffStatus.REQUESTED;
  const loan = writeOff.loan;
  const owedNow = loan?.outstanding ?? 0;
  const tooMuch = isRequested && (writeOff.amount ?? 0) > owedNow;
  const run = (promise: Promise<unknown>, success: string) =>
    promise
      .then(() => message.success(success, 2))
      .catch((error: Error) => message.error(error.message, 5));

  const openModal = (name: 'edit' | 'reject') => {
    form.resetFields();
    if (name === 'edit') form.setFieldsValue({ amount: writeOff.amount, reason: writeOff.reason });
    setModal(name);
  };

  const submit = async () => {
    let values: Record<string, any>;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      if (modal === 'edit') {
        await update({
          variables: {
            _id: writeOff._id as string,
            version: writeOff.version as number,
            amount: values.amount,
            reason: values.reason,
          },
        });
        message.success('Write-off updated', 2);
      } else {
        await reject({
          variables: { _id: writeOff._id as string, rejectionReason: values.rejectionReason || null },
        });
        message.success('Write-off rejected', 2);
      }
      setModal(null);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const fullWriteOff = (writeOff.amount ?? 0) >= owedNow;
  const sections: CollapseProps['items'] = [
    {
      key: 'writeOff',
      label: 'Write-off',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={
            [
              {
                key: 'employee',
                label: 'Employee',
                children: writeOff.person?._id ? (
                  <Link to={`${paths.employeeEditFormPath(writeOff.person._id)}?default-active-tab=loans`}>
                    {personName}
                  </Link>
                ) : (
                  ''
                ),
              },
              { key: 'amount', label: 'Amount to Write Off', children: formatAmount(writeOff.amount) },
              { key: 'reason', label: 'Reason', children: writeOff.reason },
              {
                key: 'status',
                label: 'Status',
                children: (
                  <Tag color={WRITE_OFF_STATUS_COLORS[status]}>
                    {LoanWriteOffStatusNames[status] ?? writeOff.status}
                  </Tag>
                ),
              },
              { key: 'requested', label: 'Requested On', children: formatPaymentDate(writeOff.createdAt) },
              writeOff.approvedAt
                ? { key: 'approved', label: 'Approved On', children: formatPaymentDate(writeOff.approvedAt) }
                : null,
              writeOff.rejectedAt
                ? { key: 'rejected', label: 'Rejected On', children: formatPaymentDate(writeOff.rejectedAt) }
                : null,
              writeOff.rejectionReason
                ? { key: 'rejectionReason', label: 'Rejection Reason', children: writeOff.rejectionReason }
                : null,
              writeOff.cancelledAt
                ? { key: 'cancelled', label: 'Cancelled On', children: formatPaymentDate(writeOff.cancelledAt) }
                : null,
            ].filter(Boolean) as Array<{ key: string; label: string; children: React.ReactNode }>
          }
        />
      ),
    },
    {
      key: 'loan',
      label: 'Loan',
      className: 'visitor-form-section-flush',
      children: loan ? (
        <>
          <div className="visitor-form-section-flush-details">
            <Descriptions
              column={1}
              size="small"
              labelStyle={{ width: 180 }}
              items={[
                {
                  key: 'loan',
                  label: 'Loan',
                  children: (
                    <Link to={paths.loanPath(loan._id as string)}>
                      {LoanTypeNames[loan.loanType as LoanTypeValue] ?? loan.loanType} of{' '}
                      {formatAmount(loan.amount)}
                    </Link>
                  ),
                },
                { key: 'outstanding', label: 'Owed Now', children: formatAmount(owedNow) },
                {
                  key: 'status',
                  label: 'Loan Status',
                  children: (
                    <Tag color={LOAN_STATUS_COLORS[loan.status as LoanStatusValue]}>
                      {LoanStatusNames[loan.status as LoanStatusValue] ?? loan.status}
                    </Tag>
                  ),
                },
                { key: 'reason', label: 'Loan Reason', children: loan.reason || '-' },
              ]}
            />
          </div>
          <LedgerTable rows={(loan.transactions ?? []).filter(Boolean) as LedgerRow[]} />
        </>
      ) : null,
    },
  ];

  return (
    <div className="visitor-form">
      {tooMuch ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`Only ${formatAmount(owedNow)} is owed now, less than this write-off. Change the amount before it can be approved.`}
        />
      ) : null}
      <Collapse className="visitor-form-sections" defaultActiveKey={['writeOff', 'loan']} items={sections} />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.loanWriteOffsPath)}>Back</Button>
        {isRequested && canManageLoans ? (
          <>
            <Popconfirm
              title="Cancel this write-off request?"
              onConfirm={() => run(cancel({ variables: { _id: writeOff._id as string } }), 'Write-off cancelled')}
              okText="Yes"
              cancelText="No"
            >
              <Button loading={cancelling}>Cancel Request</Button>
            </Popconfirm>
            <Button onClick={() => openModal('edit')}>Edit</Button>
          </>
        ) : null}
        {isRequested && canApproveWriteOffs ? (
          <>
            <Button danger loading={rejecting} onClick={() => openModal('reject')}>
              Reject
            </Button>
            <Popconfirm
              title={
                fullWriteOff
                  ? 'Approve? This writes off everything owed and closes the loan.'
                  : `Approve? ${formatAmount(owedNow - (writeOff.amount ?? 0))} will still be owed.`
              }
              onConfirm={() => run(approve({ variables: { _id: writeOff._id as string } }), 'Write-off approved')}
              okText="Approve"
              cancelText="No"
              disabled={tooMuch}
            >
              <Button type="primary" loading={approving} disabled={tooMuch}>
                Approve
              </Button>
            </Popconfirm>
          </>
        ) : null}
      </Space>
      <AuditInfo record={writeOff} />

      <Modal
        title={modal === 'edit' ? 'Edit Write-off' : 'Reject Write-off'}
        open={!!modal}
        okText={modal === 'edit' ? 'Save' : 'Reject'}
        okButtonProps={{ danger: modal === 'reject' }}
        confirmLoading={updating || rejecting}
        onOk={submit}
        onCancel={() => setModal(null)}
        forceRender
      >
        <Form form={form} layout="horizontal" style={{ width: '100%' }}>
          {modal === 'edit' ? (
            <>
              <Form.Item
                name="amount"
                label="Amount"
                extra={`Owed now: ${formatAmount(owedNow)}`}
                rules={[{ required: true, message: 'Please enter the amount.' }]}
                {...formItemLayout}
              >
                <InputNumber min={1} max={owedNow || undefined} style={{ width: 180 }} />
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
          ) : (
            <Form.Item name="rejectionReason" label="Reason" {...formItemLayout}>
              <Input.TextArea rows={3} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default LoanWriteOffView;
