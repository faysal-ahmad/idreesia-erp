import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  type BenefitLineValue,
  toBenefitAmounts,
  toBenefitLines,
} from '/imports/ui/modules/hr-employees/benefits';
import {
  formatPayrollMonth,
  toPayrollMonth,
} from '/imports/ui/modules/hr-employees/common/payments/payments-display';

import { CHANGE_EMPLOYEE_PAY, LIFECYCLE_REFETCH_QUERIES } from '../gql';
import { modalFormLayout, PayFields } from './shared';

interface FormValues {
  effectiveMonth: Dayjs;
  salary: number;
  benefits?: Record<string, number | null>;
  remarks?: string;
}

interface Props {
  personId: string;
  open: boolean;
  currentSalary?: number | null;
  currentBenefits?: readonly (BenefitLineValue | null)[] | null;
  onClose(): void;
}

/**
 * Changes an employee's salary and benefits from a salary month on. It is
 * recorded in their history, and their salary rows from that month take it.
 */
const ChangePayModal = ({ personId, open, currentSalary, currentBenefits, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const [changeEmployeePay, { loading }] = useMutation(CHANGE_EMPLOYEE_PAY, {
    refetchQueries: [...LIFECYCLE_REFETCH_QUERIES, 'salariesByMonth'],
  });

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        effectiveMonth: dayjs().startOf('month'),
        salary: currentSalary ?? 0,
        benefits: toBenefitAmounts(currentBenefits),
        remarks: undefined,
      });
    }
  }, [open]);

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      const result = await changeEmployeePay({
        variables: {
          personId,
          salary: values.salary ?? 0,
          benefits: toBenefitLines(values.benefits),
          effectiveMonth: toPayrollMonth(values.effectiveMonth) as string,
          remarks: values.remarks || null,
        },
      });
      const skipped = (result.data?.changeEmployeePay?.skippedApprovedMonths ?? []).filter(Boolean);
      if (skipped.length) {
        message.warning(
          `Salary & benefits changed. Approved salary sheets kept the old pay: ${skipped
            .map(month => formatPayrollMonth(month))
            .join(', ')}.`,
          8
        );
      } else {
        message.success('Salary & benefits changed', 2);
      }
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title="Change Salary & Benefits"
      open={open}
      okText="Save"
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="effectiveMonth"
          label="From Month"
          extra="Salary sheets from this month on get the new pay."
          rules={[{ required: true, message: 'Please choose the month.' }]}
          {...modalFormLayout}
        >
          <DatePicker picker="month" format="MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <PayFields
          currentBenefitTypeIds={(currentBenefits ?? [])
            .map(line => line?.benefitTypeId)
            .filter((id): id is string => !!id)}
        />
        <Form.Item name="remarks" label="Remarks" {...modalFormLayout}>
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ChangePayModal;
