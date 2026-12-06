import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  KARKUN_COMPETENCY_LEVELS,
  KarkunCompetencyLevelNames,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { fromDateValue, toDateVariable } from '../common/qms/qms-display';
import {
  ALL_HR_KARKUN_COMPETENCIES,
  KARKUN_COMPETENCE_REFETCH_QUERIES,
  RECORD_HR_KARKUN_COMPETENCE,
  UPDATE_HR_KARKUN_COMPETENCE,
} from './gql';

/**
 * What the modal opens on: a new record (optionally for a given
 * competency, e.g. renewing one), or an existing record to correct.
 */
export interface KarkunCompetenceModalTarget {
  mode: 'new' | 'edit';
  recordId?: string;
  competencyId?: string | null;
  level?: number | null;
  achievedOn?: string | null;
  expiresOn?: string | null;
  remarks?: string | null;
}

interface FormValues {
  competencyId: string;
  level: number;
  achievedOn: Dayjs;
  expiresOn?: Dayjs | null;
  remarks?: string;
}

interface Props {
  personId: string;
  target: KarkunCompetenceModalTarget | null;
  onClose(): void;
}

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

/** Records a competence for a karkun, renews it, or corrects a record. */
const KarkunCompetenceModal = ({ personId, target, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { data } = useQuery(ALL_HR_KARKUN_COMPETENCIES, { skip: !target });
  const options = { refetchQueries: KARKUN_COMPETENCE_REFETCH_QUERIES };
  const [recordCompetence, { loading: recording }] = useMutation(RECORD_HR_KARKUN_COMPETENCE, options);
  const [updateCompetence, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_COMPETENCE, options);

  const isEdit = target?.mode === 'edit';
  const competencyId = Form.useWatch('competencyId', form);
  const achievedOn = Form.useWatch('achievedOn', form);
  const competencies = (data?.allHrKarkunCompetencies ?? []).filter(competency => competency?._id);
  const selected = competencies.find(competency => competency?._id === competencyId);

  useEffect(() => {
    if (!target) return;
    form.resetFields();
    form.setFieldsValue({
      competencyId: target.competencyId ?? undefined,
      level: target.level ?? 1,
      achievedOn: fromDateValue(target.achievedOn) ?? dayjs(),
      expiresOn: isEdit ? (fromDateValue(target.expiresOn) ?? null) : null,
      remarks: target.remarks ?? '',
    });
  }, [target]);

  let expiryHint = 'Never expires unless a date is entered.';
  if (selected?.validityMonths && achievedOn) {
    const worked = achievedOn.add(selected.validityMonths, 'month').format('DD MMM YYYY');
    expiryHint = `Leave empty to use ${worked} (valid for ${selected.validityMonths} months).`;
  }

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const common = {
      level: values.level,
      achievedOn: toDateVariable(values.achievedOn) as string,
      expiresOn: toDateVariable(values.expiresOn),
      remarks: values.remarks || null,
    };
    try {
      if (isEdit) {
        await updateCompetence({ variables: { _id: target?.recordId as string, ...common } });
        message.success('Record updated', 2);
      } else {
        await recordCompetence({
          variables: { personId, competencyId: values.competencyId, ...common },
        });
        message.success('Competence recorded', 2);
      }
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit Competence Record' : 'Record Competence'}
      open={!!target}
      width={600}
      okText="Save"
      confirmLoading={recording || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="competencyId"
          label="Competency"
          rules={[{ required: true, message: 'Please choose the competency.' }]}
          {...formItemLayout}
        >
          <Select
            showSearch
            optionFilterProp="label"
            disabled={isEdit || !!target?.competencyId}
            options={competencies
              .filter(competency => competency?.isActive || competency?._id === target?.competencyId)
              .map(competency => ({
                value: competency?._id as string,
                label: competency?.name,
              }))}
          />
        </Form.Item>
        <Form.Item name="level" label="Level" {...formItemLayout}>
          <Select
            options={KARKUN_COMPETENCY_LEVELS.map(level => ({
              value: level,
              label: KarkunCompetencyLevelNames[level],
            }))}
          />
        </Form.Item>
        <Form.Item
          name="achievedOn"
          label="Achieved On"
          rules={[{ required: true, message: 'Please enter the date.' }]}
          {...formItemLayout}
        >
          <DatePicker
            format="DD MMM YYYY"
            style={{ width: '100%' }}
            disabledDate={date => date.isAfter(dayjs(), 'day')}
          />
        </Form.Item>
        <Form.Item name="expiresOn" label="Expires On" extra={expiryHint} {...formItemLayout}>
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="remarks" label="Remarks" {...formItemLayout}>
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default KarkunCompetenceModal;
