import React from 'react';
import { Form, Input, type FormInstance } from 'antd';

export interface DutyFormValues {
  name: string;
  urduName?: string;
  description?: string;
}

interface DutyFormProps {
  form: FormInstance<DutyFormValues>;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const DutyForm = ({ form }: DutyFormProps) => {
  return (
    <Form
      form={form}
      layout="horizontal"
      style={{ width: '100%', maxWidth: '100%' }}
      preserve={false}
    >
      <Form.Item
        name="name"
        label="Duty Name"
        rules={[
          {
            required: true,
            message: 'Please input a name for the duty.',
          },
        ]}
        {...formItemLayout}
      >
        <Input />
      </Form.Item>
      <Form.Item name="urduName" label="Urdu Name" {...formItemLayout}>
        <Input />
      </Form.Item>
      <Form.Item name="description" label="Description" {...formItemLayout}>
        <Input.TextArea rows={4} />
      </Form.Item>
    </Form>
  );
};

export default DutyForm;
