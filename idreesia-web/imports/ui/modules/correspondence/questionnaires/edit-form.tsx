import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { ConfigProvider, Empty, Form, Spin, Switch } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { AuditInfo } from '/imports/ui/modules/common';
import {
  FormButtonsSaveCancel,
  InputTextAreaField,
  InputTextField,
} from '/imports/ui/modules/helpers/fields';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import { default as paths } from '../submodule-paths';
import {
  CORRESPONDENCE_QUESTIONNAIRE_BY_ID,
  QUESTIONNAIRE_QUERIES,
  UPDATE_CORRESPONDENCE_QUESTIONNAIRE,
} from './gql';
import QuestionnaireQuestions from './questionnaire-questions';

interface FormValues {
  name: string;
  description?: string;
  isActive: boolean;
}

type Props = RouteComponentProps<{ questionnaireId: string }>;

/** A questionnaire's details, with its active and draft questions below. */
const QuestionnaireEditForm = ({ match, history }: Props) => {
  const { questionnaireId } = match.params;
  const { canManageSetupData } = useCorrespondenceAccess();
  const [form] = Form.useForm<FormValues>();
  const [isFieldsTouched, setIsFieldsTouched] = useState(false);
  const { data, loading, error } = useQuery(CORRESPONDENCE_QUESTIONNAIRE_BY_ID, {
    variables: { _id: questionnaireId },
    fetchPolicy: 'cache-and-network',
  });
  const [updateQuestionnaire] = useMutation(UPDATE_CORRESPONDENCE_QUESTIONNAIRE, {
    refetchQueries: QUESTIONNAIRE_QUERIES,
  });
  const questionnaire = data?.correspondenceQuestionnaireById;

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    'Setup',
    'Questionnaires',
    questionnaire?.name ?? 'Edit',
  ]);

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!questionnaire) return <Empty description={error?.message ?? 'Questionnaire not found'} />;

  const handleFinish = (values: FormValues) => {
    updateQuestionnaire({
      variables: {
        _id: questionnaireId,
        name: values.name,
        description: values.description || null,
        isActive: values.isActive,
      },
    })
      .then(() => {
        message.success('Questionnaire saved', 2);
        setIsFieldsTouched(false);
      })
      .catch((saveError: Error) => message.error(saveError.message, 5));
  };

  return (
    <>
      <Form
        form={form}
        layout="horizontal"
        onFinish={handleFinish}
        onFieldsChange={() => setIsFieldsTouched(true)}
      >
        <ConfigProvider componentDisabled={!canManageSetupData}>
          <InputTextField
            fieldName="name"
            fieldLabel="Name"
            initialValue={questionnaire.name}
            required
            requiredMessage="Please enter a name."
          />
          <InputTextAreaField
            fieldName="description"
            fieldLabel="Description"
            initialValue={questionnaire.description}
            required={false}
          />
          <Form.Item
            name="isActive"
            label="Active"
            valuePropName="checked"
            initialValue={questionnaire.isActive}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 14 }}
          >
            <Switch />
          </Form.Item>
        </ConfigProvider>
        <FormButtonsSaveCancel
          handleCancel={() => 
            history.push(`${paths.questionnairesPath}?default-active-tab=${questionnaire.type}`)
          }
          isFieldsTouched={isFieldsTouched}
          hideSave={!canManageSetupData}
        />
      </Form>
      <QuestionnaireQuestions
        key={questionnaireId}
        questionnaireId={questionnaireId}
        canManage={canManageSetupData}
      />
      <AuditInfo record={questionnaire} />
    </>
  );
};

export default QuestionnaireEditForm;
