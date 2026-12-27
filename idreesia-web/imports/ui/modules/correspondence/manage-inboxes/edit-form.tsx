import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Empty, Form, Spin, Switch } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { AuditInfo } from '/imports/ui/modules/common';
import {
  FormButtonsSaveCancel,
  InputTextAreaField,
  InputTextField,
} from '/imports/ui/modules/helpers/fields';

import { default as paths } from '../submodule-paths';
import { MANAGED_CORRESPONDENCE_INBOX_BY_ID, UPDATE_CORRESPONDENCE_INBOX } from './gql';
import { INBOX_LIST_QUERIES } from './inbox-queries';

interface FormValues {
  name: string;
  description?: string;
  isActive: boolean;
}

type Props = RouteComponentProps<{ inboxId: string }>;

/** An inbox's name, description and whether it is active. */
const InboxEditForm = ({ match, history }: Props) => {
  const { inboxId } = match.params;
  const [form] = Form.useForm<FormValues>();
  const [isFieldsTouched, setIsFieldsTouched] = useState(false);

  const { data, loading } = useQuery(MANAGED_CORRESPONDENCE_INBOX_BY_ID, {
    variables: { _id: inboxId },
    fetchPolicy: 'cache-and-network',
  });
  const [updateInbox] = useMutation(UPDATE_CORRESPONDENCE_INBOX, {
    refetchQueries: INBOX_LIST_QUERIES,
  });
  const inbox = data?.managedCorrespondenceInboxById;

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    'Administration',
    'Manage Inboxes',
    inbox?.name ?? 'Edit',
  ]);

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!inbox) return <Empty description="Inbox not found" />;

  const handleFinish = (values: FormValues) => {
    updateInbox({
      variables: {
        _id: inboxId,
        name: values.name,
        description: values.description || null,
        isActive: values.isActive,
      },
    })
      .then(() => {
        message.success('Inbox saved', 2);
        setIsFieldsTouched(false);
      })
      .catch((error: Error) => message.error(error.message, 5));
  };

  return (
    <>
      <Form
        form={form}
        layout="horizontal"
        onFinish={handleFinish}
        onFieldsChange={() => setIsFieldsTouched(true)}
      >
        <InputTextField
          fieldName="name"
          fieldLabel="Name"
          initialValue={inbox.name}
          required
          requiredMessage="Please input a name for the inbox."
        />
        <InputTextAreaField
          fieldName="description"
          fieldLabel="Description"
          initialValue={inbox.description}
          required={false}
        />
        <Form.Item
          name="isActive"
          label="Active"
          valuePropName="checked"
          initialValue={inbox.isActive}
          extra="An inactive inbox takes no new or forwarded conversations. Those already in it can still be handled."
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 14 }}
        >
          <Switch />
        </Form.Item>
        <FormButtonsSaveCancel
          handleCancel={() => history.push(paths.manageInboxesPath)}
          isFieldsTouched={isFieldsTouched}
        />
      </Form>
      <AuditInfo record={inbox} />
    </>
  );
};

export default InboxEditForm;
