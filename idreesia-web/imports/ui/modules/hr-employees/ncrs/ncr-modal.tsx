import React, { useEffect, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { RobotOutlined } from '@ant-design/icons';
import { Button, DatePicker, Form, Input, Modal, Select, Switch } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  NCR_SEVERITIES,
  NCR_SOURCES,
  NcrSeverityNames,
  NcrSourceNames,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { NcrByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { useAiDrafting } from '../common/ai/use-ai-drafting';
import { useAllJobs } from '../common/hooks';
import { fromDateValue, toDateVariable, useQmsAccess } from '../common/qms/qms-display';
import { CREATE_NCR, DRAFT_HR_NCR, NCR_REFETCH_QUERIES, UPDATE_NCR, ncrEmployeeSource } from './gql';

type Ncr = NonNullable<NcrByIdQuery['ncrById']>;

interface FormValues {
  title: string;
  raisedOn?: Dayjs | null;
  person?: PickedPerson | null;
  jobId?: string | null;
  source: string;
  severity: string;
  description: string;
  rootCause?: string;
  isRestricted?: boolean;
}

interface Props {
  open: boolean;
  // Empty for a new NCR.
  ncr?: Ncr | null;
  onClose(): void;
  onCreated?(ncrId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Raises an NCR, or edits its details and root cause. */
const NcrModal = ({ open, ncr, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { allJobs } = useAllJobs();
  const { canSeeRestrictedCapa, canManageCapa } = useQmsAccess();
  const isNew = !ncr?._id;
  const { aiDrafting } = useAiDrafting(isNew && canManageCapa);
  const [account, setAccount] = useState('');
  const options = { refetchQueries: NCR_REFETCH_QUERIES };
  const [createNcr, { loading: creating }] = useMutation(CREATE_NCR, options);
  const [updateNcr, { loading: updating }] = useMutation(UPDATE_NCR, options);
  const [draftNcr, { loading: drafting }] = useMutation(DRAFT_HR_NCR);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    setAccount('');
    if (ncr?._id) {
      form.setFieldsValue({
        title: ncr.title ?? '',
        raisedOn: fromDateValue(ncr.raisedOn),
        person: ncr.personId
          ? { _id: ncr.personId, name: ncr.person?.sharedData?.name ?? '' }
          : null,
        jobId: ncr.jobId ?? undefined,
        source: ncr.source ?? undefined,
        severity: ncr.severity ?? undefined,
        description: ncr.description ?? '',
        rootCause: ncr.rootCause ?? '',
        isRestricted: !!ncr.isRestricted,
      });
    } else {
      form.setFieldsValue({ raisedOn: dayjs().startOf('day'), person: null, isRestricted: false });
    }
  }, [open, ncr, form]);

  // The AI fills in the form from the account; the user checks it before raising.
  const handleDraft = async () => {
    try {
      const result = await draftNcr({ variables: { text: account } });
      const draft = result.data?.draftHrNcr;
      if (!draft) return;
      form.setFieldsValue({
        title: draft.title ?? undefined,
        description: draft.description ?? undefined,
        ...(draft.source ? { source: draft.source } : {}),
        ...(draft.severity ? { severity: draft.severity } : {}),
        ...(draft.jobId ? { jobId: draft.jobId } : {}),
      });
      message.success('Filled in. Check each field before raising the NCR.', 4);
      if (draft.warning) message.warning(draft.warning, 6);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const common = {
      title: values.title,
      raisedOn: toDateVariable(values.raisedOn),
      personId: values.person?._id ?? null,
      jobId: values.jobId || null,
      source: values.source,
      severity: values.severity,
      description: values.description,
      isRestricted: !!values.isRestricted,
    };
    try {
      if (isNew) {
        const result = await createNcr({ variables: common });
        message.success('NCR raised', 2);
        onClose();
        const createdId = result.data?.createNcr?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateNcr({
          variables: {
            ...common,
            _id: ncr._id as string,
            version: ncr.version as number,
            rootCause: values.rootCause || null,
          },
        });
        message.success('NCR saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isNew ? 'New NCR' : `Edit ${ncr?.ncrNo ?? 'NCR'}`}
      open={open}
      width={720}
      okText={isNew ? 'Raise' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      {isNew && aiDrafting ? (
        <div className="ai-draft-box">
          <Input.TextArea
            rows={3}
            maxLength={4000}
            value={account}
            placeholder="Describe what happened in your own words, and the AI fills in the form below."
            onChange={event => setAccount(event.target.value)}
          />
          <Button
            icon={<RobotOutlined />}
            loading={drafting}
            disabled={!account.trim()}
            onClick={handleDraft}
          >
            Fill In with AI
          </Button>
        </div>
      ) : null}
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please give the NCR a title.' }]}
          {...formItemLayout}
        >
          <Input />
        </Form.Item>
        <Form.Item name="raisedOn" label="Raised On" {...formItemLayout}>
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="source"
          label="Source"
          rules={[{ required: true, message: 'Please choose where it came from.' }]}
          {...formItemLayout}
        >
          <Select options={NCR_SOURCES.map(value => ({ value, label: NcrSourceNames[value] }))} />
        </Form.Item>
        <Form.Item
          name="severity"
          label="Severity"
          rules={[{ required: true, message: 'Please choose the severity.' }]}
          {...formItemLayout}
        >
          <Select
            options={NCR_SEVERITIES.map(value => ({ value, label: NcrSeverityNames[value] }))}
          />
        </Form.Item>
        <PersonPickerField
          fieldName="person"
          fieldLabel="Employee"
          source={ncrEmployeeSource}
          drawerTitle="Select the employee"
          placeholder="If it is about one employee"
          fieldLayout={formItemLayout}
        />
        <Form.Item name="jobId" label="Job" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="If it is about one job"
            options={(allJobs ?? [])
              .filter(job => job?._id)
              .map(job => ({ value: job?._id as string, label: job?.name }))}
          />
        </Form.Item>
        <Form.Item
          name="description"
          label="What Happened"
          rules={[{ required: true, message: 'Please describe the nonconformity.' }]}
          {...formItemLayout}
        >
          <Input.TextArea rows={4} />
        </Form.Item>
        {isNew ? null : (
          <Form.Item
            name="rootCause"
            label="Root Cause"
            extra="Needed before the actions can be planned."
            {...formItemLayout}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        )}
        {canSeeRestrictedCapa ? (
          <Form.Item
            name="isRestricted"
            label="Restricted"
            valuePropName="checked"
            extra="Only users who can see restricted corrective actions will see it. Use it for grievances."
            {...formItemLayout}
          >
            <Switch />
          </Form.Item>
        ) : null}
      </Form>
    </Modal>
  );
};

export default NcrModal;
