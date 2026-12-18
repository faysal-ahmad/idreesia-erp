import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, InputNumber, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  SECURITY_DRILL_OUTCOMES,
  SECURITY_DRILL_TYPES,
  SecurityDrillOutcomeNames,
  SecurityDrillTypeNames,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityDrillByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { PersonPickerField, type PickedPerson } from '/imports/ui/modules/helpers/controls';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';

import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import { fromDateValue, toDateTimeVariable } from '../incidents/incident-display';
import { securityQmsPeopleSource } from '../risks/gql';
import { CREATE_SECURITY_DRILL, SECURITY_DRILL_REFETCH_QUERIES, UPDATE_SECURITY_DRILL } from './gql';

type Drill = NonNullable<SecurityDrillByIdQuery['securityDrillById']>;

interface FormValues {
  drillType: string;
  title: string;
  eventId?: string | null;
  areaId?: string | null;
  conductedAt: Dayjs;
  coordinator?: PickedPerson | null;
  participants?: number | null;
  durationMinutes?: number | null;
  observations?: string;
  outcome: string;
}

interface Props {
  open: boolean;
  // Empty to record a new drill.
  drill?: Drill | null;
  onClose(): void;
  onCreated?(drillId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Records a drill once it has been held, or edits one. */
const DrillModal = ({ open, drill, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const isNew = !drill?._id;
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS, { skip: !open });
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS, { skip: !open });
  const options = { refetchQueries: SECURITY_DRILL_REFETCH_QUERIES };
  const [createDrill, { loading: creating }] = useMutation(CREATE_SECURITY_DRILL, options);
  const [updateDrill, { loading: updating }] = useMutation(UPDATE_SECURITY_DRILL, options);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (drill?._id) {
      form.setFieldsValue({
        drillType: drill.drillType ?? undefined,
        title: drill.title ?? '',
        eventId: drill.eventId ?? undefined,
        areaId: drill.areaId ?? undefined,
        conductedAt: fromDateValue(drill.conductedAt),
        coordinator: drill.coordinatorPersonId
          ? { _id: drill.coordinatorPersonId, name: drill.coordinator?.sharedData?.name ?? '' }
          : null,
        participants: drill.participants ?? undefined,
        durationMinutes: drill.durationMinutes ?? undefined,
        observations: drill.observations ?? '',
        outcome: drill.outcome ?? undefined,
      });
    } else {
      form.setFieldsValue({ conductedAt: dayjs() });
    }
  }, [open, drill, form]);

  const areas = (areasData?.allSecurityAreas ?? []).filter(
    area => area?._id && (area.isActive || area._id === drill?.areaId)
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
      drillType: values.drillType,
      title: values.title,
      eventId: values.eventId || null,
      areaId: values.areaId || null,
      conductedAt: toDateTimeVariable(values.conductedAt) as string,
      coordinatorPersonId: values.coordinator?._id ?? null,
      participants: values.participants ?? null,
      durationMinutes: values.durationMinutes ?? null,
      observations: values.observations || null,
      outcome: values.outcome,
    };
    try {
      if (isNew) {
        const result = await createDrill({ variables: common });
        message.success('Drill recorded', 2);
        onClose();
        const createdId = result.data?.createSecurityDrill?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateDrill({
          variables: { ...common, _id: drill._id as string, version: drill.version as number },
        });
        message.success('Drill saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isNew ? 'Record Drill' : `Edit ${drill?.drillNo ?? 'Drill'}`}
      open={open}
      width={680}
      okText={isNew ? 'Record' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="drillType"
          label="Drill"
          rules={[{ required: true, message: 'Please choose the kind of drill.' }]}
          {...formItemLayout}
        >
          <Select options={SECURITY_DRILL_TYPES.map(value => ({ value, label: SecurityDrillTypeNames[value] }))} />
        </Form.Item>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please enter a title.' }]}
          {...formItemLayout}
        >
          <Input placeholder="e.g. Main hall evacuation" />
        </Form.Item>
        <Form.Item
          name="conductedAt"
          label="Held At"
          rules={[{ required: true, message: 'Please enter when it was held.' }]}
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
        <PersonPickerField
          fieldName="coordinator"
          fieldLabel="Coordinator"
          source={securityQmsPeopleSource}
          drawerTitle="Select the coordinator"
          fieldLayout={formItemLayout}
        />
        <Form.Item name="participants" label="Participants" {...formItemLayout}>
          <InputNumber min={0} precision={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="durationMinutes" label="Duration (min)" {...formItemLayout}>
          <InputNumber min={0} max={1440} precision={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="outcome"
          label="Outcome"
          rules={[{ required: true, message: 'Please choose how it went.' }]}
          {...formItemLayout}
        >
          <Select
            options={SECURITY_DRILL_OUTCOMES.map(value => ({ value, label: SecurityDrillOutcomeNames[value] }))}
          />
        </Form.Item>
        <Form.Item name="observations" label="Observations" {...formItemLayout}>
          <Input.TextArea rows={4} placeholder="What went well, and what did not" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DrillModal;
