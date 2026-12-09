import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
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
  Tooltip,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  BonusPaymentMode,
  BonusPaymentModeNames,
  BonusRunStatus,
  BonusRunStatusNames,
  type BonusPaymentModeValue,
  type BonusRunStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import type { BonusRunByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';

import {
  BONUS_RUN_STATUS_COLORS,
  formatAmount,
  formatPaymentDate,
  formatPayrollMonth,
  usePaymentsAccess,
} from '../common/payments/payments-display';
import { describeBonusBasis } from './bonus-types-list';
import {
  ADD_BONUS_LINE,
  APPROVE_BONUS_RUN,
  BONUS_REFETCH_QUERIES,
  BONUS_RUN_BY_ID,
  CANCEL_BONUS_RUN,
  MARK_BONUS_RUN_PAID,
  PAY_BONUS_LINE_SEPARATELY,
  REGENERATE_BONUS_RUN,
  REMOVE_BONUS_LINE,
  RETURN_BONUS_RUN,
  SUBMIT_BONUS_RUN,
  UPDATE_BONUS_LINE,
  WITHDRAW_BONUS_RUN,
  hrBonusEmployeesSource,
} from './gql';
import BonusRunModal from './run-modal';

type Props = RouteComponentProps<{ runId: string }>;

type LineRow = NonNullable<
  NonNullable<NonNullable<BonusRunByIdQuery['bonusRunById']>['lines']>[number]
>;

type ModalName = 'line' | 'add' | 'paid' | 'payLine' | 'edit' | null;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** One bonus run: its lines and the actions its status allows. */
const BonusRunView = ({ match, history }: Props) => {
  const { runId } = match.params;
  const { canManageBonuses, canApproveBonuses } = usePaymentsAccess();
  const [form] = Form.useForm();
  const [returnForm] = Form.useForm<{ returnReason: string }>();
  const [returnOpen, setReturnOpen] = useState(false);
  const [modal, setModal] = useState<ModalName>(null);
  const [line, setLine] = useState<LineRow | null>(null);
  const { data, loading } = useQuery(BONUS_RUN_BY_ID, { variables: { _id: runId } });
  const options = { refetchQueries: BONUS_REFETCH_QUERIES };
  const [submitRun, { loading: submitting }] = useMutation(SUBMIT_BONUS_RUN, options);
  const [withdraw, { loading: withdrawing }] = useMutation(WITHDRAW_BONUS_RUN, options);
  const [returnRun, { loading: returning }] = useMutation(RETURN_BONUS_RUN, options);
  const [approve, { loading: approving }] = useMutation(APPROVE_BONUS_RUN, options);
  const [cancel, { loading: cancelling }] = useMutation(CANCEL_BONUS_RUN, options);
  const [regenerate, { loading: regenerating }] = useMutation(REGENERATE_BONUS_RUN, options);
  const [markPaid, { loading: marking }] = useMutation(MARK_BONUS_RUN_PAID, options);
  const [payLine, { loading: payingLine }] = useMutation(PAY_BONUS_LINE_SEPARATELY, options);
  const [addLine, { loading: adding }] = useMutation(ADD_BONUS_LINE, options);
  const [updateLine, { loading: updatingLine }] = useMutation(UPDATE_BONUS_LINE, options);
  const [removeLine] = useMutation(REMOVE_BONUS_LINE, options);

  const run = data?.bonusRunById;
  useDynamicBreadcrumbs(['HR - Employees', 'Bonuses', run?.name || 'Bonus Run']);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!run?._id) return <Empty description="Bonus run not found" style={{ padding: '80px 0' }} />;

  const status = run.status as BonusRunStatusValue;
  const isDraft = status === BonusRunStatus.DRAFT;
  const isSubmitted = status === BonusRunStatus.SUBMITTED;
  const isApproved = status === BonusRunStatus.APPROVED;
  const withSalary = run.paymentMode === BonusPaymentMode.WITH_SALARY;
  const canEditLines = isDraft && canManageBonuses;
  const lines = (run.lines ?? [])
    .filter((row): row is LineRow => !!row?._id)
    .sort((a, b) => (a.person?.sharedData?.name ?? '').localeCompare(b.person?.sharedData?.name ?? ''));
  const notOnSalary = withSalary && isApproved ? lines.filter(row => !row.paidOn) : [];

  const runAction = (promise: Promise<unknown>, success: string) =>
    promise
      .then(() => message.success(success, 2))
      .catch((error: Error) => message.error(error.message, 5));

  const openModal = (name: ModalName, row: LineRow | null = null) => {
    form.resetFields();
    setLine(row);
    if (name === 'line' && row) form.setFieldsValue({ amount: row.amount, remarks: row.remarks });
    if (name === 'paid' || name === 'payLine') form.setFieldsValue({ paidOn: dayjs() });
    setModal(name);
  };

  const handleReturn = async () => {
    let values: { returnReason: string };
    try {
      values = await returnForm.validateFields();
    } catch {
      return;
    }
    try {
      await returnRun({ variables: { _id: run._id as string, returnReason: values.returnReason } });
      message.success('Run returned to draft', 2);
      setReturnOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const submit = async () => {
    let values: Record<string, any>;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      if (modal === 'line' && line) {
        await updateLine({
          variables: { _id: line._id as string, amount: values.amount, remarks: values.remarks || null },
        });
        message.success('Bonus updated', 2);
      } else if (modal === 'add') {
        await addLine({
          variables: {
            runId: run._id as string,
            personId: (values.person as PickedPerson)._id,
            amount: values.amount ?? null,
            remarks: values.remarks || null,
          },
        });
        message.success('Added to the run', 2);
      } else if (modal === 'paid') {
        await markPaid({
          variables: { _id: run._id as string, paidOn: (values.paidOn as Dayjs).toISOString() },
        });
        message.success('Marked paid', 2);
      } else if (modal === 'payLine' && line) {
        await payLine({
          variables: { _id: line._id as string, paidOn: (values.paidOn as Dayjs).toISOString() },
        });
        message.success('Recorded as paid separately', 2);
      }
      setModal(null);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const paidColumn = (row: LineRow) => {
    if (row.paidOn) {
      return row.salaryId
        ? `With ${formatPayrollMonth(run.salaryMonth)} salary`
        : `On ${formatPaymentDate(row.paidOn)}`;
    }
    if (withSalary && isApproved) return <Tag color="orange">Not on salary yet</Tag>;
    return '';
  };

  const columns = [
    {
      title: 'Employee',
      key: 'person',
      render: (_t: unknown, row: LineRow) =>
        row.person?._id ? (
          <Link to={paths.employeeEditFormPath(row.person._id)}>{row.person.sharedData?.name}</Link>
        ) : null,
    },
    { title: 'Job', key: 'job', width: 160, render: (_t: unknown, row: LineRow) => row.job?.name ?? '' },
    {
      title: 'Salary',
      key: 'basisSalary',
      width: 110,
      align: 'right' as const,
      render: (_t: unknown, row: LineRow) => formatAmount(row.basisSalary),
    },
    {
      title: 'Bonus',
      key: 'amount',
      width: 110,
      align: 'right' as const,
      render: (_t: unknown, row: LineRow) => formatAmount(row.amount),
    },
    { title: 'Remarks', dataIndex: 'remarks', key: 'remarks' },
    ...(isDraft || isSubmitted ? [] : [{ title: 'Paid', key: 'paid', width: 190, render: (_t: unknown, row: LineRow) => paidColumn(row) }]),
    {
      key: 'action',
      width: 90,
      render: (_t: unknown, row: LineRow) => {
        if (canEditLines) {
          return (
            <div className="list-actions-column">
              <Tooltip title="Edit">
                <EditOutlined className="list-actions-icon" onClick={() => openModal('line', row)} />
              </Tooltip>
              <Popconfirm
                title="Remove this person from the run?"
                onConfirm={() =>
                  runAction(removeLine({ variables: { _id: row._id as string } }), 'Removed from the run')
                }
                okText="Yes"
                cancelText="No"
              >
                <Tooltip title="Remove">
                  <DeleteOutlined className="list-actions-icon" />
                </Tooltip>
              </Popconfirm>
            </div>
          );
        }
        if (canManageBonuses && withSalary && isApproved && !row.paidOn) {
          return (
            <Button size="small" type="link" onClick={() => openModal('payLine', row)}>
              Pay separately
            </Button>
          );
        }
        return null;
      },
    },
  ];

  const sections: CollapseProps['items'] = [
    {
      key: 'run',
      label: 'Bonus Run',
      children: (
        <Descriptions
          column={2}
          size="small"
          labelStyle={{ width: 150 }}
          items={
            [
              { key: 'type', label: 'Type', children: run.bonusType?.name },
              { key: 'month', label: 'Month', children: formatPayrollMonth(run.month) },
              { key: 'amount', label: 'Amount', children: describeBonusBasis(run.basis, run.value) },
              {
                key: 'paid',
                label: 'Paid',
                children: withSalary
                  ? `With ${formatPayrollMonth(run.salaryMonth)} salary`
                  : BonusPaymentModeNames[run.paymentMode as BonusPaymentModeValue],
              },
              { key: 'employees', label: 'Employees', children: run.employees },
              { key: 'total', label: 'Total', children: formatAmount(run.total) },
              {
                key: 'status',
                label: 'Status',
                children: (
                  <Tag color={BONUS_RUN_STATUS_COLORS[status]}>{BonusRunStatusNames[status] ?? run.status}</Tag>
                ),
              },
              run.submittedAt
                ? { key: 'submitted', label: 'Submitted On', children: formatPaymentDate(run.submittedAt) }
                : null,
              run.approvedAt
                ? { key: 'approved', label: 'Approved On', children: formatPaymentDate(run.approvedAt) }
                : null,
              run.paidOn ? { key: 'paidOn', label: 'Paid On', children: formatPaymentDate(run.paidOn) } : null,
              run.cancelledAt
                ? { key: 'cancelled', label: 'Cancelled On', children: formatPaymentDate(run.cancelledAt) }
                : null,
              run.remarks ? { key: 'remarks', label: 'Remarks', children: run.remarks } : null,
            ].filter(Boolean) as Array<{ key: string; label: string; children: React.ReactNode }>
          }
        />
      ),
    },
    {
      key: 'lines',
      label: `Bonuses (${lines.length})`,
      extra: canEditLines ? (
        <Button
          size="small"
          icon={<PlusOutlined />}
          onClick={event => {
            event.stopPropagation();
            openModal('add');
          }}
        >
          Add Person
        </Button>
      ) : null,
      children: (
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={lines}
          columns={columns}
          bordered
          size="small"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: 480 }}
        />
      ),
    },
  ];

  const modalTitles: Record<Exclude<ModalName, null | 'edit'>, string> = {
    line: `Edit Bonus${line?.person?.sharedData?.name ? ` of ${line.person.sharedData.name}` : ''}`,
    add: 'Add Person to the Run',
    paid: 'Mark Run Paid',
    payLine: `Pay ${line?.person?.sharedData?.name ?? ''} Separately`,
  };

  return (
    <div className="visitor-form-with-side" style={{ maxWidth: 1100 }}>
      {notOnSalary.length ? (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message={`${notOnSalary.length} bonus(es) are not on a salary yet. They are added when the ${formatPayrollMonth(run.salaryMonth)} salaries are created; someone with no salary that month can be paid separately.`}
        />
      ) : null}
      {isDraft && run.returnReason ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`Returned on ${formatPaymentDate(run.returnedAt)}: ${run.returnReason}`}
        />
      ) : null}
      <Collapse className="visitor-form-sections" defaultActiveKey={['run', 'lines']} items={sections} />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.bonusesPath)}>Back</Button>
        {!withSalary && status !== BonusRunStatus.CANCELLED ? (
          <Button icon={<PrinterOutlined />} onClick={() => history.push(paths.bonusRunReceiptsPath(run._id as string))}>
            Receipts
          </Button>
        ) : null}
        {canManageBonuses && (isDraft || isSubmitted || isApproved) ? (
          <Popconfirm
            title={
              withSalary && isApproved
                ? 'Cancel this run? Its bonuses come off the salaries they were added to.'
                : 'Cancel this run?'
            }
            onConfirm={() => runAction(cancel({ variables: { _id: run._id as string } }), 'Run cancelled')}
            okText="Yes"
            cancelText="No"
          >
            <Button loading={cancelling}>Cancel Run</Button>
          </Popconfirm>
        ) : null}
        {canEditLines ? (
          <>
            <Button onClick={() => setModal('edit')}>Edit Run</Button>
            <Popconfirm
              title="Recalculate every line from current salaries? Your changes to the lines are lost."
              onConfirm={() =>
                runAction(
                  regenerate({ variables: { _id: run._id as string, version: run.version as number } }),
                  'Recalculated'
                )
              }
              okText="Recalculate"
              cancelText="No"
            >
              <Button loading={regenerating}>Recalculate</Button>
            </Popconfirm>
          </>
        ) : null}
        {canEditLines ? (
          <Popconfirm
            title="Submit this run for approval? It can't be changed while it waits."
            onConfirm={() => runAction(submitRun({ variables: { _id: run._id as string } }), 'Run submitted')}
            okText="Submit"
            cancelText="No"
          >
            <Button type="primary" loading={submitting}>
              Submit for Approval
            </Button>
          </Popconfirm>
        ) : null}
        {isSubmitted && canManageBonuses ? (
          <Popconfirm
            title="Withdraw this run back to draft?"
            onConfirm={() => runAction(withdraw({ variables: { _id: run._id as string } }), 'Run withdrawn')}
            okText="Withdraw"
            cancelText="No"
          >
            <Button loading={withdrawing}>Withdraw</Button>
          </Popconfirm>
        ) : null}
        {isSubmitted && canApproveBonuses ? (
          <>
            <Button
              danger
              loading={returning}
              onClick={() => {
                returnForm.resetFields();
                setReturnOpen(true);
              }}
            >
              Return
            </Button>
            <Popconfirm
              title={`Approve ${lines.length} bonuses totalling ${formatAmount(run.total)}?`}
              onConfirm={() => runAction(approve({ variables: { _id: run._id as string } }), 'Run approved')}
              okText="Approve"
              cancelText="No"
            >
              <Button type="primary" loading={approving}>
                Approve
              </Button>
            </Popconfirm>
          </>
        ) : null}
        {isApproved && !withSalary && canManageBonuses ? (
          <Button type="primary" onClick={() => openModal('paid')}>
            Mark Paid
          </Button>
        ) : null}
      </Space>
      <AuditInfo record={run} />

      <Modal
        title="Return Bonus Run"
        open={returnOpen}
        okText="Return to Draft"
        okButtonProps={{ danger: true }}
        confirmLoading={returning}
        onOk={handleReturn}
        onCancel={() => setReturnOpen(false)}
        forceRender
      >
        <Form form={returnForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="returnReason"
            label="What needs changing"
            rules={[{ required: true, message: 'Please say what needs changing.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={modal && modal !== 'edit' ? modalTitles[modal] : ''}
        open={!!modal && modal !== 'edit'}
        okText="Save"
        confirmLoading={adding || updatingLine || marking || payingLine}
        onOk={submit}
        onCancel={() => setModal(null)}
        width={600}
        forceRender
      >
        <Form form={form} layout="horizontal" style={{ width: '100%' }}>
          {modal === 'add' ? (
            <PersonPickerField
              fieldName="person"
              fieldLabel="Employee"
              source={hrBonusEmployeesSource}
              drawerTitle="Select Employee"
              required
              requiredMessage="Please select the employee."
              fieldLayout={formItemLayout}
            />
          ) : null}
          {modal === 'line' || modal === 'add' ? (
            <>
              <Form.Item
                name="amount"
                label="Bonus"
                extra={modal === 'add' ? 'Leave empty to work it out like the others.' : undefined}
                rules={modal === 'line' ? [{ required: true, message: 'Please enter the amount.' }] : []}
                {...formItemLayout}
              >
                <InputNumber min={0} style={{ width: 180 }} />
              </Form.Item>
              <Form.Item name="remarks" label="Remarks" {...formItemLayout}>
                <Input.TextArea rows={2} />
              </Form.Item>
            </>
          ) : null}
          {modal === 'paid' || modal === 'payLine' ? (
            <Form.Item
              name="paidOn"
              label="Paid On"
              rules={[{ required: true, message: 'Please enter the date.' }]}
              {...formItemLayout}
            >
              <DatePicker format="DD MMM YYYY" style={{ width: 180 }} />
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
      <BonusRunModal
        open={modal === 'edit'}
        run={{
          _id: run._id as string,
          version: run.version as number,
          name: run.name as string,
          bonusTypeId: run.bonusTypeId as string,
          month: run.month as string,
          basis: run.basis as string,
          value: run.value as number,
          paymentMode: run.paymentMode as string,
          salaryMonth: run.salaryMonth,
          remarks: run.remarks,
        }}
        onClose={() => setModal(null)}
      />
    </div>
  );
};

export default BonusRunView;
