import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Empty, Form, Select, Spin } from 'antd';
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
import {
  MANAGED_CORRESPONDENCE_INBOX_BY_ID,
  MANAGED_CORRESPONDENCE_INBOXES,
  UPDATE_CORRESPONDENCE_INBOX,
} from './gql';
import { INBOX_LIST_QUERIES } from './inbox-queries';
import { stateOptions } from './state-options';

interface FormValues {
  name: string;
  description?: string;
  state: string;
}

type Props = RouteComponentProps<{ inboxId: string }>;

/** An inbox's name, description and state. */
const InboxEditForm = ({ match, history }: Props) => {
  const { inboxId } = match.params;
  const [form] = Form.useForm<FormValues>();
  const [isFieldsTouched, setIsFieldsTouched] = useState(false);

  const { data, loading } = useQuery(MANAGED_CORRESPONDENCE_INBOX_BY_ID, {
    variables: { _id: inboxId },
    fetchPolicy: 'cache-and-network',
  });
  const { data: inboxesData } = useQuery(MANAGED_CORRESPONDENCE_INBOXES, {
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
        state: values.state,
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
          name="state"
          label="State"
          initialValue={inbox.state ?? undefined}
          extra="The inbox lists the conversations in this state. Each state can have one inbox."
          rules={[{ required: true, message: 'Please pick a state.' }]}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 14 }}
        >
          <Select
            options={stateOptions(inboxesData?.managedCorrespondenceInboxes ?? [], inboxId)}
          />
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
