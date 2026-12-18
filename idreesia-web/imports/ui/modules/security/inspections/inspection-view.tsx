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
  Popconfirm,
  Radio,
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
  SECURITY_INSPECTION_RESULTS,
  SecurityFileOwnerType,
  SecurityIncidentSeverity,
  SecurityIncidentSeverityNames,
  SecurityInspectionResult,
  SecurityInspectionResultNames,
  SecurityInspectionStatus,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityInspectionByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks/use-user-name-map';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import SecurityFilesPanel from '../incidents/files-panel';
import {
  formatIncidentDate,
  formatIncidentDateTime,
  useSecurityIncidentAccess,
} from '../incidents/incident-display';
import {
  InspectionResultTag,
  InspectionStatusTag,
  multiline,
  useSecurityQmsAccess,
} from '../risks/qms-display';
import {
  CANCEL_SECURITY_INSPECTION,
  COMPLETE_SECURITY_INSPECTION,
  RAISE_SECURITY_INCIDENT_FROM_INSPECTION_FINDING,
  RECORD_SECURITY_INSPECTION_FINDING,
  SECURITY_INSPECTION_BY_ID,
  SECURITY_INSPECTION_REFETCH_QUERIES,
  START_SECURITY_INSPECTION,
} from './gql';
import InspectionModal from './inspection-modal';
import InspectionViewHelp from './inspection-view-help';

type Props = RouteComponentProps<{ inspectionId: string }>;
type Inspection = NonNullable<SecurityInspectionByIdQuery['securityInspectionById']>;
type FindingRow = NonNullable<NonNullable<Inspection['findings']>[number]>;

interface FindingValues {
  result?: string | null;
  notes?: string;
}

interface RaiseValues {
  severity: string;
  description?: string;
}

/** One inspection: what was checked, what failed, and the incidents raised. */
const InspectionView = ({ match, history }: Props) => {
  const { inspectionId } = match.params;
  const { canManageInspections: canManage } = useSecurityQmsAccess();
  const { canView: canViewIncidents } = useSecurityIncidentAccess();
  const [editing, setEditing] = useState(false);
  const [recording, setRecording] = useState<FindingRow | null>(null);
  const [raising, setRaising] = useState<FindingRow | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [findingForm] = Form.useForm<FindingValues>();
  const [raiseForm] = Form.useForm<RaiseValues>();
  const [cancelForm] = Form.useForm<{ reason: string }>();

  const { data, loading } = useQuery(SECURITY_INSPECTION_BY_ID, { variables: { _id: inspectionId } });
  const options = { refetchQueries: SECURITY_INSPECTION_REFETCH_QUERIES };
  const [startInspection] = useMutation(START_SECURITY_INSPECTION, options);
  const [completeInspection] = useMutation(COMPLETE_SECURITY_INSPECTION, options);
  const [cancelInspection, { loading: cancellingNow }] = useMutation(CANCEL_SECURITY_INSPECTION, options);
  const [recordFinding, { loading: recordingNow }] = useMutation(RECORD_SECURITY_INSPECTION_FINDING, options);
  const [raiseIncident, { loading: raisingNow }] = useMutation(
    RAISE_SECURITY_INCIDENT_FROM_INSPECTION_FINDING,
    { refetchQueries: [...SECURITY_INSPECTION_REFETCH_QUERIES, 'pagedSecurityIncidents'] }
  );

  const inspection = data?.securityInspectionById;
  const userNames = useUserNameMap([
    inspection?.startedBy,
    inspection?.completedBy,
    inspection?.cancelledBy,
  ]);
  useDynamicBreadcrumbs([
    'Security',
    'Incidents & Quality',
    'Inspections',
    inspection?.inspectionNo ?? 'Inspection',
  ]);
  usePageHelp(<InspectionViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!inspection?._id) {
    return <Empty description="Inspection not found" style={{ padding: '80px 0' }} />;
  }

  const status = inspection.status ?? '';
  const isPlanned = status === SecurityInspectionStatus.PLANNED;
  const isInProgress = status === SecurityInspectionStatus.IN_PROGRESS;
  const isCompleted = status === SecurityInspectionStatus.COMPLETED;
  const isCancelled = status === SecurityInspectionStatus.CANCELLED;
  const userName = (id?: string | null) => (id ? userNames[id] ?? '' : '');
  const findings = (inspection.findings ?? []).filter((row): row is FindingRow => !!row?._id);
  const recorded = findings.filter(row => row.result).length;

  const run = async (promise: Promise<unknown>, success: string) => {
    try {
      await promise;
      message.success(success, 2);
      return true;
    } catch (error) {
      message.error((error as Error).message, 5);
      return false;
    }
  };

  const openRecord = (row: FindingRow) => {
    findingForm.resetFields();
    findingForm.setFieldsValue({ result: row.result ?? undefined, notes: row.notes ?? '' });
    setRecording(row);
  };

  const handleRecord = async () => {
    if (!recording) return;
    const values = await findingForm.validateFields();
    const done = await run(
      recordFinding({
        variables: {
          inspectionId,
          findingId: recording._id as string,
          result: values.result || null,
          notes: values.notes || null,
        },
      }),
      'Finding recorded'
    );
    if (done) setRecording(null);
  };

  const openRaise = (row: FindingRow) => {
    raiseForm.resetFields();
    raiseForm.setFieldsValue({ severity: SecurityIncidentSeverity.MEDIUM, description: row.notes ?? '' });
    setRaising(row);
  };

  const handleRaise = async () => {
    if (!raising) return;
    let values: RaiseValues;
    try {
      values = await raiseForm.validateFields();
    } catch {
      return;
    }
    try {
      const result = await raiseIncident({
        variables: {
          inspectionId,
          findingId: raising._id as string,
          severity: values.severity,
          description: values.description || null,
        },
      });
      message.success(
        `${result.data?.raiseSecurityIncidentFromInspectionFinding?.incidentNo ?? 'Incident'} raised`,
        2
      );
      setRaising(null);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleCancel = async () => {
    let values: { reason: string };
    try {
      values = await cancelForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      cancelInspection({ variables: { _id: inspectionId, reason: values.reason } }),
      'Inspection cancelled'
    );
    if (done) setCancelling(false);
  };

  const incidentCell = (row: FindingRow) => {
    if (!row.incidentId) return null;
    const label = row.incident?.incidentNo ?? 'Incident raised';
    return canViewIncidents && row.incident?._id ? (
      <Link to={paths.incidentPath(row.incident._id)}>{label}</Link>
    ) : (
      label
    );
  };

  const sections: CollapseProps['items'] = [
    {
      key: 'inspection',
      label: 'Inspection',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'no', label: 'Inspection', children: inspection.inspectionNo },
            { key: 'title', label: 'Title', children: inspection.title },
            { key: 'date', label: 'Date', children: formatIncidentDate(inspection.inspectionDate) },
            { key: 'checklist', label: 'Checklist', children: inspection.checklistName },
            {
              key: 'inspector',
              label: 'Inspector',
              children: inspection.inspector?.sharedData?.name || '-',
            },
            { key: 'booth', label: 'Booth', children: inspection.booth?.name || '-' },
            { key: 'area', label: 'Area', children: inspection.area?.name || '-' },
            { key: 'event', label: 'Event', children: inspection.event?.name || '-' },
            { key: 'status', label: 'Status', children: <InspectionStatusTag value={status} /> },
            ...(inspection.startedAt
              ? [
                  {
                    key: 'started',
                    label: 'Started',
                    children: [formatIncidentDateTime(inspection.startedAt), userName(inspection.startedBy)]
                      .filter(Boolean)
                      .join(' · '),
                  },
                ]
              : []),
            ...(isCompleted
              ? [
                  {
                    key: 'completed',
                    label: 'Completed',
                    children: [
                      formatIncidentDateTime(inspection.completedAt),
                      userName(inspection.completedBy),
                    ]
                      .filter(Boolean)
                      .join(' · '),
                  },
                ]
              : []),
            ...(isCancelled
              ? [
                  {
                    key: 'cancelled',
                    label: 'Cancelled',
                    children: [
                      formatIncidentDateTime(inspection.cancelledAt),
                      userName(inspection.cancelledBy),
                    ]
                      .filter(Boolean)
                      .join(' · '),
                  },
                  { key: 'reason', label: 'Reason', children: multiline(inspection.cancellationReason) },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'findings',
      label: `Findings (${recorded} of ${findings.length} recorded)`,
      children: (
        <Table
          rowKey="_id"
          size="small"
          bordered
          pagination={false}
          dataSource={findings}
          columns={[
            {
              title: 'Item',
              key: 'title',
              render: (_t: unknown, row: FindingRow) => (
                <>
                  <div>{row.title}</div>
                  {row.guidance ? <div className="ant-form-item-extra">{row.guidance}</div> : null}
                </>
              ),
            },
            {
              title: 'Result',
              key: 'result',
              width: 130,
              render: (_t: unknown, row: FindingRow) =>
                row.result ? <InspectionResultTag value={row.result} /> : '-',
            },
            {
              title: 'Notes',
              key: 'notes',
              width: 260,
              render: (_t: unknown, row: FindingRow) => multiline(row.notes),
            },
            {
              title: 'Incident',
              key: 'incident',
              width: 150,
              render: (_t: unknown, row: FindingRow) => incidentCell(row) ?? '-',
            },
            ...(canManage && (isInProgress || isCompleted)
              ? [
                  {
                    key: 'actions',
                    width: 150,
                    render: (_t: unknown, row: FindingRow) => (
                      <Space size={4}>
                        {isInProgress ? (
                          <Button type="link" size="small" onClick={() => openRecord(row)}>
                            Record
                          </Button>
                        ) : null}
                        {row.result === SecurityInspectionResult.FAIL && !row.incidentId ? (
                          <Button type="link" size="small" danger onClick={() => openRaise(row)}>
                            Raise Incident
                          </Button>
                        ) : null}
                      </Space>
                    ),
                  },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'files',
      label: `Evidence (${inspection.fileCount ?? 0})`,
      children: (
        <SecurityFilesPanel
          ownerType={SecurityFileOwnerType.INSPECTION}
          ownerId={inspectionId}
          canAdd={canManage && !isCancelled}
          canDelete={canManage && !isCancelled}
          refetchQueries={['securityInspectionById']}
        />
      ),
    },
  ];

  return (
    <div className="visitor-form" style={{ maxWidth: 1040 }}>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['inspection', 'findings', 'files']}
        items={sections}
      />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.inspectionsPath)}>Back</Button>
        {canManage && (isPlanned || isInProgress) ? (
          <>
            <Button onClick={() => setEditing(true)}>Edit</Button>
            <Button
              onClick={() => {
                cancelForm.resetFields();
                setCancelling(true);
              }}
            >
              Cancel Inspection
            </Button>
          </>
        ) : null}
        {canManage && isPlanned ? (
          <Button
            type="primary"
            onClick={() => run(startInspection({ variables: { _id: inspectionId } }), 'Inspection started')}
          >
            Start
          </Button>
        ) : null}
        {canManage && isInProgress ? (
          <Popconfirm
            title="Complete the inspection? Findings can't be changed after this."
            okText="Yes"
            cancelText="No"
            onConfirm={() =>
              run(completeInspection({ variables: { _id: inspectionId } }), 'Inspection completed')
            }
          >
            <Button type="primary">Complete</Button>
          </Popconfirm>
        ) : null}
      </Space>
      <AuditInfo record={inspection} />

      <InspectionModal open={editing} inspection={inspection} onClose={() => setEditing(false)} />

      <Modal
        title={recording?.title ?? 'Record Finding'}
        open={!!recording}
        okText="Save"
        confirmLoading={recordingNow}
        onOk={handleRecord}
        onCancel={() => setRecording(null)}
        forceRender
      >
        {recording?.guidance ? <p>{recording.guidance}</p> : null}
        <Form form={findingForm} layout="vertical">
          <Form.Item name="result" label="Result">
            <Radio.Group
              options={SECURITY_INSPECTION_RESULTS.map(value => ({
                value,
                label: SecurityInspectionResultNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} placeholder="What was seen" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Raise Incident"
        open={!!raising}
        okText="Raise"
        confirmLoading={raisingNow}
        onOk={handleRaise}
        onCancel={() => setRaising(null)}
        forceRender
      >
        <p>
          A procedure breach incident is reported for &ldquo;{raising?.title}&rdquo; at this
          inspection&apos;s booth or area. Its actions are tracked on the incident.
        </p>
        <Form form={raiseForm} layout="vertical">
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
          <Form.Item name="description" label="What Was Found">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Cancel Inspection"
        open={cancelling}
        okText="Cancel Inspection"
        cancelText="Back"
        confirmLoading={cancellingNow}
        onOk={handleCancel}
        onCancel={() => setCancelling(false)}
        forceRender
      >
        <Form form={cancelForm} layout="vertical">
          <Form.Item
            name="reason"
            label="Why is it cancelled?"
            rules={[{ required: true, message: 'Please give the reason.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InspectionView;
