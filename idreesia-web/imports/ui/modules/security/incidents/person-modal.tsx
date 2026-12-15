import React, { useEffect } from 'react';
import { Form, Input, Modal, Radio, Select } from 'antd';

import {
  SECURITY_INCIDENT_PERSON_ROLES,
  SecurityIncidentPersonRoleNames,
} from 'meteor/idreesia-common/constants/security';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { securityIncidentPeopleSource } from './gql';

/** A person involved in an incident, as the form holds them. */
export interface IncidentPersonValues {
  role: string;
  personId?: string | null;
  // The picked person's name, for showing it before the incident is saved.
  personName?: string | null;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  notes?: string | null;
}

interface FormValues {
  role: string;
  onRecord: boolean;
  person?: PickedPerson | null;
  name?: string;
  cnicNumber?: string;
  phoneNumber?: string;
  notes?: string;
}

interface Props {
  open: boolean;
  // Empty to add a person.
  value?: IncidentPersonValues | null;
  saving?: boolean;
  onSave(values: IncidentPersonValues): void;
  onClose(): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/**
 * Adds or changes a person involved in an incident: someone on record
 * (visitor, karkun or employee), or anyone else by name.
 */
const IncidentPersonModal = ({ open, value, saving, onSave, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const onRecord = Form.useWatch('onRecord', form);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({
      role: value?.role ?? undefined,
      onRecord: value ? !!value.personId : true,
      person: value?.personId ? { _id: value.personId, name: value.personName ?? '' } : null,
      name: value?.name ?? '',
      cnicNumber: value?.cnicNumber ?? '',
      phoneNumber: value?.phoneNumber ?? '',
      notes: value?.notes ?? '',
    });
  }, [open, value, form]);

  const handleOk = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    onSave(
      values.onRecord
        ? {
            role: values.role,
            personId: values.person?._id ?? null,
            personName: values.person?.name ?? null,
            notes: values.notes || null,
          }
        : {
            role: values.role,
            name: values.name || null,
            cnicNumber: values.cnicNumber || null,
            phoneNumber: values.phoneNumber || null,
            notes: values.notes || null,
          }
    );
  };

  return (
    <Modal
      title={value ? 'Edit Person' : 'Add Person'}
      open={open}
      width={640}
      okText="Save"
      confirmLoading={saving}
      onOk={handleOk}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="role"
          label="Role"
          rules={[{ required: true, message: 'Please choose the part they played.' }]}
          {...formItemLayout}
        >
          <Select
            options={SECURITY_INCIDENT_PERSON_ROLES.map(role => ({
              value: role,
              label: SecurityIncidentPersonRoleNames[role],
            }))}
          />
        </Form.Item>
        <Form.Item name="onRecord" label="Person" {...formItemLayout}>
          <Radio.Group
            options={[
              { value: true, label: 'On record' },
              { value: false, label: 'Someone else' },
            ]}
          />
        </Form.Item>
        {onRecord ? (
          <PersonPickerField
            fieldName="person"
            fieldLabel=" "
            required
            requiredMessage="Please pick the person."
            source={securityIncidentPeopleSource}
            drawerTitle="Select the person"
            fieldLayout={{ ...formItemLayout, colon: false }}
          />
        ) : (
          <>
            <Form.Item
              name="name"
              label="Name"
              rules={[{ required: true, message: 'Please enter their name.' }]}
              {...formItemLayout}
            >
              <Input />
            </Form.Item>
            <Form.Item name="cnicNumber" label="CNIC" {...formItemLayout}>
              <Input />
            </Form.Item>
            <Form.Item name="phoneNumber" label="Phone" {...formItemLayout}>
              <Input />
            </Form.Item>
          </>
        )}
        <Form.Item name="notes" label="Notes" {...formItemLayout}>
          <Input.TextArea rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default IncidentPersonModal;
