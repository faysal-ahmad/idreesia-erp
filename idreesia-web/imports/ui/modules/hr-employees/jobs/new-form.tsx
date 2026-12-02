import React from 'react';
import { Form, Input, TimePicker, type FormInstance } from 'antd';

export interface NewJobFormValues {
  name: string;
  urduName?: string;
  description?: string;
  startTime?: unknown;
  endTime?: unknown;
}

interface NewFormProps {
  form: FormInstance<NewJobFormValues>;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const NewForm = ({ form }: NewFormProps) => (
  <Form
    form={form}
    layout="horizontal"
    style={{ width: '100%', maxWidth: '100%' }}
    preserve={false}
  >
    <Form.Item
      name="name"
      label="Job Name"
      rules={[
        {
          required: true,
          message: 'Please input a name for the job.',
        },
      ]}
      {...formItemLayout}
    >
      <Input />
    </Form.Item>
    <Form.Item name="urduName" label="Urdu Name" {...formItemLayout}>
      <Input />
    </Form.Item>
    <Form.Item
      name="startTime"
      label="Start Time"
      rules={[{ required: true, message: 'Please select the start time.' }]}
      {...formItemLayout}
    >
      <TimePicker use12Hours format="h:mm a" style={{ width: '100%' }} />
    </Form.Item>
    <Form.Item
      name="endTime"
      label="End Time"
      rules={[{ required: true, message: 'Please select the end time.' }]}
      {...formItemLayout}
    >
      <TimePicker use12Hours format="h:mm a" style={{ width: '100%' }} />
    </Form.Item>
    <Form.Item name="description" label="Description" {...formItemLayout}>
      <Input.TextArea rows={4} />
    </Form.Item>
  </Form>
);

export default NewForm;
