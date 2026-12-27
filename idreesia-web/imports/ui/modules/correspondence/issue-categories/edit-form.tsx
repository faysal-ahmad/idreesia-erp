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
import {
  MANAGED_CORRESPONDENCE_ISSUE_CATEGORIES,
  UPDATE_CORRESPONDENCE_ISSUE_CATEGORY,
} from './gql';
import CategoryQuestions from './questions/category-questions';

interface FormValues {
  name: string;
  description?: string;
  isActive: boolean;
}

type Props = RouteComponentProps<{ categoryId: string }>;

/** An issue category's own details, with its active and draft questions below. */
const IssueCategoryEditForm = ({ match, history }: Props) => {
  const { categoryId } = match.params;
  const [form] = Form.useForm<FormValues>();
  const [isFieldsTouched, setIsFieldsTouched] = useState(false);
  const { data, loading, error } = useQuery(MANAGED_CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });
  const [updateCategory] = useMutation(UPDATE_CORRESPONDENCE_ISSUE_CATEGORY, {
    refetchQueries: ['managedCorrespondenceIssueCategories', 'correspondenceIssueCategories'],
  });
  const category = data?.managedCorrespondenceIssueCategories?.find(
    item => item._id === categoryId
  );

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    'Setup',
    'Issue Categories',
    category?.name ?? 'Edit',
  ]);

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!category) return <Empty description={error?.message ?? 'Issue category not found'} />;

  const handleFinish = (values: FormValues) => {
    updateCategory({
      variables: {
        _id: categoryId,
        name: values.name,
        description: values.description || null,
        isActive: values.isActive,
      },
    })
      .then(() => {
        message.success('Category saved', 2);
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
        <InputTextField
          fieldName="name"
          fieldLabel="Name"
          initialValue={category.name}
          required
          requiredMessage="Please enter a name."
        />
        <InputTextAreaField
          fieldName="description"
          fieldLabel="Description"
          initialValue={category.description}
          required={false}
        />
        <Form.Item
          name="isActive"
          label="Active"
          valuePropName="checked"
          initialValue={category.isActive}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 14 }}
        >
          <Switch />
        </Form.Item>
        <FormButtonsSaveCancel
          handleCancel={() => history.push(paths.issueCategoriesPath)}
          isFieldsTouched={isFieldsTouched}
        />
      </Form>
      <CategoryQuestions key={categoryId} categoryId={categoryId} />
      <AuditInfo record={category} />
    </>
  );
};

export default IssueCategoryEditForm;
