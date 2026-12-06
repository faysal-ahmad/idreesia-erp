import React, { useEffect } from 'react';
import { useMutation } from '@apollo/client/react';
import { Form, Input, InputNumber, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  DEFAULT_KARKUN_DOCUMENT_REVIEW_MONTHS,
  KARKUN_DOCUMENT_CATEGORIES,
  KarkunDocumentCategory,
  KarkunDocumentCategoryNames,
  MAX_KARKUN_DOCUMENT_REVIEW_MONTHS,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import {
  CREATE_HR_KARKUN_DOCUMENT,
  KARKUN_DOCUMENT_REFETCH_QUERIES,
  UPDATE_HR_KARKUN_DOCUMENT,
  hrKarkunDocumentOwnerSource,
} from './gql';

/** The document being edited; empty for a new one. */
export interface KarkunDocumentModalTarget {
  _id?: string | null;
  version?: number | null;
  documentNo?: string | null;
  title?: string | null;
  category?: string | null;
  description?: string | null;
  ownerPersonId?: string | null;
  ownerName?: string | null;
  reviewIntervalMonths?: number | null;
}

interface FormValues {
  documentNo: string;
  title: string;
  category: string;
  owner?: PickedPerson | null;
  reviewIntervalMonths: number;
  description?: string;
}

interface Props {
  target: KarkunDocumentModalTarget | null;
  onClose(): void;
  onCreated?(documentId: string): void;
}

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Creates a karkun controlled document, or edits one's details. */
const KarkunDocumentModal = ({ target, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const options = { refetchQueries: KARKUN_DOCUMENT_REFETCH_QUERIES };
  const [createDocument, { loading: creating }] = useMutation(CREATE_HR_KARKUN_DOCUMENT, options);
  const [updateDocument, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_DOCUMENT, options);
  const isEdit = !!target?._id;

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    form.setFieldsValue({
      documentNo: target.documentNo ?? '',
      title: target.title ?? '',
      category: target.category ?? KarkunDocumentCategory.POLICY,
      owner: target.ownerPersonId ? { _id: target.ownerPersonId, name: target.ownerName ?? '' } : null,
      reviewIntervalMonths: target.reviewIntervalMonths ?? DEFAULT_KARKUN_DOCUMENT_REVIEW_MONTHS,
      description: target.description ?? '',
    });
  }, [target, form]);

  const handleSave = async () => {
    if (!target) return;
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const variables = {
      documentNo: values.documentNo,
      title: values.title,
      category: values.category,
      description: values.description || null,
      ownerPersonId: values.owner?._id ?? null,
      reviewIntervalMonths: values.reviewIntervalMonths,
    };
    try {
      if (isEdit) {
        await updateDocument({
          variables: { _id: target._id as string, version: target.version as number, ...variables },
        });
        message.success('Document updated', 2);
        onClose();
      } else {
        const result = await createDocument({ variables });
        message.success('Document created', 2);
        onClose();
        const createdId = result.data?.createHrKarkunDocument?._id;
        if (createdId) onCreated?.(createdId);
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit Document' : 'New Document'}
      open={!!target}
      width={640}
      okText="Save"
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="documentNo"
          label="Document No."
          rules={[{ required: true, message: 'Please enter the document number.' }]}
          {...formItemLayout}
        >
          <Input placeholder="e.g. KR-POL-001" />
        </Form.Item>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please enter a title.' }]}
          {...formItemLayout}
        >
          <Input />
        </Form.Item>
        <Form.Item name="category" label="Category" {...formItemLayout}>
          <Select
            options={KARKUN_DOCUMENT_CATEGORIES.map(value => ({
              value,
              label: KarkunDocumentCategoryNames[value],
            }))}
          />
        </Form.Item>
        <PersonPickerField
          fieldName="owner"
          fieldLabel="Owner"
          source={hrKarkunDocumentOwnerSource}
          drawerTitle="Select the document owner"
          fieldLayout={formItemLayout}
        />
        <Form.Item
          name="reviewIntervalMonths"
          label="Review Every (months)"
          rules={[{ required: true, message: 'Please enter the review interval.' }]}
          {...formItemLayout}
        >
          <InputNumber min={1} max={MAX_KARKUN_DOCUMENT_REVIEW_MONTHS} precision={0} style={{ width: 160 }} />
        </Form.Item>
        <Form.Item name="description" label="Description" {...formItemLayout}>
          <Input.TextArea rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default KarkunDocumentModal;
