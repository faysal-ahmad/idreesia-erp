import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Radio, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  SECURITY_LOST_FOUND_KINDS,
  SecurityLostFoundKind,
  SecurityLostFoundKindNames,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityLostFoundItemByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';

import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import {
  CREATE_SECURITY_LOST_FOUND_ITEM,
  SECURITY_LOST_FOUND_REFETCH_QUERIES,
  UPDATE_SECURITY_LOST_FOUND_ITEM,
} from './gql';

type Item = NonNullable<SecurityLostFoundItemByIdQuery['securityLostFoundItemById']>;

interface FormValues {
  kind: string;
  description: string;
  occurredAt: Dayjs;
  eventId?: string | null;
  areaId?: string | null;
  locationText?: string;
  contactName?: string;
  contactPhone?: string;
  contactCnic?: string;
  storedAt?: string;
}

interface Props {
  open: boolean;
  // Empty to record a new item.
  item?: Item | null;
  onClose(): void;
  onCreated?(itemId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Records a lost report or a found item, or edits one. */
const LostFoundItemModal = ({ open, item, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const kind = Form.useWatch('kind', form);
  const isNew = !item?._id;
  const isFound = (isNew ? kind : item?.kind) === SecurityLostFoundKind.FOUND;
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS, { skip: !open });
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS, { skip: !open });
  const options = { refetchQueries: SECURITY_LOST_FOUND_REFETCH_QUERIES };
  const [createItem, { loading: creating }] = useMutation(CREATE_SECURITY_LOST_FOUND_ITEM, options);
  const [updateItem, { loading: updating }] = useMutation(UPDATE_SECURITY_LOST_FOUND_ITEM, options);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (item?._id) {
      form.setFieldsValue({
        kind: item.kind ?? undefined,
        description: item.description ?? '',
        occurredAt: item.occurredAt ? dayjs(Number(item.occurredAt)) : undefined,
        eventId: item.eventId ?? undefined,
        areaId: item.areaId ?? undefined,
        locationText: item.locationText ?? '',
        contactName: item.contactName ?? '',
        contactPhone: item.contactPhone ?? '',
        contactCnic: item.contactCnic ?? '',
        storedAt: item.storedAt ?? '',
      });
    } else {
      form.setFieldsValue({ kind: SecurityLostFoundKind.FOUND, occurredAt: dayjs() });
    }
  }, [open, item, form]);

  const areas = (areasData?.allSecurityAreas ?? []).filter(
    area => area?._id && (area.isActive || area._id === item?.areaId)
  );
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const common = {
      description: values.description,
      occurredAt: String(values.occurredAt.valueOf()),
      eventId: values.eventId || null,
      areaId: values.areaId || null,
      locationText: values.locationText || null,
      contactName: values.contactName || null,
      contactPhone: values.contactPhone || null,
      contactCnic: values.contactCnic || null,
      storedAt: values.storedAt || null,
    };
    try {
      if (isNew) {
        const result = await createItem({ variables: { ...common, kind: values.kind } });
        message.success('Item recorded', 2);
        onClose();
        const createdId = result.data?.createSecurityLostFoundItem?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateItem({
          variables: { ...common, _id: item._id as string, version: item.version as number },
        });
        message.success('Item saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isNew ? 'Record Item' : `Edit ${item?.itemNo ?? 'Item'}`}
      open={open}
      width={680}
      okText={isNew ? 'Record' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        {isNew ? (
          <Form.Item name="kind" label="Item Was" {...formItemLayout}>
            <Radio.Group
              options={SECURITY_LOST_FOUND_KINDS.map(value => ({
                value,
                label: SecurityLostFoundKindNames[value],
              }))}
            />
          </Form.Item>
        ) : null}
        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: 'Please describe the item.' }]}
          {...formItemLayout}
        >
          <Input.TextArea rows={3} placeholder="What it is, its colour, any markings" />
        </Form.Item>
        <Form.Item
          name="occurredAt"
          label={isFound ? 'Found At' : 'Lost At'}
          rules={[{ required: true, message: 'Please enter when.' }]}
          {...formItemLayout}
        >
          <DatePicker
            showTime={{ format: 'hh:mm A', use12Hours: true }}
            format="DD MMM YYYY, hh:mm A"
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item name="eventId" label="Event" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={events.map(event => ({ value: event?._id as string, label: event?.name }))}
          />
        </Form.Item>
        <Form.Item name="areaId" label="Area" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={areas.map(area => ({ value: area?._id as string, label: area?.name }))}
          />
        </Form.Item>
        <Form.Item name="locationText" label="Exact Location" {...formItemLayout}>
          <Input />
        </Form.Item>
        <Form.Item name="contactName" label={isFound ? 'Found By' : 'Lost By'} {...formItemLayout}>
          <Input />
        </Form.Item>
        <Form.Item name="contactPhone" label="Phone" {...formItemLayout}>
          <Input />
        </Form.Item>
        <Form.Item name="contactCnic" label="CNIC" {...formItemLayout}>
          <Input placeholder="#####-#######-#" />
        </Form.Item>
        {isFound ? (
          <Form.Item name="storedAt" label="Kept At" {...formItemLayout}>
            <Input placeholder="Where the item is kept until it is claimed" />
          </Form.Item>
        ) : null}
      </Form>
    </Modal>
  );
};

export default LostFoundItemModal;
