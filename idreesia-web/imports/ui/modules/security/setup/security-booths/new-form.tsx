import React from 'react';
import { Form, Input, Select, type FormInstance } from 'antd';

import {
  SecurityBoothTypeNames,
  SecurityBoothTypes,
  type SecurityBoothTypeValue,
} from 'meteor/idreesia-common/constants/security';

export interface NewSecurityBoothFormValues {
  name: string;
  code: string;
  boothType: SecurityBoothTypeValue;
}

interface NewFormProps {
  form: FormInstance<NewSecurityBoothFormValues>;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const boothTypeOptions = Object.values(SecurityBoothTypes).map(value => ({
  value,
  label: SecurityBoothTypeNames[value],
}));

const NewForm = ({ form }: NewFormProps) => (
  <Form
    form={form}
    layout="horizontal"
    style={{ width: '100%', maxWidth: '100%' }}
    preserve={false}
  >
    <Form.Item
      name="name"
      label="Name"
      rules={[
        { required: true, whitespace: true, message: 'Please input a name for the booth.' },
      ]}
      {...formItemLayout}
    >
      <Input />
    </Form.Item>
    <Form.Item
      name="code"
      label="Code"
      rules={[
        { required: true, whitespace: true, message: 'Please input a code for the booth.' },
      ]}
      {...formItemLayout}
    >
      <Input />
    </Form.Item>
    <Form.Item
      name="boothType"
      label="Issues"
      extra="This can't be changed once the booth is created."
      rules={[{ required: true, message: 'Please choose what the booth issues.' }]}
      {...formItemLayout}
    >
      <Select options={boothTypeOptions} placeholder="Select what the booth issues" />
    </Form.Item>
  </Form>
);

export default NewForm;
