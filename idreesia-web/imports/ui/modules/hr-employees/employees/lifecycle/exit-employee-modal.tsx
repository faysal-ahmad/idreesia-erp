import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, DatePicker, Form, Input, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  EXIT_REASONS,
  ExitReasonNames,
} from 'meteor/idreesia-common/constants/hr/employment';

import { EXIT_EMPLOYEE, LIFECYCLE_REFETCH_QUERIES } from '../gql';
import { HR_PERSON_LOAN_SUMMARY } from '../../loans/gql';
import { formatAmount } from '../../common/payments/payments-display';
import { modalFormLayout, toDateVariable } from './shared';

interface FormValues {
  endDate: Dayjs;
  exitReason: string;
  remarks?: string;
}

interface Props {
  personId: string | null;
  personName?: string | null;
  onClose(): void;
}

/** Ends an employee's employment. They stay a karkun. */
const ExitEmployeeModal = ({ personId, personName, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const [exitEmployee, { loading }] = useMutation(EXIT_EMPLOYEE, {
    refetchQueries: LIFECYCLE_REFETCH_QUERIES,
  });
  // Ending employment never blocks on a loan; HR is only told what is owed.
  const { data: loanData } = useQuery(HR_PERSON_LOAN_SUMMARY, {
    variables: { personId: personId ?? '' },
    skip: !personId,
    fetchPolicy: 'network-only',
  });
  const owed = loanData?.hrPersonLoanSummary?.outstanding ?? 0;

  useEffect(() => {
    if (personId) {
      form.setFieldsValue({
        endDate: dayjs().startOf('day'),
        exitReason: undefined,
        remarks: undefined,
      });
    }
  }, [personId]);

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await exitEmployee({
        variables: {
          personId: personId as string,
          endDate: toDateVariable(values.endDate) as string,
          exitReason: values.exitReason,
          remarks: values.remarks || null,
        },
      });
      message.success('Employment ended', 2);
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={`End Employment${personName ? `: ${personName}` : ''}`}
      open={!!personId}
      okText="End Employment"
      okButtonProps={{ danger: true }}
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      {owed > 0 ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={`This employee still owes ${formatAmount(owed)} on loans. Recover it from the final salary, record a repayment, or request a write-off.`}
        />
      ) : null}
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="endDate"
          label="Last Day"
          rules={[{ required: true, message: 'Please enter the date.' }]}
          {...modalFormLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="exitReason"
          label="Reason"
          rules={[{ required: true, message: 'Please select the reason.' }]}
          {...modalFormLayout}
        >
          <Select
            options={EXIT_REASONS.map(reason => ({
              value: reason,
              label: ExitReasonNames[reason],
            }))}
          />
        </Form.Item>
        <Form.Item name="remarks" label="Remarks" {...modalFormLayout}>
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ExitEmployeeModal;
