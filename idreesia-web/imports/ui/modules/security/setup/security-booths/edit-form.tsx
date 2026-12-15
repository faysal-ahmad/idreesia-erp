import React, { Fragment, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Form, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';
import { type match } from 'react-router';
import { type History } from 'history';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  SecurityBoothTypeNames,
  type SecurityBoothTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { SecuritySubModulePaths as paths } from '/imports/ui/modules/security';
import {
  InputTextField,
  FormButtonsSaveCancel,
} from '/imports/ui/modules/helpers/fields';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';

import { SECURITY_BOOTH_BY_ID, UPDATE_SECURITY_BOOTH } from './gql';

interface EditFormProps {
  match: match<{ securityBoothId: string }>;
  history: History;
}

interface FormValues {
  name: string;
  code: string;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 },
};

// The name and code can change: a booth's type is fixed when it is created.
const EditForm = ({ match, history }: EditFormProps) => {
  useBreadcrumbs(['Security', 'Security Booths', 'Edit']);
  const [isFieldsTouched, setIsFieldsTouched] = useState(false);
  const { securityBoothId } = match.params;
  const { loading, data } = useQuery(SECURITY_BOOTH_BY_ID, {
    variables: { _id: securityBoothId },
  });
  const [updateSecurityBooth] = useMutation(UPDATE_SECURITY_BOOTH, {
    refetchQueries: ['allSecurityBooths'],
  });
  const booth = data?.securityBoothById;

  const handleCancel = () => {
    history.push(paths.securityBoothsPath);
  };

  const handleFinish = ({ name, code }: FormValues) => {
    if (!booth?._id) return;
    updateSecurityBooth({ variables: { _id: booth._id, name, code } })
      .then(() => {
        history.push(paths.securityBoothsPath);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!booth?._id) return null;

  return (
    <Fragment>
      <Form
        layout="horizontal"
        onFinish={handleFinish}
        onFieldsChange={() => setIsFieldsTouched(true)}
      >
        <InputTextField
          fieldName="name"
          fieldLabel="Name"
          initialValue={booth.name ?? undefined}
          required
          requiredMessage="Please input a name for the booth."
        />
        <InputTextField
          fieldName="code"
          fieldLabel="Code"
          initialValue={booth.code ?? undefined}
          required
          requiredMessage="Please input a code for the booth."
        />
        <Form.Item label="Issues" {...formItemLayout}>
          {SecurityBoothTypeNames[booth.boothType as SecurityBoothTypeValue] ?? booth.boothType}
        </Form.Item>
        <FormButtonsSaveCancel handleCancel={handleCancel} isFieldsTouched={isFieldsTouched} />
      </Form>
      <AuditInfo record={booth} />
    </Fragment>
  );
};

export default EditForm;
