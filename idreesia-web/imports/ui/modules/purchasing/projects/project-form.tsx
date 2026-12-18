import React from 'react';
import { DatePicker, Form, Input, InputNumber, type FormInstance } from 'antd';
import type { Dayjs } from 'dayjs';

import { toDateInput } from '../common/format';

export interface ProjectFormValues {
  name: string;
  description?: string;
  budget?: number | null;
  startDate?: Dayjs | null;
  endDate?: Dayjs | null;
}

/** The mutation variables for the form's values; blanks are left out (cleared). */
export const toProjectVariables = (values: ProjectFormValues) => ({
  name: values.name,
  description: values.description?.trim() || undefined,
  budget: values.budget ?? undefined,
  startDate: toDateInput(values.startDate),
  endDate: toDateInput(values.endDate),
});

interface ProjectFormProps {
  form: FormInstance<ProjectFormValues>;
  initialValues?: Partial<ProjectFormValues>;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** The project fields, for the create and edit modals (no buttons of its own). */
const ProjectForm = ({ form, initialValues }: ProjectFormProps) => (
  <Form
    form={form}
    layout="horizontal"
    style={{ width: '100%', maxWidth: '100%' }}
    preserve={false}
    initialValues={initialValues}
  >
    <Form.Item
      name="name"
      label="Name"
      rules={[{ required: true, whitespace: true, message: 'Please input the project name.' }]}
      {...formItemLayout}
    >
      <Input />
    </Form.Item>
    <Form.Item name="description" label="Description" {...formItemLayout}>
      <Input.TextArea rows={3} />
    </Form.Item>
    <Form.Item name="budget" label="Budget" {...formItemLayout}>
      <InputNumber min={0} precision={2} style={{ width: 200 }} />
    </Form.Item>
    <Form.Item name="startDate" label="Start Date" {...formItemLayout}>
      <DatePicker format="DD MMM, YYYY" />
    </Form.Item>
    <Form.Item
      name="endDate"
      label="End Date"
      dependencies={['startDate']}
      rules={[
        ({ getFieldValue }) => ({
          validator: (_rule, value: Dayjs | null) => {
            const start = getFieldValue('startDate') as Dayjs | null;
            return !value || !start || !value.isBefore(start, 'day')
              ? Promise.resolve()
              : Promise.reject(new Error('The end date must not be before the start date.'));
          },
        }),
      ]}
      {...formItemLayout}
    >
      <DatePicker format="DD MMM, YYYY" />
    </Form.Item>
  </Form>
);

export default ProjectForm;
