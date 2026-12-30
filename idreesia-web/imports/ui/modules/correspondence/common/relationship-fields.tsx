import React from 'react';
import { Form, Input, Select } from 'antd';

import {
  PERSON_RELATIONSHIPS,
  PersonRelationship,
  PersonRelationshipNames,
} from 'meteor/idreesia-common/constants/correspondence';

export interface RelationshipFormValues {
  relationship?: string;
  description?: string;
}

interface Props {
  /** What the first person is to the second. */
  personName: string;
  relatedPersonName: string;
}

/** How two people are related, in the form around it. */
const RelationshipFields = ({ personName, relatedPersonName }: Props) => {
  const relationship = Form.useWatch('relationship');
  return (
    <>
      <Form.Item
        name="relationship"
        label={
          <span>
            <bdi>{personName}</bdi> is the … of <bdi>{relatedPersonName}</bdi>
          </span>
        }
        rules={[{ required: true, message: 'Please pick how they are related.' }]}
      >
        <Select
          aria-label="Relationship"
          showSearch={{ optionFilterProp: 'label' }}
          options={PERSON_RELATIONSHIPS.map(value => ({
            value,
            label: PersonRelationshipNames[value],
          }))}
        />
      </Form.Item>
      {relationship === PersonRelationship.OTHER ? (
        <Form.Item
          name="description"
          label="How they are related"
          rules={[
            { required: true, whitespace: true, message: 'Please enter how they are related.' },
          ]}
        >
          <Input dir="auto" maxLength={100} placeholder="e.g. Caretaker" />
        </Form.Item>
      ) : null}
    </>
  );
};

export default RelationshipFields;
