import React, { useEffect, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { PlusCircleOutlined } from '@ant-design/icons';
import { Button, DatePicker, Divider, Form, Input, Modal, Select, Space, Switch, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  SECURITY_INCIDENT_SEVERITIES,
  SecurityIncidentSeverityNames,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityIncidentByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import ALL_SECURITY_BOOTHS from '/imports/ui/modules/security/setup/security-booths/gql/all-security-booths';

import {
  CREATE_SECURITY_INCIDENT,
  SECURITY_INCIDENT_REFETCH_QUERIES,
  UPDATE_SECURITY_INCIDENT,
} from './gql';
import {
  fromDateValue,
  incidentRoleName,
  toDateTimeVariable,
  useSecurityIncidentAccess,
} from './incident-display';
import IncidentPersonModal, { type IncidentPersonValues } from './person-modal';
import { SECURITY_INCIDENT_RISK_OPTIONS } from '../risks/gql';
import { ALL_SECURITY_AREAS, ALL_SECURITY_INCIDENT_CATEGORIES } from './setup-gql';

type Incident = NonNullable<SecurityIncidentByIdQuery['securityIncidentById']>;

interface FormValues {
  title: string;
  occurredAt: Dayjs;
  categoryId: string;
  severity: string;
  eventId?: string | null;
  boothId?: string | null;
  areaId?: string | null;
  locationText?: string;
  riskId?: string | null;
  description: string;
  immediateActionTaken?: string;
  isRestricted?: boolean;
}

interface Props {
  open: boolean;
  // Empty to report a new incident.
  incident?: Incident | null;
  onClose(): void;
  onCreated?(incidentId: string): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Reports an incident, or edits its details. */
const IncidentModal = ({ open, incident, onClose, onCreated }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const { canViewRestricted } = useSecurityIncidentAccess();
  const isNew = !incident?._id;
  const { data: categoriesData } = useQuery(ALL_SECURITY_INCIDENT_CATEGORIES, { skip: !open });
  const { data: areasData } = useQuery(ALL_SECURITY_AREAS, { skip: !open });
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS, { skip: !open });
  const { data: boothsData } = useQuery(ALL_SECURITY_BOOTHS, { skip: !open });
  const watchedEventId = Form.useWatch('eventId', form);
  const { data: risksData } = useQuery(SECURITY_INCIDENT_RISK_OPTIONS, {
    variables: { eventId: watchedEventId || null },
    skip: !open,
  });
  const options = { refetchQueries: SECURITY_INCIDENT_REFETCH_QUERIES };
  const [createIncident, { loading: creating }] = useMutation(CREATE_SECURITY_INCIDENT, options);
  const [updateIncident, { loading: updating }] = useMutation(UPDATE_SECURITY_INCIDENT, options);
  // The people named while reporting; after that they are managed on the incident.
  const [people, setPeople] = useState<IncidentPersonValues[]>([]);
  // undefined: closed; null: a new person; otherwise the index being edited.
  const [personIndex, setPersonIndex] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    setPeople([]);
    if (incident?._id) {
      form.setFieldsValue({
        title: incident.title ?? '',
        occurredAt: fromDateValue(incident.occurredAt),
        categoryId: incident.categoryId ?? undefined,
        severity: incident.severity ?? undefined,
        eventId: incident.eventId ?? undefined,
        boothId: incident.boothId ?? undefined,
        areaId: incident.areaId ?? undefined,
        locationText: incident.locationText ?? '',
        riskId: incident.riskId ?? undefined,
        description: incident.description ?? '',
        immediateActionTaken: incident.immediateActionTaken ?? '',
        isRestricted: !!incident.isRestricted,
      });
    } else {
      form.setFieldsValue({ occurredAt: dayjs(), isRestricted: false });
    }
  }, [open, incident, form]);

  const categories = (categoriesData?.allSecurityIncidentCategories ?? []).filter(
    category => category?._id && (category.isActive || category._id === incident?.categoryId)
  );
  const areas = (areasData?.allSecurityAreas ?? []).filter(
    area => area?._id && (area.isActive || area._id === incident?.areaId)
  );
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));
  const booths = (boothsData?.allSecurityBooths ?? []).filter(booth => booth?._id);
  // Active risks of the event and all-year ones; the incident keeps its own even once closed.
  const risks = [
    ...(risksData?.securityIncidentRiskOptions ?? []),
    ...(incident?.risk?._id &&
    !(risksData?.securityIncidentRiskOptions ?? []).some(risk => risk?._id === incident.risk?._id)
      ? [incident.risk]
      : []),
  ].filter(risk => risk?._id);

  const handleCategoryChange = (categoryId: string) => {
    const category = categories.find(item => item?._id === categoryId);
    if (category?.defaultSeverity && isNew) {
      form.setFieldsValue({ severity: category.defaultSeverity });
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
      occurredAt: toDateTimeVariable(values.occurredAt) as string,
      categoryId: values.categoryId,
      severity: values.severity,
      eventId: values.eventId || null,
      boothId: values.boothId || null,
      areaId: values.areaId || null,
      locationText: values.locationText || null,
      riskId: values.riskId || null,
      description: values.description,
      immediateActionTaken: values.immediateActionTaken || null,
      isRestricted: !!values.isRestricted,
    };
    try {
      if (isNew) {
        const result = await createIncident({
          variables: {
            ...common,
            people: people.map(({ personName: _personName, ...person }) => person),
          },
        });
        message.success('Incident reported', 2);
        onClose();
        const createdId = result.data?.createSecurityIncident?._id;
        if (createdId) onCreated?.(createdId);
      } else {
        await updateIncident({
          variables: { ...common, _id: incident._id as string, version: incident.version as number },
        });
        message.success('Incident saved', 2);
        onClose();
      }
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const savePerson = (person: IncidentPersonValues) => {
    setPeople(current =>
      personIndex == null
        ? [...current, person]
        : current.map((item, index) => (index === personIndex ? person : item))
    );
    setPersonIndex(undefined);
  };

  return (
    <Modal
      title={isNew ? 'Report Incident' : `Edit ${incident?.incidentNo ?? 'Incident'}`}
      open={open}
      width={760}
      okText={isNew ? 'Report' : 'Save'}
      confirmLoading={creating || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form form={form} layout="horizontal" style={{ width: '100%' }}>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: 'Please give the incident a title.' }]}
          {...formItemLayout}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name="occurredAt"
          label="Happened At"
          rules={[{ required: true, message: 'Please enter when it happened.' }]}
          {...formItemLayout}
        >
          <DatePicker
            showTime={{ format: 'hh:mm A', use12Hours: true }}
            format="DD MMM YYYY, hh:mm A"
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item
          name="categoryId"
          label="Category"
          rules={[{ required: true, message: 'Please choose the category.' }]}
          {...formItemLayout}
        >
          <Select
            showSearch
            optionFilterProp="label"
            onChange={handleCategoryChange}
            options={categories.map(category => ({
              value: category?._id as string,
              label: category?.name,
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
            options={SECURITY_INCIDENT_SEVERITIES.map(value => ({
              value,
              label: SecurityIncidentSeverityNames[value],
            }))}
          />
        </Form.Item>
        <Form.Item name="eventId" label="Event" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="If it happened at an event"
            options={events.map(event => ({ value: event?._id as string, label: event?.name }))}
          />
        </Form.Item>
        <Form.Item name="boothId" label="Booth" {...formItemLayout}>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="If it happened at a booth"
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
        <Form.Item name="locationText" label="Exact Location" {...formItemLayout}>
          <Input placeholder="e.g. Near the shoe stand, east side" />
        </Form.Item>
        <Form.Item
          name="riskId"
          label="Risk"
          extra="The risk on the register this is an occurrence of, if any."
          {...formItemLayout}
        >
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={risks.map(risk => ({
              value: risk?._id as string,
              label: `${risk?.riskNo} · ${risk?.title}`,
            }))}
          />
        </Form.Item>
        <Form.Item
          name="description"
          label="What Happened"
          rules={[{ required: true, message: 'Please describe what happened.' }]}
          {...formItemLayout}
        >
          <Input.TextArea rows={4} />
        </Form.Item>
        <Form.Item name="immediateActionTaken" label="Action Taken" {...formItemLayout}>
          <Input.TextArea rows={2} placeholder="What was done on the spot" />
        </Form.Item>
        {canViewRestricted ? (
          <Form.Item
            name="isRestricted"
            label="Restricted"
            valuePropName="checked"
            extra="Only users who can see restricted incidents will see it. Use it for incidents involving minors or misconduct."
            {...formItemLayout}
          >
            <Switch />
          </Form.Item>
        ) : null}
      </Form>

      {isNew ? (
        <>
          <Divider titlePlacement="left" plain>
            People Involved
          </Divider>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Button icon={<PlusCircleOutlined />} onClick={() => setPersonIndex(null)}>
              Add Person
            </Button>
            <Table
              rowKey={(_row, index) => String(index)}
              size="small"
              bordered
              pagination={false}
              dataSource={people}
              locale={{ emptyText: 'No one named yet.' }}
              columns={[
                {
                  title: 'Role',
                  key: 'role',
                  width: 110,
                  render: (_t: unknown, row: IncidentPersonValues) => incidentRoleName(row.role),
                },
                {
                  title: 'Name',
                  key: 'name',
                  render: (_t: unknown, row: IncidentPersonValues) => row.personName || row.name,
                },
                {
                  title: 'Notes',
                  key: 'notes',
                  render: (_t: unknown, row: IncidentPersonValues) => row.notes || '-',
                },
                {
                  key: 'buttons',
                  width: 130,
                  render: (_t: unknown, _row: IncidentPersonValues, index: number) => (
                    <Space size={4}>
                      <Button type="link" size="small" onClick={() => setPersonIndex(index)}>
                        Edit
                      </Button>
                      <Button
                        type="link"
                        size="small"
                        danger
                        onClick={() =>
                          setPeople(current => current.filter((_item, i) => i !== index))
                        }
                      >
                        Remove
                      </Button>
                    </Space>
                  ),
                },
              ]}
            />
          </Space>
        </>
      ) : null}

      <IncidentPersonModal
        open={personIndex !== undefined}
        value={personIndex == null ? null : people[personIndex]}
        onSave={savePerson}
        onClose={() => setPersonIndex(undefined)}
      />
    </Modal>
  );
};

export default IncidentModal;
