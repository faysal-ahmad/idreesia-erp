import React, { useEffect, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, Radio, Select } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  SECURITY_RESTRICTION_SCOPES,
  SECURITY_RESTRICTION_TYPES,
  SecurityRestrictionScope,
  SecurityRestrictionScopeNames,
  SecurityRestrictionType,
  SecurityRestrictionTypeNames,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityRestrictionByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';

import { PAGED_SECURITY_INCIDENTS } from '../incidents/gql';
import { useSecurityIncidentAccess } from '../incidents/incident-display';
import {
  CREATE_SECURITY_RESTRICTION,
  SECURITY_RESTRICTION_REFETCH_QUERIES,
  UPDATE_SECURITY_RESTRICTION,
  securityRestrictionPeopleSource,
} from './gql';

type Restriction = NonNullable<SecurityRestrictionByIdQuery['securityRestrictionById']>;

/** What a new entry starts with, e.g. when banning a suspect from their incident. */
export interface RestrictionPrefill {
  personId?: string | null;
  personName?: string | null;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  incidentId?: string | null;
  incidentLabel?: string | null;
}

interface FormValues {
  onRecord: boolean;
  person?: PickedPerson | null;
  name?: string;
  cnicNumber?: string;
  phoneNumber?: string;
  type: string;
  scope: string;
  reason: string;
  dates: [Dayjs | null, Dayjs | null];
  incidentIds?: string[];
}

interface Props {
  open: boolean;
  // Empty to add an entry.
  restriction?: Restriction | null;
  prefill?: RestrictionPrefill | null;
  onClose(): void;
  onCreated?(restrictionId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const toDate = (value?: Dayjs | null) => (value ? String(value.startOf('day').valueOf()) : null);

/** Bans or watches someone, or changes their entry. */
const RestrictionModal = ({ open, restriction, prefill, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const onRecord = Form.useWatch('onRecord', form);
  const { canView: canViewIncidents } = useSecurityIncidentAccess();
  const isNew = !restriction?._id;
  const [incidentText, setIncidentText] = useState('');
  const options = { refetchQueries: SECURITY_RESTRICTION_REFETCH_QUERIES };
  const [createRestriction, { loading: creating }] = useMutation(CREATE_SECURITY_RESTRICTION, options);
  const [updateRestriction, { loading: updating }] = useMutation(UPDATE_SECURITY_RESTRICTION, options);
  const { data: incidentsData } = useQuery(PAGED_SECURITY_INCIDENTS, {
    variables: { text: incidentText || null, pageIndex: '0', pageSize: '20' },
    skip: !open || !canViewIncidents,
  });

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    setIncidentText('');
    if (restriction?._id) {
      form.setFieldsValue({
        onRecord: !!restriction.personId,
        person: restriction.personId
          ? { _id: restriction.personId, name: restriction.person?.sharedData?.name ?? '' }
          : null,
        name: restriction.name ?? '',
        cnicNumber: restriction.cnicNumber ?? '',
        phoneNumber: restriction.phoneNumber ?? '',
        type: restriction.type ?? undefined,
        scope: restriction.scope ?? undefined,
        reason: restriction.reason ?? '',
        dates: [
          restriction.effectiveFrom ? dayjs(Number(restriction.effectiveFrom)) : null,
          restriction.effectiveTo ? dayjs(Number(restriction.effectiveTo)) : null,
        ],
        incidentIds: (restriction.incidentIds ?? []).filter((id): id is string => !!id),
      });
    } else {
      form.setFieldsValue({
        onRecord: prefill ? !!prefill.personId : true,
        person: prefill?.personId ? { _id: prefill.personId, name: prefill.personName ?? '' } : null,
        name: prefill?.name ?? '',
        cnicNumber: prefill?.cnicNumber ?? '',
        phoneNumber: prefill?.phoneNumber ?? '',
        type: SecurityRestrictionType.BANNED,
        scope: SecurityRestrictionScope.ALL_PREMISES,
        dates: [dayjs(), null],
        incidentIds: prefill?.incidentId ? [prefill.incidentId] : [],
      });
    }
  }, [open, restriction, prefill, form]);

  // The incidents already linked keep their labels while searching for others.
  const linked = new Map<string, string>();
  (restriction?.incidents ?? []).forEach(incident => {
    if (incident?._id) linked.set(incident._id, `${incident.incidentNo}: ${incident.title}`);
  });
  if (prefill?.incidentId) linked.set(prefill.incidentId, prefill.incidentLabel ?? prefill.incidentId);
  (incidentsData?.pagedSecurityIncidents?.data ?? []).forEach(incident => {
    if (incident?._id) linked.set(incident._id, `${incident.incidentNo}: ${incident.title}`);
  });
  const selectedIds = (Form.useWatch('incidentIds', form) ?? []) as string[];
  const incidentOptions = [...linked.entries()].map(([value, label]) => ({ value, label }));
  // Linked incidents the user can't see still show, by id.
  selectedIds
    .filter(id => !linked.has(id))
    .forEach(id => incidentOptions.push({ value: id, label: 'An incident you can not see' }));

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    const variables = {
      personId: values.onRecord ? values.person?._id ?? null : null,
      name: values.onRecord ? null : values.name || null,
      cnicNumber: values.onRecord ? null : values.cnicNumber || null,
      phoneNumber: values.onRecord ? null : values.phoneNumber || null,
      type: values.type,
      scope: values.scope,
      reason: values.reason,
      effectiveFrom: toDate(values.dates?.[0]),
      effectiveTo: toDate(values.dates?.[1]),
      incidentIds: values.incidentIds ?? restriction?.incidentIds ?? [],
    };
    try {
      if (isNew) {
        const result = await createRestriction({ variables });
        message.success('Added to the ban / watch list', 2);
        onClose();
        const createdId = result.data?.createSecurityRestriction?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateRestriction({
          variables: {
            ...variables,
            _id: restriction._id as string,
            version: restriction.version as number,
          },
        });
        message.success('Entry saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={isNew ? 'Add to Ban / Watch List' : 'Edit Entry'}
      open={open}
      width={720}
      okText={isNew ? 'Add' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item name="onRecord" label="Person" {...formItemLayout}>
          <Radio.Group
            options={[
              { value: true, label: 'On record' },
              { value: false, label: 'Someone else' },
            ]}
          />
        </Form.Item>
        {onRecord ? (
          <PersonPickerField
            fieldName="person"
            fieldLabel=" "
            required
            requiredMessage="Please pick the person."
            source={securityRestrictionPeopleSource}
            drawerTitle="Select the person"
            fieldLayout={{ ...formItemLayout, colon: false }}
          />
        ) : (
          <>
            <Form.Item
              name="name"
              label="Name"
              rules={[{ required: true, message: 'Please enter their name.' }]}
              {...formItemLayout}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="cnicNumber"
              label="CNIC"
              extra="A CNIC or phone number is needed to recognise them at a booth."
              {...formItemLayout}
            >
              <Input placeholder="#####-#######-#" />
            </Form.Item>
            <Form.Item name="phoneNumber" label="Phone" {...formItemLayout}>
              <Input />
            </Form.Item>
          </>
        )}
        <Form.Item name="type" label="Type" {...formItemLayout}>
          <Radio.Group
            options={SECURITY_RESTRICTION_TYPES.map(value => ({
              value,
              label: SecurityRestrictionTypeNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="scope" label="Applies To" {...formItemLayout}>
          <Select
            options={SECURITY_RESTRICTION_SCOPES.map(value => ({
              value,
              label: SecurityRestrictionScopeNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item
          name="reason"
          label="Reason"
          rules={[{ required: true, message: 'Please give the reason.' }]}
          extra="Booths see this when the person turns up."
          {...formItemLayout}
        >
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item
          name="dates"
          label="Effective"
          rules={[
            {
              validator: (_rule, value?: [Dayjs | null, Dayjs | null]) =>
                value?.[0] ? Promise.resolve() : Promise.reject(new Error('Please enter the start date.')),
            },
          ]}
          extra="Leave the end date empty to keep it until it is lifted."
          {...formItemLayout}
        >
          <DatePicker.RangePicker
            format="DD MMM YYYY"
            allowEmpty={[false, true]}
            style={{ width: '100%' }}
          />
        </Form.Item>
        {canViewIncidents ? (
          <Form.Item name="incidentIds" label="Incidents" {...formItemLayout}>
            <Select
              mode="multiple"
              showSearch
              filterOption={false}
              onSearch={setIncidentText}
              placeholder="Search by incident number or title"
              options={incidentOptions}
            />
          </Form.Item>
        ) : null}
      </Form>
    </Modal>
  );
};

export default RestrictionModal;
