import React, { useEffect } from 'react';
import { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  SECURITY_RISK_RATINGS,
  SecurityRiskImpactNames,
  SecurityRiskLikelihoodNames,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityRiskByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { PersonPickerField, type PickedPerson } from '/imports/ui/modules/helpers/controls';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';

import { ALL_SECURITY_AREAS } from '../incidents/setup-gql';
import { fromDateValue, toDateVariable } from '../incidents/incident-display';
import {
  CREATE_SECURITY_RISK,
  SECURITY_RISK_REFETCH_QUERIES,
  UPDATE_SECURITY_RISK,
  securityQmsPeopleSource,
} from './gql';

type Risk = NonNullable<SecurityRiskByIdQuery['securityRiskById']>;

interface FormValues {
  title: string;
  description?: string;
  eventId?: string | null;
  areaId?: string | null;
  likelihood: number;
  impact: number;
  controls?: string;
  residualLikelihood?: number | null;
  residualImpact?: number | null;
  owner?: PickedPerson | null;
  reviewDate?: Dayjs | null;
}

interface Props {
  open: boolean;
  // Empty to add a new risk.
  risk?: Risk | null;
  // For a new risk of a pre-event assessment.
  eventId?: string | null;
  onClose(): void;
  onCreated?(riskId: string): void;
}

const formItemLayout = {
  labelCol: { span: 7 },
  wrapperCol: { span: 17 },
};

const ratingOptions = (names: Record<number, string>) =>
  SECURITY_RISK_RATINGS.map(value => ({ value, label: names[value] }));

/** Adds a risk to the register, or edits one. Controls are entered one per line. */
const RiskModal = ({ open, risk, eventId, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const isNew = !risk?._id;
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS, { skip: !open });
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS, { skip: !open });
  const options = { refetchQueries: SECURITY_RISK_REFETCH_QUERIES };
  const [createRisk, { loading: creating }] = useMutation(CREATE_SECURITY_RISK, options);
  const [updateRisk, { loading: updating }] = useMutation(UPDATE_SECURITY_RISK, options);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (risk?._id) {
      form.setFieldsValue({
        title: risk.title ?? '',
        description: risk.description ?? '',
        eventId: risk.eventId ?? undefined,
        areaId: risk.areaId ?? undefined,
        likelihood: risk.likelihood ?? undefined,
        impact: risk.impact ?? undefined,
        controls: (risk.controls ?? []).filter(Boolean).join('\n'),
        residualLikelihood: risk.residualLikelihood ?? undefined,
        residualImpact: risk.residualImpact ?? undefined,
        owner: risk.ownerPersonId
          ? { _id: risk.ownerPersonId, name: risk.owner?.sharedData?.name ?? '' }
          : null,
        reviewDate: fromDateValue(risk.reviewDate) ?? null,
      });
    } else {
      form.setFieldsValue({ eventId: eventId ?? undefined });
    }
  }, [open, risk, eventId, form]);

  const areas = (areasData?.allSecurityAreas ?? []).filter(
    area => area?._id && (area.isActive || area._id === risk?.areaId)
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
      description: values.description || null,
      eventId: values.eventId || null,
      areaId: values.areaId || null,
      likelihood: values.likelihood,
      impact: values.impact,
      controls: (values.controls ?? '')
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean),
      residualLikelihood: values.residualLikelihood ?? null,
      residualImpact: values.residualImpact ?? null,
      ownerPersonId: values.owner?._id ?? null,
      reviewDate: toDateVariable(values.reviewDate),
    };
    try {
      if (isNew) {
        const result = await createRisk({ variables: common });
        message.success('Risk added', 2);
        onClose();
        const createdId = result.data?.createSecurityRisk?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateRisk({
          variables: { ...common, _id: risk._id as string, version: risk.version as number },
        });
        message.success('Risk saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isNew ? 'Add Risk' : `Edit ${risk?.riskNo ?? 'Risk'}`}
      open={open}
      width={720}
      okText={isNew ? 'Add' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="title"
          label="Risk"
          rules={[{ required: true, message: 'Please name the risk.' }]}
          {...formItemLayout}
        >
          <Input placeholder="What could happen" />
        </Form.Item>
        <Form.Item name="description" label="Description" {...formItemLayout}>
          <Input.TextArea rows={3} placeholder="How it could happen, and what it would lead to" />
        </Form.Item>
        <Form.Item
          name="eventId"
          label="Event"
          extra="Leave empty for a risk that applies all year."
          {...formItemLayout}
        >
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
        <Form.Item
          name="likelihood"
          label="Likelihood"
          rules={[{ required: true, message: 'Please rate the likelihood.' }]}
          {...formItemLayout}
        >
          <Select options={ratingOptions(SecurityRiskLikelihoodNames)} />
        </Form.Item>
        <Form.Item
          name="impact"
          label="Impact"
          rules={[{ required: true, message: 'Please rate the impact.' }]}
          {...formItemLayout}
        >
          <Select options={ratingOptions(SecurityRiskImpactNames)} />
        </Form.Item>
        <Form.Item name="controls" label="Controls" extra="One per line." {...formItemLayout}>
          <Input.TextArea rows={4} placeholder="What is in place, or planned, to reduce it" />
        </Form.Item>
        <Form.Item
          name="residualLikelihood"
          label="Residual Likelihood"
          extra="With the controls in place."
          {...formItemLayout}
        >
          <Select allowClear options={ratingOptions(SecurityRiskLikelihoodNames)} />
        </Form.Item>
        <Form.Item name="residualImpact" label="Residual Impact" {...formItemLayout}>
          <Select allowClear options={ratingOptions(SecurityRiskImpactNames)} />
        </Form.Item>
        <PersonPickerField
          fieldName="owner"
          fieldLabel="Owner"
          source={securityQmsPeopleSource}
          drawerTitle="Select the risk owner"
          fieldLayout={formItemLayout}
        />
        <Form.Item name="reviewDate" label="Next Review" {...formItemLayout}>
          <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default RiskModal;
