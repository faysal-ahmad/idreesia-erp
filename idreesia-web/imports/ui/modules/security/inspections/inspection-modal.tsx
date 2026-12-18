import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type { SecurityInspectionByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { PersonPickerField, type PickedPerson } from '/imports/ui/modules/helpers/controls';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import ALL_SECURITY_BOOTHS from '/imports/ui/modules/security/setup/security-booths/gql/all-security-booths';

import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import { fromDateValue, toDateVariable } from '../incidents/incident-display';
import { securityQmsPeopleSource } from '../risks/gql';
import {
  ALL_SECURITY_INSPECTION_CHECKLISTS,
  CREATE_SECURITY_INSPECTION,
  SECURITY_INSPECTION_REFETCH_QUERIES,
  UPDATE_SECURITY_INSPECTION,
} from './gql';

type Inspection = NonNullable<SecurityInspectionByIdQuery['securityInspectionById']>;

interface FormValues {
  checklistId?: string;
  title: string;
  inspectionDate: Dayjs;
  inspector?: PickedPerson | null;
  boothId?: string | null;
  areaId?: string | null;
  eventId?: string | null;
}

interface Props {
  open: boolean;
  // Empty to plan a new inspection.
  inspection?: Inspection | null;
  onClose(): void;
  onCreated?(inspectionId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Plans a booth or area inspection from a checklist, or changes its details. */
const InspectionModal = ({ open, inspection, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const isNew = !inspection?._id;
  const { data: checklistsData } = useQuery(ALL_SECURITY_INSPECTION_CHECKLISTS, { skip: !open || !isNew });
  const { data: boothsData } = useQuery(ALL_SECURITY_BOOTHS, { skip: !open });
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS, { skip: !open });
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS, { skip: !open });
  const options = { refetchQueries: SECURITY_INSPECTION_REFETCH_QUERIES };
  const [createInspection, { loading: creating }] = useMutation(CREATE_SECURITY_INSPECTION, options);
  const [updateInspection, { loading: updating }] = useMutation(UPDATE_SECURITY_INSPECTION, options);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (inspection?._id) {
      form.setFieldsValue({
        title: inspection.title ?? '',
        inspectionDate: fromDateValue(inspection.inspectionDate),
        inspector: inspection.inspectorPersonId
          ? { _id: inspection.inspectorPersonId, name: inspection.inspector?.sharedData?.name ?? '' }
          : null,
        boothId: inspection.boothId ?? undefined,
        areaId: inspection.areaId ?? undefined,
        eventId: inspection.eventId ?? undefined,
      });
    } else {
      form.setFieldsValue({ inspectionDate: dayjs() });
    }
  }, [open, inspection, form]);

  const checklists = (checklistsData?.allSecurityInspectionChecklists ?? []).filter(
    checklist => checklist?._id && checklist.isActive
  );
  const booths = (boothsData?.allSecurityBooths ?? []).filter(booth => booth?._id);
  const areas = (areasData?.allSecurityAreas ?? []).filter(
    area => area?._id && (area.isActive || area._id === inspection?.areaId)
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
      title: values.title,
      inspectionDate: toDateVariable(values.inspectionDate) as string,
      inspectorPersonId: values.inspector?._id ?? null,
      boothId: values.boothId || null,
      areaId: values.areaId || null,
      eventId: values.eventId || null,
    };
    try {
      if (isNew) {
        const result = await createInspection({
          variables: { ...common, checklistId: values.checklistId as string },
        });
        message.success('Inspection planned', 2);
        onClose();
        const createdId = result.data?.createSecurityInspection?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateInspection({
          variables: { ...common, _id: inspection._id as string, version: inspection.version as number },
        });
        message.success('Inspection saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isNew ? 'Plan Inspection' : `Edit ${inspection?.inspectionNo ?? 'Inspection'}`}
      open={open}
      width={680}
      okText={isNew ? 'Plan' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        {isNew ? (
          <Form.Item
            name="checklistId"
            label="Checklist"
            rules={[{ required: true, message: 'Please choose the checklist.' }]}
            extra="Its items become the inspection's findings."
            {...formItemLayout}
          >
            <Select
              showSearch
              optionFilterProp="label"
              options={checklists.map(checklist => ({
                value: checklist?._id as string,
                label: checklist?.name,
              }))}
            />
          </Form.Item>
        ) : null}
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please enter a title.' }]}
          {...formItemLayout}
        >
          <Input placeholder="e.g. Night stay counter, weekly check" />
        </Form.Item>
        <Form.Item
          name="inspectionDate"
          label="Date"
          rules={[{ required: true, message: 'Please enter the date.' }]}
          {...formItemLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <PersonPickerField
          fieldName="inspector"
          fieldLabel="Inspector"
          source={securityQmsPeopleSource}
          drawerTitle="Select the inspector"
          fieldLayout={formItemLayout}
        />
        <Form.Item name="boothId" label="Booth" extra="Pick the booth, the area, or both." {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={booths.map(booth => ({ value: booth?._id as string, label: booth?.name }))}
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
        <Form.Item name="eventId" label="Event" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={events.map(event => ({ value: event?._id as string, label: event?.name }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default InspectionModal;
