import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { EditOutlined } from '@ant-design/icons';
import { Button, Form, Modal, type ButtonProps } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';
import type { UpdateCorrespondencePersonMutation } from 'meteor/idreesia-common/types/client-operations';

import { UPDATE_CORRESPONDENCE_PERSON } from './gql';
import PersonForm, { type PersonFormValues } from './person-form';

type SavedPerson = NonNullable<UpdateCorrespondencePersonMutation['updateCorrespondencePerson']>;

interface Props extends Omit<ButtonProps, 'onClick' | 'icon'> {
  person: PersonFormValues & { _id: string };
  onSaved?: (person: SavedPerson) => void;
}

/** Corrects a person's details in a dialog. */
const EditPersonButton = ({ person, onSaved, ...buttonProps }: Props) => {
  const [form] = Form.useForm<PersonFormValues>();
  const [open, setOpen] = useState(false);
  const [updatePerson, { loading }] = useMutation(UPDATE_CORRESPONDENCE_PERSON);

  const handleSave = async () => {
    let values: PersonFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      const { data } = await updatePerson({ variables: { _id: person._id, ...values } });
      if (data?.updateCorrespondencePerson) onSaved?.(data.updateCorrespondencePerson);
      message.success('Person saved', 2);
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <>
      <Button
        {...buttonProps}
        icon={<EditOutlined />}
        title="Edit Person"
        onClick={() => {
          form.setFieldsValue({
            name: person.name,
            mobileNumber: formatMobileNumber(person.mobileNumber),
            landlineNumber: person.landlineNumber ?? '',
            cnicNumber: person.cnicNumber ?? '',
            city: person.city ?? null,
            country: person.country ?? null,
          });
          setOpen(true);
        }}
      />
      <Modal
        title="Edit Person"
        open={open}
        okText="Save"
        confirmLoading={loading}
        onOk={handleSave}
        onCancel={() => setOpen(false)}
        forceRender
      >
        <PersonForm form={form} />
      </Modal>
    </>
  );
};

export default EditPersonButton;
