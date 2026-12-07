import React, { useEffect } from 'react';
import { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type { HrAuditByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { useAllJobs } from '../common/hooks';
import { fromDateValue, toDateVariable } from '../common/qms/qms-display';
import {
  ALL_AUDIT_CHECKLISTS,
  AUDIT_REFETCH_QUERIES,
  CREATE_HR_AUDIT,
  UPDATE_HR_AUDIT,
  hrAuditorSource,
} from './gql';

type HrAudit = NonNullable<HrAuditByIdQuery['hrAuditById']>;

interface FormValues {
  checklistId?: string;
  title: string;
  auditDate: Dayjs;
  auditor?: PickedPerson | null;
  jobIds?: string[];
}

interface Props {
  open: boolean;
  // Empty to plan a new audit.
  audit?: HrAudit | null;
  onClose(): void;
  onCreated?(auditId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Plans an internal HR audit from a checklist, or changes its details. */
const AuditModal = ({ open, audit, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { allJobs } = useAllJobs();
  const isNew = !audit?._id;
  const { data } = useQuery(ALL_AUDIT_CHECKLISTS, { skip: !open || !isNew });
  const options = { refetchQueries: AUDIT_REFETCH_QUERIES };
  const [createAudit, { loading: creating }] = useMutation(CREATE_HR_AUDIT, options);
  const [updateAudit, { loading: updating }] = useMutation(UPDATE_HR_AUDIT, options);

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
        jobIds: (audit.jobIds ?? []).filter(Boolean) as string[],
      });
    } else {
      form.setFieldsValue({ auditor: null, jobIds: [] });
    }
  }, [open, audit, form]);

  const checklists = (data?.allAuditChecklists ?? []).filter(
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
      jobIds: values.jobIds ?? [],
    };
    try {
      if (isNew) {
        const result = await createAudit({
          variables: { ...common, checklistId: values.checklistId as string },
        });
        message.success('Audit planned', 2);
        onClose();
        const createdId = result.data?.createHrAudit?._id;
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
          <Input placeholder="e.g. Q3 HR audit" />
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
          source={hrAuditorSource}
          drawerTitle="Select the auditor"
          fieldLayout={formItemLayout}
        />
        <Form.Item
          name="jobIds"
          label="Jobs"
          extra="Empty means every job."
          {...formItemLayout}
        >
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            placeholder="Every job"
            options={(allJobs ?? [])
              .filter(job => job?._id)
              .map(job => ({ value: job?._id as string, label: job?.name }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AuditModal;
