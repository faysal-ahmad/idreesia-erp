import React from 'react';
import { Form, Typography, type FormInstance } from 'antd';

import {
  InputTextAreaField,
  InputTextField,
  SelectField,
} from '/imports/ui/modules/helpers/fields';
import {
  useAllDutyLocations,
  useAllDutyShifts,
  useAllMSDuties,
} from '/imports/ui/modules/hr-karkuns/common/hooks';

export interface TeamFormValues {
  name: string;
  description?: string;
  dutyId: string;
  locationId?: string;
  shiftId?: string;
}

interface TeamFormProps {
  form: FormInstance<TeamFormValues>;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const TeamForm = ({ form }: TeamFormProps) => {
  const { allMSDuties } = useAllMSDuties();
  const duties = (allMSDuties ?? []).filter(
    (duty): duty is { _id: string; name: string } =>
      duty?._id != null && duty.name != null
  );
  const { allDutyLocations } = useAllDutyLocations();
  const { allDutyShifts } = useAllDutyShifts();
  const dutyId = Form.useWatch('dutyId', form);
  const ofDuty = <T extends { _id?: string | null; name?: string | null; dutyId?: string | null }>(
    rows: Array<T | null> | null
  ) =>
    (rows ?? []).filter(
      (row): row is T & { _id: string; name: string } =>
        row?._id != null && row.name != null && !!dutyId && row.dutyId === dutyId
    );
  const locations = ofDuty(allDutyLocations);
  const shifts = ofDuty(allDutyShifts);

  return (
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
        requiredMessage="Please input a name for the team."
      />
      <SelectField
        data={duties}
        fieldName="dutyId"
        fieldLabel="Duty"
        fieldLayout={formItemLayout}
        placeholder="Select a duty"
        allowClear={false}
        required
        requiredMessage="Please select a duty for the team."
        onChange={() =>
          form.setFieldsValue({ locationId: undefined, shiftId: undefined })
        }
      />
      <SelectField
        data={locations}
        fieldName="locationId"
        fieldLabel="Location"
        fieldLayout={formItemLayout}
        placeholder="Not assigned"
        disabled={!dutyId}
      />
      <SelectField
        data={shifts}
        fieldName="shiftId"
        fieldLabel="Shift"
        fieldLayout={formItemLayout}
        placeholder="Not assigned"
        disabled={!dutyId}
      />
      <Form.Item wrapperCol={{ offset: 6, span: 18 }} style={{ marginTop: -16 }}>
        <Typography.Text type="secondary">
          The team covers this location and shift in duty planning. Changes apply
          from tomorrow.
        </Typography.Text>
      </Form.Item>
      <InputTextAreaField
        fieldName="description"
        fieldLabel="Description"
        fieldLayout={formItemLayout}
      />
    </Form>
  );
};

export default TeamForm;
