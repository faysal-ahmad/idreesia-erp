import React, { useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import { Form, Input, type FormInstance } from 'antd';

import { AutoCompleteField } from '/imports/ui/modules/helpers/fields';

import { CORRESPONDENCE_CITIES } from './gql';
import PersonNumberFields from './person-number-fields';

export interface PersonFormValues {
  name: string;
  mobileNumber?: string | null;
  landlineNumber?: string | null;
  cnicNumber?: string | null;
  city?: string | null;
  country?: string | null;
}

interface Props {
  form: FormInstance<PersonFormValues>;
}

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

const distinct = (values: Array<string | null | undefined>) =>
  [...new Set(values.filter((value): value is string => !!value))].sort();

/** The details of a person, for adding or editing them. The parent saves them. */
const PersonForm = ({ form }: Props) => {
  const { data } = useQuery(CORRESPONDENCE_CITIES);
  const cities = useMemo(() => data?.allCities ?? [], [data]);

  // Picking a known city fills in its country.
  const handleChange = ({ city }: Partial<PersonFormValues>) => {
    const country = city ? cities.find(item => item?.name === city)?.country : null;
    if (country && !form.getFieldValue('country')) form.setFieldsValue({ country });
  };

  return (
    <Form
      form={form}
      layout="horizontal"
      style={{ width: '100%' }}
      onValuesChange={handleChange}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, whitespace: true, message: 'Please enter the name.' }]}
        {...formItemLayout}
      >
        <Input dir="auto" maxLength={100} />
      </Form.Item>
      <PersonNumberFields />
      <AutoCompleteField
        fieldName="city"
        fieldLabel="City"
        fieldLayout={formItemLayout}
        options={distinct(cities.map(item => item?.name))}
      />
      <AutoCompleteField
        fieldName="country"
        fieldLabel="Country"
        fieldLayout={formItemLayout}
        options={distinct(cities.map(item => item?.country))}
      />
    </Form>
  );
};

export default PersonForm;
