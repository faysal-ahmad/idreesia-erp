import React, { useEffect } from 'react';
import { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  AppraisalTypeNames,
  type AppraisalTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { toDateVariable } from '../common/qms/qms-display';
import {
  ALL_APPRAISAL_TEMPLATES,
  APPRAISAL_REFETCH_QUERIES,
  CREATE_APPRAISAL,
  appraisalEmployeeSource,
  appraisalReviewerSource,
} from './gql';

/** Who to appraise; empty to pick them in the modal. */
export interface AppraisalModalTarget {
  personId?: string | null;
  personName?: string | null;
}

interface FormValues {
  person?: PickedPerson | null;
  templateId: string;
  periodFrom: Dayjs;
  periodTo: Dayjs;
  reviewer?: PickedPerson | null;
}

interface Props {
  target: AppraisalModalTarget | null;
  onClose(): void;
  onCreated?(appraisalId: string): void;
}

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Starts a draft appraisal of a current employee from a template. */
const AppraisalModal = ({ target, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { data } = useQuery(ALL_APPRAISAL_TEMPLATES, { skip: !target });
  const [createAppraisal, { loading }] = useMutation(CREATE_APPRAISAL, {
    refetchQueries: APPRAISAL_REFETCH_QUERIES,
  });
  const fixedPerson = !!target?.personId;

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    form.setFieldsValue({
      person: target.personId ? { _id: target.personId, name: target.personName ?? '' } : null,
      reviewer: null,
    });
  }, [target, form]);

  const templates = (data?.allAppraisalTemplates ?? []).filter(
    template => template?._id && template.isActive
  );

  const handleSave = async () => {
    if (!target) return;
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const personId = target.personId ?? values.person?._id;
    if (!personId) {
      message.error('Please select the employee.', 5);
      return;
    }
    try {
      const result = await createAppraisal({
        variables: {
          personId,
          templateId: values.templateId,
          periodFrom: toDateVariable(values.periodFrom) as string,
          periodTo: toDateVariable(values.periodTo) as string,
          reviewerPersonId: values.reviewer?._id ?? null,
        },
      });
      message.success('Appraisal started', 2);
      onClose();
      const createdId = result.data?.createAppraisal?._id;
      if (createdId) onCreated?.(createdId);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title="New Appraisal"
      open={!!target}
      width={640}
      okText="Start"
      confirmLoading={loading}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        {fixedPerson ? (
          <Form.Item label="Employee" {...formItemLayout}>
            <Input value={target?.personName ?? ''} disabled />
          </Form.Item>
        ) : (
          <PersonPickerField
            fieldName="person"
            fieldLabel="Employee"
            source={appraisalEmployeeSource}
            drawerTitle="Select the employee"
            fieldLayout={formItemLayout}
            required
            requiredMessage="Please select the employee."
          />
        )}
        <Form.Item
          name="templateId"
          label="Template"
          rules={[{ required: true, message: 'Please choose a template.' }]}
          {...formItemLayout}
        >
          <Select
            showSearch
            optionFilterProp="label"
            options={templates.map(template => ({
              value: template?._id as string,
              label: `${template?.name} (${
                AppraisalTypeNames[template?.type as AppraisalTypeValue] ?? template?.type
              })`,
            }))}
            notFoundContent="No active templates. Add one under Setup → Appraisal Templates."
          />
        </Form.Item>
        <Form.Item
          name="periodFrom"
          label="Period From"
          rules={[{ required: true, message: 'Please enter the start of the period.' }]}
          {...formItemLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="periodTo"
          label="Period To"
          rules={[{ required: true, message: 'Please enter the end of the period.' }]}
          {...formItemLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <PersonPickerField
          fieldName="reviewer"
          fieldLabel="Reviewer"
          source={appraisalReviewerSource}
          drawerTitle="Select the reviewer"
          placeholder="The employee's manager, if empty"
          fieldLayout={formItemLayout}
        />
      </Form>
    </Modal>
  );
};

export default AppraisalModal;
