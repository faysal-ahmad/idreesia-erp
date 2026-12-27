import React from 'react';
import { Form, Input } from 'antd';

import { InputCnicField, InputMobileField } from '/imports/ui/modules/helpers/fields';

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** The numbers of a person, in the form around it: for finding or saving them. */
const PersonNumberFields = () => (
  <div className="correspondence-number-fields">
    <InputMobileField
      fieldName="mobileNumber"
      fieldLabel="Mobile Number"
      fieldLayout={formItemLayout}
      placeholder="0300-1234567"
    />
    <InputCnicField
      fieldName="cnicNumber"
      fieldLabel="CNIC Number"
      fieldLayout={formItemLayout}
      placeholder="35202-1234567-1"
    />
    <Form.Item name="landlineNumber" label="Landline Number" {...formItemLayout}>
      <Input maxLength={50} />
    </Form.Item>
  </div>
);

export default PersonNumberFields;
