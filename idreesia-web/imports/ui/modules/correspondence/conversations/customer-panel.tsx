import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { EditOutlined } from '@ant-design/icons';
import { Button, Form, Modal } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';

import PersonForm, { type PersonFormValues } from '../common/person-form';
import { UPDATE_CORRESPONDENCE_CUSTOMER } from './gql';

export type Customer = PersonFormValues & {
  _id: string;
  questionnaireAnswers?: Array<{
    questionnaireId: string;
    text: string;
    answeredAt: string;
  }> | null;
};

interface Props {
  customer: Customer;
  canEdit: boolean;
  onSaved?: (customer: Customer) => void;
}

/** Who the conversation is with. */
const CustomerPanel = ({ customer, canEdit, onSaved }: Props) => {
  const [form] = Form.useForm<PersonFormValues>();
  const [open, setOpen] = useState(false);
  const [updateCustomer, { loading }] = useMutation(UPDATE_CORRESPONDENCE_CUSTOMER);
  const place = [customer.city, customer.country].filter(Boolean).join(', ');

  const handleSave = async () => {
    let values: PersonFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      const { data } = await updateCustomer({ variables: { _id: customer._id, ...values } });
      if (data?.updateCorrespondenceCustomer) onSaved?.(data.updateCorrespondenceCustomer);
      message.success('Person saved', 2);
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <section className="correspondence-panel">
      <h4>
        Person
        {canEdit ? (
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            title="Edit Person"
            onClick={() => {
              form.setFieldsValue({
                name: customer.name,
                mobileNumber: formatMobileNumber(customer.mobileNumber),
                landlineNumber: customer.landlineNumber ?? '',
                cnicNumber: customer.cnicNumber ?? '',
                city: customer.city ?? null,
                country: customer.country ?? null,
              });
              setOpen(true);
            }}
          />
        ) : null}
      </h4>
      <div dir="auto">{customer.name}</div>
      {customer.mobileNumber ? (
        <div className="correspondence-meta">{formatMobileNumber(customer.mobileNumber)}</div>
      ) : null}
      {customer.landlineNumber ? (
        <div className="correspondence-meta">Landline {customer.landlineNumber}</div>
      ) : null}
      {customer.cnicNumber ? (
        <div className="correspondence-meta">CNIC {customer.cnicNumber}</div>
      ) : null}
      {place ? (
        <div dir="auto" className="correspondence-meta">
          {place}
        </div>
      ) : null}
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
    </section>
  );
};

export default CustomerPanel;
