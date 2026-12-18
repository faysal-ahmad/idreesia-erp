import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Button,
  Collapse,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Spin,
  Table,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  SECURITY_INCIDENT_SEVERITIES,
  SecurityFileOwnerType,
  SecurityIncidentSeverity,
  SecurityIncidentSeverityNames,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityDrillByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import SecurityFilesPanel from '../incidents/files-panel';
import {
  IncidentSeverityTag,
  IncidentStatusTag,
  formatIncidentDateTime,
} from '../incidents/incident-display';
import { DrillOutcomeTag, drillTypeName, multiline, useSecurityQmsAccess } from '../risks/qms-display';
import { RAISE_SECURITY_INCIDENT_FROM_DRILL, SECURITY_DRILL_BY_ID, SECURITY_DRILL_REFETCH_QUERIES } from './gql';
import DrillModal from './drill-modal';
import DrillViewHelp from './drill-view-help';

type Props = RouteComponentProps<{ drillId: string }>;
type Drill = NonNullable<SecurityDrillByIdQuery['securityDrillById']>;
type IncidentRow = NonNullable<NonNullable<Drill['incidents']>[number]>;

interface RaiseValues {
  title: string;
  severity: string;
  description?: string;
}

/** One drill: how it went, and the incidents raised from what it showed up. */
const DrillView = ({ match, history }: Props) => {
  const { drillId } = match.params;
  const { canManageInspections: canManage } = useSecurityQmsAccess();
  const [editing, setEditing] = useState(false);
  const [raising, setRaising] = useState(false);
  const [raiseForm] = Form.useForm<RaiseValues>();

  const { data, loading } = useQuery(SECURITY_DRILL_BY_ID, { variables: { _id: drillId } });
  const [raiseIncident, { loading: raisingNow }] = useMutation(RAISE_SECURITY_INCIDENT_FROM_DRILL, {
    refetchQueries: [...SECURITY_DRILL_REFETCH_QUERIES, 'pagedSecurityIncidents'],
  });

  const drill = data?.securityDrillById;
  useDynamicBreadcrumbs(['Security', 'Incidents & Quality', 'Drills', drill?.drillNo ?? 'Drill']);
  usePageHelp(<DrillViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!drill?._id) {
    return <Empty description="Drill not found" style={{ padding: '80px 0' }} />;
  }

  // Null when the user can not see incidents.
  const incidents = drill.incidents
    ? drill.incidents.filter((row): row is IncidentRow => !!row?._id)
    : null;
  const raisedCount = (drill.incidentIds ?? []).length;

  const handleRaise = async () => {
    let values: RaiseValues;
    try {
      values = await raiseForm.validateFields();
    } catch {
      return;
    }
    try {
      const result = await raiseIncident({
        variables: {
          drillId,
          title: values.title,
          severity: values.severity,
          description: values.description || null,
        },
      });
      message.success(`${result.data?.raiseSecurityIncidentFromDrill?.incidentNo ?? 'Incident'} raised`, 2);
      setRaising(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const sections: CollapseProps['items'] = [
    {
      key: 'drill',
      label: 'Drill',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'no', label: 'Drill', children: drill.drillNo },
            { key: 'type', label: 'Kind', children: drillTypeName(drill.drillType) },
            { key: 'title', label: 'Title', children: drill.title },
            { key: 'held', label: 'Held', children: formatIncidentDateTime(drill.conductedAt) },
            { key: 'event', label: 'Event', children: drill.event?.name || '-' },
            { key: 'area', label: 'Area', children: drill.area?.name || '-' },
            {
              key: 'coordinator',
              label: 'Coordinator',
              children: drill.coordinator?.sharedData?.name || '-',
            },
            { key: 'participants', label: 'Participants', children: drill.participants ?? '-' },
            {
              key: 'duration',
              label: 'Duration',
              children: drill.durationMinutes != null ? `${drill.durationMinutes} min` : '-',
            },
            { key: 'outcome', label: 'Outcome', children: <DrillOutcomeTag value={drill.outcome} /> },
            { key: 'observations', label: 'Observations', children: multiline(drill.observations) },
          ]}
        />
      ),
    },
    {
      key: 'incidents',
      label: `Incidents Raised (${raisedCount})`,
      children: incidents ? (
        <Table
          rowKey="_id"
          size="small"
          bordered
          pagination={false}
          dataSource={incidents}
          locale={{ emptyText: 'No incident raised from this drill.' }}
          columns={[
            {
              title: 'Incident',
              key: 'no',
              width: 160,
              render: (_t: unknown, row: IncidentRow) => (
                <Link to={paths.incidentPath(row._id as string)}>{row.incidentNo}</Link>
              ),
            },
            { title: 'Title', key: 'title', render: (_t: unknown, row: IncidentRow) => row.title },
            {
              title: 'Severity',
              key: 'severity',
              width: 110,
              render: (_t: unknown, row: IncidentRow) => <IncidentSeverityTag value={row.severity} />,
            },
            {
              title: 'Status',
              key: 'status',
              width: 140,
              render: (_t: unknown, row: IncidentRow) => <IncidentStatusTag value={row.status} />,
            },
          ]}
        />
      ) : (
        <p>{raisedCount ? `${raisedCount} raised.` : 'None raised.'}</p>
      ),
    },
    {
      key: 'files',
      label: `Evidence (${drill.fileCount ?? 0})`,
      children: (
        <SecurityFilesPanel
          ownerType={SecurityFileOwnerType.DRILL}
          ownerId={drillId}
          canAdd={canManage}
          canDelete={canManage}
          refetchQueries={['securityDrillById']}
        />
      ),
    },
  ];

  return (
    <div className="visitor-form" style={{ maxWidth: 960 }}>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['drill', 'incidents', 'files']}
        items={sections}
      />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.drillsPath)}>Back</Button>
        {canManage ? (
          <>
            <Button onClick={() => setEditing(true)}>Edit</Button>
            <Button
              type="primary"
              danger
              onClick={() => {
                raiseForm.resetFields();
                raiseForm.setFieldsValue({ severity: SecurityIncidentSeverity.MEDIUM });
                setRaising(true);
              }}
            >
              Raise Incident
            </Button>
          </>
        ) : null}
      </Space>
      <AuditInfo record={drill} />

      <DrillModal open={editing} drill={drill} onClose={() => setEditing(false)} />

      <Modal
        title="Raise Incident"
        open={raising}
        okText="Raise"
        confirmLoading={raisingNow}
        onOk={handleRaise}
        onCancel={() => setRaising(false)}
        forceRender
      >
        <p>
          A problem the drill showed up is reported as a procedure breach incident, and its
          actions are tracked on the incident.
        </p>
        <Form form={raiseForm} layout="vertical">
          <Form.Item
            name="title"
            label="Problem"
            rules={[{ required: true, message: 'Please name the problem.' }]}
          >
            <Input placeholder="e.g. East exit was blocked" />
          </Form.Item>
          <Form.Item
            name="severity"
            label="Severity"
            rules={[{ required: true, message: 'Please choose the severity.' }]}
          >
            <Select
              options={SECURITY_INCIDENT_SEVERITIES.map(value => ({
                value,
                label: SecurityIncidentSeverityNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item name="description" label="Details">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DrillView;
