import React, { useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { type Dayjs } from 'dayjs';
import { DatePicker, Form, Input, Modal, Radio, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { fromDateValue, toDateVariable } from '../common/qms/qms-display';
import {
  ALL_HR_KARKUN_TRAINING_COURSES,
  CREATE_HR_KARKUN_TRAINING_SESSION,
  KARKUN_TRAINING_REFETCH_QUERIES,
  UPDATE_HR_KARKUN_TRAINING_SESSION,
  hrKarkunTrainingTrainerSource,
} from './gql';

/** The session being edited, or what a new one starts with. */
export interface KarkunSessionModalTarget {
  mode: 'new' | 'edit';
  _id?: string;
  version?: number | null;
  courseId?: string | null;
  title?: string | null;
  scheduledOn?: string | null;
  endsOn?: string | null;
  trainerPersonId?: string | null;
  trainerDisplayName?: string | null;
  trainerName?: string | null;
  venue?: string | null;
  remarks?: string | null;
  // New sessions only: who is on it from the start (from training needs).
  attendeePersonIds?: string[];
}

interface FormValues {
  courseId?: string;
  title?: string;
  scheduledOn?: Dayjs;
  endsOn?: Dayjs | null;
  trainerKind: 'karkun' | 'external';
  trainer?: PickedPerson | null;
  trainerName?: string;
  venue?: string;
  remarks?: string;
}

interface Props {
  target: KarkunSessionModalTarget | null;
  onClose(): void;
  onCreated?(sessionId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Plans a training session, or edits one still planned. */
const KarkunSessionModal = ({ target, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const trainerKind = Form.useWatch('trainerKind', form);
  const { data: coursesData } = useQuery(ALL_HR_KARKUN_TRAINING_COURSES, { skip: !target });
  const options = { refetchQueries: KARKUN_TRAINING_REFETCH_QUERIES };
  const [createSession, { loading: creating }] = useMutation(CREATE_HR_KARKUN_TRAINING_SESSION, options);
  const [updateSession, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_TRAINING_SESSION, options);
  const isEdit = target?.mode === 'edit';

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    form.setFieldsValue({
      courseId: target.courseId ?? undefined,
      title: target.title ?? '',
      scheduledOn: fromDateValue(target.scheduledOn),
      endsOn: fromDateValue(target.endsOn) ?? null,
      trainerKind: target.trainerName && !target.trainerPersonId ? 'external' : 'karkun',
      trainer: target.trainerPersonId
        ? { _id: target.trainerPersonId, name: target.trainerDisplayName ?? '' }
        : null,
      trainerName: target.trainerName ?? '',
      venue: target.venue ?? '',
      remarks: target.remarks ?? '',
    });
  }, [target, form]);

  const courseOptions = (coursesData?.allHrKarkunTrainingCourses ?? [])
    .filter(course => course?._id && (course.isActive || course._id === target?.courseId))
    .map(course => ({
      value: course?._id as string,
      label: course?.isActive ? course?.title : `${course?.title} (inactive)`,
    }));

  const handleSave = async () => {
    if (!target) return;
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const isKarkun = values.trainerKind === 'karkun';
    const common = {
      title: values.title || null,
      scheduledOn: toDateVariable(values.scheduledOn) as string,
      endsOn: toDateVariable(values.endsOn),
      trainerPersonId: isKarkun ? (values.trainer?._id ?? null) : null,
      trainerName: isKarkun ? null : values.trainerName || null,
      venue: values.venue || null,
      remarks: values.remarks || null,
    };
    try {
      if (isEdit) {
        await updateSession({
          variables: {
            _id: target._id as string,
            version: target.version as number,
            ...common,
          },
        });
        message.success('Session updated', 2);
        onClose();
      } else {
        const result = await createSession({
          variables: {
            courseId: values.courseId as string,
            attendeePersonIds: target.attendeePersonIds ?? [],
            ...common,
          },
        });
        message.success('Session planned', 2);
        onClose();
        const createdId = result.data?.createHrKarkunTrainingSession?._id;
        if (createdId) onCreated?.(createdId);
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const attendeeCount = target?.attendeePersonIds?.length ?? 0;

  return (
    <Modal
      title={isEdit ? 'Edit Training Session' : 'New Training Session'}
      open={!!target}
      width={660}
      okText="Save"
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="courseId"
          label="Course"
          rules={[{ required: true, message: 'Please choose a course.' }]}
          {...formItemLayout}
        >
          <Select
            showSearch
            optionFilterProp="label"
            disabled={isEdit}
            options={courseOptions}
          />
        </Form.Item>
        <Form.Item
          name="title"
          label="Title"
          extra={isEdit ? undefined : "Leave empty to use the course's title."}
          {...formItemLayout}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="scheduledOn"
          label="Date"
          rules={[{ required: true, message: 'Please enter the date.' }]}
          {...formItemLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="endsOn"
          label="Last Day"
          extra="Only for a session over several days."
          {...formItemLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="trainerKind" label="Trainer Is" {...formItemLayout}>
          <Radio.Group
            options={[
              { value: 'karkun', label: 'A karkun' },
              { value: 'external', label: 'External' },
            ]}
          />
        </Form.Item>
        {trainerKind === 'external' ? (
          <Form.Item name="trainerName" label="Trainer Name" {...formItemLayout}>
            <Input placeholder="Name and organisation" />
          </Form.Item>
        ) : (
          <PersonPickerField
            fieldName="trainer"
            fieldLabel="Trainer"
            source={hrKarkunTrainingTrainerSource}
            drawerTitle="Select the trainer"
            fieldLayout={formItemLayout}
          />
        )}
        <Form.Item name="venue" label="Venue" {...formItemLayout}>
          <Input />
        </Form.Item>
        <Form.Item name="remarks" label="Remarks" {...formItemLayout}>
          <Input.TextArea rows={2} />
        </Form.Item>
        {!isEdit && attendeeCount > 0 ? (
          <Form.Item label="Attendees" {...formItemLayout}>
            {attendeeCount === 1 ? '1 karkun' : `${attendeeCount} karkuns`} from training
            needs
          </Form.Item>
        ) : null}
      </Form>
    </Modal>
  );
};

export default KarkunSessionModal;
