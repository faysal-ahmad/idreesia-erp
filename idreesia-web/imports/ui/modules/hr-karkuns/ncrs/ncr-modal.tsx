import React, { useEffect } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Select, Switch } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  KARKUN_NCR_SEVERITIES,
  KARKUN_NCR_SOURCES,
  KarkunNcrSeverityNames,
  KarkunNcrSourceNames,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunNcrByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { useAllDutyLocations, useAllMSDuties } from '../common/hooks';
import { fromDateValue, toDateVariable, useKarkunQmsAccess } from '../common/qms/qms-display';
import {
  CREATE_HR_KARKUN_NCR,
  KARKUN_NCR_REFETCH_QUERIES,
  UPDATE_HR_KARKUN_NCR,
  karkunNcrKarkunSource,
} from './gql';

type Ncr = NonNullable<HrKarkunNcrByIdQuery['hrKarkunNcrById']>;

interface FormValues {
  title: string;
  raisedOn?: Dayjs | null;
  dutyId?: string | null;
  locationId?: string | null;
  person?: PickedPerson | null;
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

/** Raises an NCR about a duty, or edits its details and root cause. */
const KarkunNcrModal = ({ open, ncr, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { allMSDuties } = useAllMSDuties();
  const { allDutyLocations } = useAllDutyLocations();
  const { canViewRestrictedCapa } = useKarkunQmsAccess();
  const options = { refetchQueries: KARKUN_NCR_REFETCH_QUERIES };
  const [createNcr, { loading: creating }] = useMutation(CREATE_HR_KARKUN_NCR, options);
  const [updateNcr, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_NCR, options);
  const isNew = !ncr?._id;
  const dutyId = Form.useWatch('dutyId', form);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (ncr?._id) {
      form.setFieldsValue({
        title: ncr.title ?? '',
        raisedOn: fromDateValue(ncr.raisedOn),
        dutyId: ncr.dutyId ?? undefined,
        locationId: ncr.locationId ?? undefined,
        person: ncr.personId
          ? { _id: ncr.personId, name: ncr.person?.sharedData?.name ?? '' }
          : null,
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
      dutyId: values.dutyId || null,
      locationId: (values.dutyId && values.locationId) || null,
      personId: values.person?._id ?? null,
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
        const createdId = result.data?.createHrKarkunNcr?._id;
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
          <Select
            options={KARKUN_NCR_SOURCES.map(value => ({
              value,
              label: KarkunNcrSourceNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item
          name="severity"
          label="Severity"
          rules={[{ required: true, message: 'Please choose the severity.' }]}
          {...formItemLayout}
        >
          <Select
            options={KARKUN_NCR_SEVERITIES.map(value => ({
              value,
              label: KarkunNcrSeverityNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="dutyId" label="Duty" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="The duty it is about"
            onChange={() => form.setFieldsValue({ locationId: undefined })}
            options={(allMSDuties ?? [])
              .filter(duty => duty?._id)
              .map(duty => ({ value: duty?._id as string, label: duty?.name }))}
          />
        </Form.Item>
        <Form.Item name="locationId" label="Location" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            disabled={!dutyId}
            placeholder={dutyId ? 'If it is about one location' : 'Choose the duty first'}
            options={(allDutyLocations ?? [])
              .filter(location => location?._id && location.dutyId === dutyId)
              .map(location => ({ value: location?._id as string, label: location?.name }))}
          />
        </Form.Item>
        <PersonPickerField
          fieldName="person"
          fieldLabel="Karkun"
          source={karkunNcrKarkunSource}
          drawerTitle="Select the karkun"
          placeholder="If it is about one karkun"
          fieldLayout={formItemLayout}
        />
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
        {canViewRestrictedCapa ? (
          <Form.Item
            name="isRestricted"
            label="Restricted"
            valuePropName="checked"
            extra="Only users who can see restricted corrective actions will see it. Use it for conduct concerns and grievances."
            {...formItemLayout}
          >
            <Switch />
          </Form.Item>
        ) : null}
      </Form>
    </Modal>
  );
};

export default KarkunNcrModal;
