import React, { useEffect } from 'react';
import { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type { HrKarkunAuditByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { useAllMSDuties } from '../common/hooks';
import { fromDateValue, toDateVariable } from '../common/qms/qms-display';
import {
  ALL_HR_KARKUN_AUDIT_CHECKLISTS,
  CREATE_HR_KARKUN_AUDIT,
  KARKUN_AUDIT_REFETCH_QUERIES,
  UPDATE_HR_KARKUN_AUDIT,
  karkunAuditorSource,
} from './gql';

type KarkunAudit = NonNullable<HrKarkunAuditByIdQuery['hrKarkunAuditById']>;

interface FormValues {
  checklistId?: string;
  title: string;
  auditDate: Dayjs;
  auditor?: PickedPerson | null;
  dutyIds?: string[];
}

interface Props {
  open: boolean;
  // Empty to plan a new audit.
  audit?: KarkunAudit | null;
  onClose(): void;
  onCreated?(auditId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Plans a duty readiness audit from a checklist, or changes its details. */
const KarkunAuditModal = ({ open, audit, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { allMSDuties } = useAllMSDuties();
  const isNew = !audit?._id;
  const { data } = useQuery(ALL_HR_KARKUN_AUDIT_CHECKLISTS, { skip: !open || !isNew });
  const options = { refetchQueries: KARKUN_AUDIT_REFETCH_QUERIES };
  const [createAudit, { loading: creating }] = useMutation(CREATE_HR_KARKUN_AUDIT, options);
  const [updateAudit, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_AUDIT, options);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (audit?._id) {
      form.setFieldsValue({
        title: audit.title ?? '',
        auditDate: fromDateValue(audit.auditDate),
        auditor: audit.auditorPersonId
          ? { _id: audit.auditorPersonId, name: audit.auditor?.sharedData?.name ?? '' }
          : null,
        dutyIds: (audit.dutyIds ?? []).filter(Boolean) as string[],
      });
    } else {
      form.setFieldsValue({ auditor: null, dutyIds: [] });
    }
  }, [open, audit, form]);

  const checklists = (data?.allHrKarkunAuditChecklists ?? []).filter(
    checklist => checklist?._id && checklist.isActive
  );

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const common = {
      title: values.title,
      auditDate: toDateVariable(values.auditDate) as string,
      auditorPersonId: values.auditor?._id ?? null,
      dutyIds: values.dutyIds ?? [],
    };
    try {
      if (isNew) {
        const result = await createAudit({
          variables: { ...common, checklistId: values.checklistId as string },
        });
        message.success('Audit planned', 2);
        onClose();
        const createdId = result.data?.createHrKarkunAudit?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateAudit({
          variables: { ...common, _id: audit._id as string, version: audit.version as number },
        });
        message.success('Audit saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isNew ? 'New Audit' : `Edit ${audit?.auditNo ?? 'Audit'}`}
      open={open}
      width={640}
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
            rules={[{ required: true, message: 'Please choose a checklist.' }]}
            {...formItemLayout}
          >
            <Select
              showSearch
              optionFilterProp="label"
              options={checklists.map(checklist => ({
                value: checklist?._id as string,
                label: checklist?.name,
              }))}
              notFoundContent="No active checklists. Add one under Setup → Audit Checklists."
            />
          </Form.Item>
        ) : null}
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please give the audit a title.' }]}
          {...formItemLayout}
        >
          <Input placeholder="e.g. Urs duty readiness audit" />
        </Form.Item>
        <Form.Item
          name="auditDate"
          label="Audit Date"
          rules={[{ required: true, message: 'Please enter the audit date.' }]}
          {...formItemLayout}
        >
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <PersonPickerField
          fieldName="auditor"
          fieldLabel="Auditor"
          source={karkunAuditorSource}
          drawerTitle="Select the auditor"
          fieldLayout={formItemLayout}
        />
        <Form.Item
          name="dutyIds"
          label="Duties"
          extra="Empty means every duty."
          {...formItemLayout}
        >
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            placeholder="Every duty"
            options={(allMSDuties ?? [])
              .filter(duty => duty?._id)
              .map(duty => ({ value: duty?._id as string, label: duty?.name }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default KarkunAuditModal;
