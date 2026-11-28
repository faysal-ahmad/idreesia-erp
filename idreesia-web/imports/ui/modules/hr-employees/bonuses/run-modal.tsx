import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, InputNumber, Modal, Radio, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  BonusBasis,
  BonusBasisNames,
  BonusPaymentMode,
  BonusPaymentModeNames,
} from 'meteor/idreesia-common/constants/hr/payments';

import { fromPayrollMonth, toPayrollMonth } from '../common/payments/payments-display';
import {
  ALL_BONUS_TYPES,
  BONUS_REFETCH_QUERIES,
  CREATE_BONUS_RUN,
  UPDATE_BONUS_RUN,
} from './gql';

interface FormValues {
  bonusTypeId: string;
  name: string;
  month: Dayjs;
  basis: string;
  value: number;
  paymentMode: string;
  salaryMonth?: Dayjs | null;
  remarks?: string;
}

export interface EditableRun {
  _id: string;
  version: number;
  name: string;
  bonusTypeId: string;
  month: string;
  basis: string;
  value: number;
  paymentMode: string;
  salaryMonth?: string | null;
  remarks?: string | null;
}

interface Props {
  open: boolean;
  run?: EditableRun | null;
  onClose(createdId?: string): void;
}

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Creates a bonus run, or changes a draft's terms. */
const BonusRunModal = ({ open, run, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { data: typesData } = useQuery(ALL_BONUS_TYPES, { skip: !open });
  const options = { refetchQueries: BONUS_REFETCH_QUERIES };
  const [createRun, { loading: creating }] = useMutation(CREATE_BONUS_RUN, options);
  const [updateRun, { loading: updating }] = useMutation(UPDATE_BONUS_RUN, options);
  const basis = Form.useWatch('basis', form);
  const paymentMode = Form.useWatch('paymentMode', form);

  const bonusTypes = (typesData?.allBonusTypes ?? []).filter(
    type => type?._id && (type.isActive || type._id === run?.bonusTypeId)
  );

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (run) {
      form.setFieldsValue({
        bonusTypeId: run.bonusTypeId,
        name: run.name,
        month: fromPayrollMonth(run.month) ?? dayjs(),
        basis: run.basis,
        value: run.value,
        paymentMode: run.paymentMode,
        salaryMonth: fromPayrollMonth(run.salaryMonth),
        remarks: run.remarks ?? undefined,
      });
    } else {
      form.setFieldsValue({
        month: dayjs().startOf('month'),
        basis: BonusBasis.SALARY_MULTIPLE,
        value: 1,
        paymentMode: BonusPaymentMode.SEPARATE,
      });
    }
  }, [open]);

  // A type pre-fills its name, basis and value.
  const handleTypeChange = (bonusTypeId: string) => {
    const bonusType = bonusTypes.find(type => type?._id === bonusTypeId);
    const month = form.getFieldValue('month') as Dayjs | undefined;
    form.setFieldsValue({
      name: `${bonusType?.name ?? ''} ${month?.format('YYYY') ?? ''}`.trim(),
      basis: bonusType?.defaultBasis ?? BonusBasis.SALARY_MULTIPLE,
      value: bonusType?.defaultValue ?? 0,
    });
  };

  const handlePaymentModeChange = (mode: string) => {
    if (mode === BonusPaymentMode.WITH_SALARY && !form.getFieldValue('salaryMonth')) {
      const month = form.getFieldValue('month') as Dayjs | undefined;
      form.setFieldsValue({ salaryMonth: (month ?? dayjs()).add(1, 'month') });
    }
  };

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const terms = {
      name: values.name,
      basis: values.basis,
      value: values.value,
      paymentMode: values.paymentMode,
      salaryMonth:
        values.paymentMode === BonusPaymentMode.WITH_SALARY
          ? toPayrollMonth(values.salaryMonth)
          : null,
      remarks: values.remarks || null,
    };
    try {
      if (run) {
        await updateRun({ variables: { _id: run._id, version: run.version, ...terms } });
        message.success('Bonus run updated', 2);
        onClose();
      } else {
        const result = await createRun({
          variables: {
            ...terms,
            bonusTypeId: values.bonusTypeId,
            month: toPayrollMonth(values.month) as string,
          },
        });
        message.success('Bonus run created as a draft', 2);
        onClose(result.data?.createBonusRun?._id ?? undefined);
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={run ? 'Edit Bonus Run' : 'New Bonus Run'}
      open={open}
      width={620}
      okText="Save"
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={() => onClose()}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="bonusTypeId"
          label="Bonus Type"
          rules={[{ required: true, message: 'Please select the bonus type.' }]}
          {...formItemLayout}
        >
          <Select
            disabled={!!run}
            onChange={handleTypeChange}
            options={bonusTypes.map(type => ({ value: type?._id, label: type?.name }))}
          />
        </Form.Item>
        <Form.Item
          name="month"
          label="Month"
          extra={run ? undefined : 'Everyone employed in this month gets a bonus line.'}
          rules={[{ required: true, message: 'Please choose the month.' }]}
          {...formItemLayout}
        >
          <DatePicker picker="month" format="MMM YYYY" disabled={!!run} style={{ width: 180 }} />
        </Form.Item>
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: 'Please enter a name.' }]}
          {...formItemLayout}
        >
          <Input placeholder="e.g. Eid ul Fitr 2027" />
        </Form.Item>
        <Form.Item name="basis" label="Worked Out As" {...formItemLayout}>
          <Radio.Group
            options={[
              { value: BonusBasis.SALARY_MULTIPLE, label: BonusBasisNames['salary-multiple'] },
              { value: BonusBasis.FIXED, label: BonusBasisNames.fixed },
            ]}
          />
        </Form.Item>
        <Form.Item
          name="value"
          label={basis === BonusBasis.FIXED ? 'Amount Each' : 'Times Salary'}
          extra={run ? 'A change applies to the lines when the run is recalculated.' : undefined}
          rules={[{ required: true, message: 'Please enter the value.' }]}
          {...formItemLayout}
        >
          <InputNumber min={0} step={basis === BonusBasis.FIXED ? 100 : 0.5} style={{ width: 180 }} />
        </Form.Item>
        <Form.Item name="paymentMode" label="Paid" {...formItemLayout}>
          <Radio.Group
            onChange={event => handlePaymentModeChange(event.target.value)}
            options={[
              { value: BonusPaymentMode.SEPARATE, label: BonusPaymentModeNames.separate },
              { value: BonusPaymentMode.WITH_SALARY, label: BonusPaymentModeNames['with-salary'] },
            ]}
          />
        </Form.Item>
        {paymentMode === BonusPaymentMode.WITH_SALARY ? (
          <Form.Item
            name="salaryMonth"
            label="Salary Month"
            extra="The bonus is added to each person's salary for this month."
            rules={[{ required: true, message: 'Please choose the salary month.' }]}
            {...formItemLayout}
          >
            <DatePicker picker="month" format="MMM YYYY" style={{ width: 180 }} />
          </Form.Item>
        ) : null}
        <Form.Item name="remarks" label="Remarks" {...formItemLayout}>
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default BonusRunModal;
