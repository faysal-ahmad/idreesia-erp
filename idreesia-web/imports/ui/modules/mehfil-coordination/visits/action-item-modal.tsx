import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { Button, DatePicker, Form, Input, Modal } from 'antd';

import { message } from '/imports/ui/antd-feedback';
import { PersonPickerField, type PickedPerson } from '/imports/ui/modules/helpers/controls';

import {
  CREATE_VISIT_ACTION_ITEM,
  UPDATE_VISIT_ACTION_ITEM,
  visitKarkunSource,
  visitLocationKarkunSource,
} from './gql';
import {
  API_DATE_FORMAT,
  personLabel,
  placeName,
  VISIT_DATE_FORMAT,
  type VisitActionItem,
} from './visit-display';

export interface ActionItemTarget {
  /** The visit location the item is agreed at. */
  visitLocationId: string;
  locationId: string;
  location?: { name?: string | null; cityName?: string | null } | null;
  /** Empty to add an item. */
  item?: VisitActionItem;
}

interface FormValues {
  title: string;
  description?: string;
  assignee?: PickedPerson | null;
  dueDate?: Dayjs | null;
}

interface Props {
  /** What to add or edit; null closes the modal. */
  target: ActionItemTarget | null;
  refetchQueries: string[];
  onClose(): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Adds or changes an action item agreed at a location. */
const ActionItemModal = ({ target, refetchQueries, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const options = { refetchQueries, awaitRefetchQueries: true };
  const [createItem, { loading: creating }] = useMutation(CREATE_VISIT_ACTION_ITEM, options);
  const [updateItem, { loading: updating }] = useMutation(UPDATE_VISIT_ACTION_ITEM, options);
  const assignee = Form.useWatch('assignee', form);

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    if (target.item) {
      const { title, description, assigneeId, dueDate, assignee: person } = target.item;
      form.setFieldsValue({
        title,
        description: description ?? undefined,
        assignee: assigneeId ? { _id: assigneeId, name: personLabel(person) } : null,
        dueDate: dueDate ? dayjs(dueDate) : null,
      });
    }
  }, [target, form]);

  const handleSave = async () => {
    if (!target) return;
    let formValues: FormValues;
    try {
      formValues = await form.validateFields();
    } catch {
      return;
    }
    const values = {
      title: formValues.title,
      description: formValues.description || null,
      assigneeId: formValues.assignee?._id ?? null,
      dueDate: formValues.dueDate?.format(API_DATE_FORMAT) ?? null,
    };
    try {
      if (target.item) {
        await updateItem({ variables: { _id: target.item._id, values } });
        message.success('Action item saved', 2);
      } else {
        await createItem({ variables: { visitLocationId: target.visitLocationId, values } });
        message.success('Action item added', 2);
      }
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={`${target?.item ? 'Edit' : 'Add'} Action Item${target ? ` · ${placeName(target.location)}` : ''}`}
      open={!!target}
      width={680}
      okText="Save"
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form name="visitActionItem" form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, whitespace: true, message: 'Please enter a title.' }]}
          {...formItemLayout}
        >
          <Input maxLength={255} />
        </Form.Item>
        <Form.Item name="description" label="Description" {...formItemLayout}>
          <Input.TextArea rows={3} />
        </Form.Item>
        <PersonPickerField
          fieldName="assignee"
          fieldLabel="Assigned To"
          fieldLayout={formItemLayout}
          source={visitKarkunSource}
          sourceLabel="All karkuns"
          tabs={
            target
              ? [
                  {
                    key: 'location',
                    label: 'From this location',
                    source: visitLocationKarkunSource(target.locationId),
                  },
                ]
              : undefined
          }
          drawerTitle="Assign To"
        />
        {assignee?._id ? (
          <Form.Item wrapperCol={{ offset: 6, span: 18 }} style={{ marginTop: -20 }}>
            <Button
              type="link"
              size="small"
              style={{ paddingInline: 0 }}
              onClick={() => form.setFieldValue('assignee', null)}
            >
              Remove assignee
            </Button>
          </Form.Item>
        ) : null}
        <Form.Item name="dueDate" label="Due Date" {...formItemLayout}>
          <DatePicker format={VISIT_DATE_FORMAT} style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ActionItemModal;
