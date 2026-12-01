import React, { useEffect } from 'react';
import type { Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, DatePicker, Form, Input, InputNumber, Modal, Radio } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  LoanType,
  LoanTypeNames,
} from 'meteor/idreesia-common/constants/hr/payments';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import {
  formatAmount,
  fromPayrollMonth,
  toPayrollMonth,
} from '../common/payments/payments-display';
import {
  HR_PERSON_LOAN_SUMMARY,
  LOAN_REFETCH_QUERIES,
  REQUEST_HR_LOAN,
  UPDATE_HR_LOAN_REQUEST,
  hrLoanEmployeesSource,
} from './gql';

interface FormValues {
  person?: PickedPerson | null;
  loanType: string;
  amount: number;
  installmentAmount?: number | null;
  startMonth?: Dayjs | null;
  reason?: string;
}

export interface EditableLoan {
  _id: string;
  version: number;
  personId: string;
  loanType: string;
  amount: number;
  installmentAmount: number;
  startMonth?: string | null;
  reason?: string | null;
}

interface Props {
  open: boolean;
  /** Fixes the employee (on the employee's Loans tab). */
  personId?: string;
  /** Edits this request instead of making a new one. */
  loan?: EditableLoan | null;
  onClose(): void;
}

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Requests a loan or salary advance, or changes a request. */
const LoanRequestModal = ({ open, personId, loan, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const options = { refetchQueries: LOAN_REFETCH_QUERIES };
  const [requestLoan, { loading: requesting }] = useMutation(REQUEST_HR_LOAN, options);
  const [updateRequest, { loading: updating }] = useMutation(UPDATE_HR_LOAN_REQUEST, options);

  const person = Form.useWatch('person', form);
  const loanType = Form.useWatch('loanType', form);
  const selectedPersonId = loan?.personId ?? personId ?? person?._id;
  const isAdvance = loanType === LoanType.SALARY_ADVANCE;

  const { data: summaryData } = useQuery(HR_PERSON_LOAN_SUMMARY, {
    variables: { personId: selectedPersonId ?? '' },
    skip: !open || !selectedPersonId,
    fetchPolicy: 'network-only',
  });
  const summary = summaryData?.hrPersonLoanSummary;

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(
      loan
        ? {
            loanType: loan.loanType,
            amount: loan.amount,
            installmentAmount: loan.installmentAmount,
            startMonth: fromPayrollMonth(loan.startMonth),
            reason: loan.reason ?? undefined,
          }
        : { loanType: LoanType.LOAN }
    );
  }, [open]);

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const terms = {
      loanType: values.loanType,
      amount: values.amount,
      installmentAmount: isAdvance ? null : (values.installmentAmount ?? null),
      startMonth: toPayrollMonth(values.startMonth),
      reason: values.reason || null,
    };
    try {
      if (loan) {
        await updateRequest({ variables: { _id: loan._id, version: loan.version, ...terms } });
        message.success('Request updated', 2);
      } else {
        await requestLoan({
          variables: { personId: (personId ?? values.person?._id) as string, ...terms },
        });
        message.success(`${LoanTypeNames[values.loanType as 'loan']} requested`, 2);
      }
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={loan ? 'Edit Loan Request' : 'New Loan Request'}
      open={open}
      width={620}
      okText="Save"
      confirmLoading={requesting || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      {summary && summary.outstanding ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`This employee already owes ${formatAmount(summary.outstanding)} on ${summary.activeLoans} active loan(s).`}
        />
      ) : null}
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        {!personId && !loan ? (
          <PersonPickerField
            fieldName="person"
            fieldLabel="Employee"
            source={hrLoanEmployeesSource}
            drawerTitle="Select Employee"
            required
            requiredMessage="Please select the employee."
            fieldLayout={formItemLayout}
          />
        ) : null}
        <Form.Item name="loanType" label="Type" {...formItemLayout}>
          <Radio.Group
            options={[
              { value: LoanType.LOAN, label: LoanTypeNames.loan },
              { value: LoanType.SALARY_ADVANCE, label: LoanTypeNames['salary-advance'] },
            ]}
          />
        </Form.Item>
        <Form.Item
          name="amount"
          label="Amount"
          rules={[{ required: true, message: 'Please enter the amount.' }]}
          {...formItemLayout}
        >
          <InputNumber min={1} style={{ width: 180 }} />
        </Form.Item>
        {isAdvance ? null : (
          <Form.Item
            name="installmentAmount"
            label="Monthly Installment"
            rules={[{ required: true, message: 'Please enter the monthly installment.' }]}
            {...formItemLayout}
          >
            <InputNumber min={1} style={{ width: 180 }} />
          </Form.Item>
        )}
        <Form.Item
          name="startMonth"
          label="First Deduction"
          extra={
            isAdvance
              ? 'Recovered in full from this month\'s salary. Leave empty for the month after it is paid out.'
              : 'Leave empty to start with the month after it is paid out.'
          }
          {...formItemLayout}
        >
          <DatePicker picker="month" format="MMM YYYY" style={{ width: 180 }} />
        </Form.Item>
        <Form.Item name="reason" label="Reason" {...formItemLayout}>
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default LoanRequestModal;
