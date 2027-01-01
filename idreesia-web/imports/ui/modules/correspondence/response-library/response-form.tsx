import React, { useRef, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { ConfigProvider, Empty, Form, Select, Spin, Switch } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { AuditInfo } from '/imports/ui/modules/common';
import { MarkdownEditor, type MarkdownEditorHandle } from '/imports/ui/modules/helpers/controls';
import { FormButtonsSaveCancel, InputTextField } from '/imports/ui/modules/helpers/fields';

import { DictationControls, DictationPartial } from '../common/dictation-controls';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import useDictation from '../common/use-dictation';
import { startsInUrdu } from '../conversations/display';
import { MANAGED_CORRESPONDENCE_ISSUE_CATEGORIES } from '../issue-categories/gql';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import {
  CORRESPONDENCE_LIBRARY_RESPONSE,
  CREATE_CORRESPONDENCE_LIBRARY_RESPONSE,
  UPDATE_CORRESPONDENCE_LIBRARY_RESPONSE,
} from './gql';

interface FormValues {
  name: string;
  issueCategoryId?: string | null;
  isActive: boolean;
  text: string;
}

const TEXT_MISSING = 'Please enter the response.';

const itemLayout = { labelCol: { span: 4 }, wrapperCol: { span: 10 } };
const editorLayout = { labelCol: { span: 4 }, wrapperCol: { span: 20 } };

/** Without an id it adds a response to the library. */
type Props = RouteComponentProps<{ responseId?: string }>;

/** A response of the library: what it is called, what it is for, and its text. */
const LibraryResponseForm = ({ match, history }: Props) => {
  const { responseId } = match.params;
  const { canManageSetupData } = useCorrespondenceAccess();
  const [form] = Form.useForm<FormValues>();
  const text = Form.useWatch('text', form);
  const [isFieldsTouched, setIsFieldsTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const editorRef = useRef<MarkdownEditorHandle>(null);
  const dictation = useDictation({
    onPhrase: phrase => editorRef.current?.insertText(phrase),
    onError: problem => message.error(problem, 8),
  });
  const isDictating = dictation.status !== 'idle';
  const { data, loading, error } = useQuery(CORRESPONDENCE_LIBRARY_RESPONSE, {
    skip: !responseId,
    variables: { _id: responseId ?? '' },
    fetchPolicy: 'network-only',
  });
  const { data: categoriesData } = useQuery(MANAGED_CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });
  const options = { refetchQueries: ['correspondenceLibraryResponses'] };
  const [createResponse] = useMutation(CREATE_CORRESPONDENCE_LIBRARY_RESPONSE, options);
  const [updateResponse] = useMutation(UPDATE_CORRESPONDENCE_LIBRARY_RESPONSE, options);
  const response = data?.correspondenceLibraryResponseById;

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    'Setup',
    SubModuleNames.responseLibrary,
    responseId ? (response?.name ?? 'Edit') : 'New',
  ]);

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (responseId && !response) {
    return <Empty description={error?.message ?? 'Library response not found'} />;
  }

  const goToList = () => history.push(paths.responseLibraryPath);

  const handleFinish = async (values: FormValues) => {
    setSaving(true);
    // The last words may still have to be added.
    await dictation.stop();
    const finalText = form.getFieldValue('text');
    if (!finalText?.trim()) {
      form.setFields([{ name: 'text', errors: [TEXT_MISSING] }]);
      setSaving(false);
      return;
    }
    const variables = {
      name: values.name,
      text: finalText,
      issueCategoryId: values.issueCategoryId || null,
      isActive: values.isActive,
    };
    try {
      if (responseId) {
        await updateResponse({ variables: { _id: responseId, ...variables } });
        message.success('Response saved', 2);
        setIsFieldsTouched(false);
      } else {
        await createResponse({ variables });
        message.success('Response created', 2);
        goToList();
      }
    } catch (saveError) {
      message.error((saveError as Error).message, 5);
    }
    setSaving(false);
  };

  return (
    <>
      <Form
        form={form}
        layout="horizontal"
        style={{ width: '100%', maxWidth: 1000 }}
        onFinish={handleFinish}
        onFieldsChange={() => setIsFieldsTouched(true)}
      >
        <ConfigProvider componentDisabled={!canManageSetupData}>
          <InputTextField
            fieldName="name"
            fieldLabel="Name"
            fieldLayout={itemLayout}
            initialValue={response?.name}
            required
            requiredMessage="Please enter a name."
          />
          <Form.Item
            name="issueCategoryId"
            label="Issue Category"
            initialValue={response?.issueCategoryId}
            extra="Leave it empty to offer the response for every category."
            {...itemLayout}
          >
            <Select
              allowClear
              showSearch={{ optionFilterProp: 'label' }}
              placeholder="All"
              options={(categoriesData?.managedCorrespondenceIssueCategories ?? [])
                // An inactive category can stay, but not be picked.
                .filter(item => item.isActive || item._id === response?.issueCategoryId)
                .map(item => ({ value: item._id, label: item.name }))}
            />
          </Form.Item>
          <Form.Item
            name="isActive"
            label="Active"
            valuePropName="checked"
            initialValue={response?.isActive ?? true}
            {...itemLayout}
          >
            <Switch />
          </Form.Item>
          <Form.Item label="Response" required {...editorLayout}>
            {canManageSetupData ? (
              <DictationControls dictation={dictation} subject="response" disabled={saving} />
            ) : null}
            <Form.Item
              name="text"
              noStyle
              initialValue={response?.text ?? ''}
              rules={[
                {
                  // While dictating, it is checked once the last words are there.
                  validator: async (_, value?: string) => {
                    if (!isDictating && !value?.trim()) throw new Error(TEXT_MISSING);
                  },
                },
              ]}
            >
              <MarkdownEditor
                handleRef={editorRef}
                readOnly={!canManageSetupData}
                placeholder="What to tell the person"
                minHeight={220}
                rtl={startsInUrdu(text)}
              />
            </Form.Item>
            {isDictating ? <DictationPartial text={dictation.partial} /> : null}
          </Form.Item>
        </ConfigProvider>
        <FormButtonsSaveCancel
          handleCancel={goToList}
          // Also while the first words are still being recognised.
          isFieldsTouched={(isFieldsTouched || !!dictation.partial) && !saving}
          fullWidth
          hideSave={!canManageSetupData}
        />
      </Form>
      {response ? <AuditInfo record={response} /> : null}
    </>
  );
};

export default LibraryResponseForm;
