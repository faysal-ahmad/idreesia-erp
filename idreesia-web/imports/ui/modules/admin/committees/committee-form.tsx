import React from 'react';
import { Checkbox, Form, Typography, type FormInstance } from 'antd';

import {
  CommitteeFeatureCategories,
  CommitteeFeatures,
} from 'meteor/idreesia-common/constants/organization';
import {
  InputTextAreaField,
  InputTextField,
} from '/imports/ui/modules/helpers/fields';

export interface CommitteeFormValues {
  name: string;
  color?: string;
  description?: string;
  features?: string[];
  includeSampleData?: boolean;
}

interface CommitteeFormProps {
  form: FormInstance<CommitteeFormValues>;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

// The features offered when creating a committee, grouped by category in
// the same order as the committee's Features tab. Security features are
// turned on later from that tab.
const featureGroups = [
  CommitteeFeatureCategories.GENERAL,
  CommitteeFeatureCategories.COMMUNICATION,
]
  .map(category => ({
    category,
    features: CommitteeFeatures.filter(feature => feature.category === category),
  }))
  .filter(group => group.features.length > 0);

const CommitteeForm = ({ form }: CommitteeFormProps) => (
  <Form
    form={form}
    layout="horizontal"
    style={{ width: '100%', maxWidth: '100%' }}
    preserve={false}
  >
    <InputTextField
      fieldName="name"
      fieldLabel="Name"
      fieldLayout={formItemLayout}
      required
      requiredMessage="Please input a name for the committee."
    />
    <InputTextAreaField
      fieldName="description"
      fieldLabel="Description"
      fieldLayout={formItemLayout}
    />
    <Form.Item
      name="features"
      label="Features"
      initialValue={featureGroups.flatMap(({ features }) =>
        features.map(feature => feature.key)
      )}
      {...formItemLayout}
    >
      <Checkbox.Group
        style={{
          display: 'block',
          height: 240,
          overflowY: 'auto',
          padding: '4px 8px',
          border: '1px solid #d9d9d9',
          borderRadius: 6,
        }}
      >
        {featureGroups.map(({ category, features }) => (
          <div key={category} style={{ marginBottom: 12 }}>
            <Typography.Text strong>{category}</Typography.Text>
            {features.map(feature => (
              <div key={feature.key} style={{ marginTop: 6 }}>
                <Checkbox value={feature.key}>
                  {feature.name}
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {feature.description}
                    </Typography.Text>
                  </div>
                </Checkbox>
              </div>
            ))}
          </div>
        ))}
      </Checkbox.Group>
    </Form.Item>
    <Form.Item
      name="includeSampleData"
      valuePropName="checked"
      initialValue={false}
      wrapperCol={{ offset: 6, span: 18 }}
      extra="Adds sample meetings, polls, projects and documents for the selected features."
    >
      <Checkbox>Include sample data</Checkbox>
    </Form.Item>
  </Form>
);

export default CommitteeForm;
