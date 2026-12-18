import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal } from 'antd';

import { message } from '/imports/ui/antd-feedback';

import { CREATE_VISIT, UPDATE_VISIT, visitTravellerSource } from './gql';
import { API_DATE_FORMAT, personLabel, VISIT_DATE_FORMAT, type Visit } from './visit-display';
import VisitPeopleInput, { type VisitPersonValue } from './visit-people-input';

interface FormValues {
  title: string;
  dates: [Dayjs, Dayjs];
  purpose?: string;
  travelArrangements?: string;
  travellers?: VisitPersonValue[];
}

interface Props {
  open: boolean;
  /** Empty to plan a new visit. */
  visit?: Visit | null;
  onClose(): void;
  onCreated?(visitId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Plans a visit, or changes its details and travellers. */
const VisitModal = ({ open, visit, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const [createVisit, { loading: creating }] = useMutation(CREATE_VISIT);
  const [updateVisit, { loading: updating }] = useMutation(UPDATE_VISIT);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (visit) {
      form.setFieldsValue({
        title: visit.title,
        dates: [dayjs(visit.startDate), dayjs(visit.endDate)],
        purpose: visit.purpose ?? undefined,
        travelArrangements: visit.travelArrangements ?? undefined,
        travellers: visit.travellers.map(({ personId, isLead, person }) => ({
          _id: personId,
          name: personLabel(person),
          isLead,
        })),
      });
    }
    // Filled in when it opens; a refetch must not undo what was typed.
  }, [open, form]);

  const handleSave = async () => {
    let formValues: FormValues;
    try {
      formValues = await form.validateFields();
    } catch {
      return;
    }
    const values = {
      title: formValues.title,
      startDate: formValues.dates[0].format(API_DATE_FORMAT),
      endDate: formValues.dates[1].format(API_DATE_FORMAT),
      purpose: formValues.purpose || null,
      travelArrangements: formValues.travelArrangements || null,
      travellers: (formValues.travellers ?? []).map(({ _id, isLead }) => ({
        personId: _id,
        isLead: !!isLead,
      })),
    };
    try {
      if (visit) {
        await updateVisit({ variables: { _id: visit._id, version: visit.version, values } });
        message.success('Visit saved', 2);
        onClose();
      } else {
        const result = await createVisit({ variables: { values } });
        message.success('Visit planned', 2);
        onClose();
        const visitId = result.data?.createMehfilCoordinationVisit?._id;
        if (visitId) onCreated?.(visitId);
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={visit ? 'Edit Visit' : 'New Visit'}
      open={open}
      width={680}
      okText="Save"
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form name="visit" form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, whitespace: true, message: 'Please enter a title.' }]}
          {...formItemLayout}
        >
          <Input maxLength={255} placeholder="e.g. Lahore and Kasur mehfils" />
        </Form.Item>
        <Form.Item
          name="dates"
          label="Dates"
          rules={[{ required: true, message: 'Please choose when the visit starts and ends.' }]}
          {...formItemLayout}
        >
          <DatePicker.RangePicker format={VISIT_DATE_FORMAT} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="purpose" label="Purpose" {...formItemLayout}>
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item name="travelArrangements" label="Travel Arrangements" {...formItemLayout}>
          <Input.TextArea rows={3} placeholder="Transport, departure times, where the team stays" />
        </Form.Item>
        <Form.Item name="travellers" label="Travellers" {...formItemLayout}>
          <VisitPeopleInput
            withLead
            addLabel="Add Travellers"
            drawerTitle="Add Travellers"
            source={visitTravellerSource}
            sourceLabel="Team members"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default VisitModal;
