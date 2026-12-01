import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Radio, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  BonusPaymentMode,
  BonusPaymentModeNames,
} from 'meteor/idreesia-common/constants/hr/payments';

import { fromPayrollMonth, toPayrollMonth } from '../common/payments/payments-display';
import { describeBonusBasis } from './bonus-types-list';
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
  // Copied from the type when the run was created.
  basis?: string | null;
  value?: number | null;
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
  const bonusTypeId = Form.useWatch('bonusTypeId', form);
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
        paymentMode: run.paymentMode,
        salaryMonth: fromPayrollMonth(run.salaryMonth),
        remarks: run.remarks ?? undefined,
      });
    } else {
      form.setFieldsValue({
        month: dayjs().startOf('month'),
        paymentMode: BonusPaymentMode.SEPARATE,
      });
    }
  }, [open]);

  // How the run is worked out comes from its type (Setup → Bonus Types).
  const selectedType = bonusTypes.find(type => type?._id === bonusTypeId);

  let basisHint: string | undefined;
  if (run) basisHint = describeBonusBasis(run.basis, run.value);
  else if (selectedType) {
    basisHint = `${describeBonusBasis(selectedType.defaultBasis, selectedType.defaultValue)}, as set on the bonus type.`;
  }

  // A type pre-fills the run's name.
  const handleTypeChange = (typeId: string) => {
    const bonusType = bonusTypes.find(type => type?._id === typeId);
    const month = form.getFieldValue('month') as Dayjs | undefined;
    form.setFieldsValue({
      name: `${bonusType?.name ?? ''} ${month?.format('YYYY') ?? ''}`.trim(),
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
          extra={basisHint}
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
