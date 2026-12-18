import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { LockOutlined, PlusCircleOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Collapse,
  DatePicker,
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
  Steps,
  Table,
  Tag,
  Timeline,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  OPEN_SECURITY_INCIDENT_STATUSES,
  SECURITY_INCIDENT_ACTION_TYPES,
  SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES,
  SecurityFileOwnerType,
  SecurityIncidentActionType,
  SecurityIncidentActionTypeNames,
  SecurityIncidentRootCauseCategoryNames,
  SecurityIncidentSource,
  SecurityIncidentStatus,
  type SecurityIncidentStatusValue,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityIncidentByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks/use-user-name-map';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import SecurityFilesPanel from './files-panel';
import {
  ADD_SECURITY_INCIDENT_ACTION,
  ADD_SECURITY_INCIDENT_PERSON,
  ADD_SECURITY_INCIDENT_TIMELINE_ENTRY,
  CANCEL_SECURITY_INCIDENT,
  CLOSE_SECURITY_INCIDENT,
  CLOSE_SECURITY_INCIDENT_WITHOUT_ACTION,
  COMPLETE_SECURITY_INCIDENT_ACTION,
  MARK_SECURITY_INCIDENT_IMPLEMENTED,
  PLAN_SECURITY_INCIDENT_ACTIONS,
  REMOVE_SECURITY_INCIDENT_ACTION,
  REMOVE_SECURITY_INCIDENT_PERSON,
  REOPEN_SECURITY_INCIDENT,
  SECURITY_INCIDENT_BY_ID,
  SECURITY_INCIDENT_REFETCH_QUERIES,
  START_SECURITY_INCIDENT_INVESTIGATION,
  UPDATE_SECURITY_INCIDENT_ACTION,
  UPDATE_SECURITY_INCIDENT_INVESTIGATION,
  UPDATE_SECURITY_INCIDENT_PERSON,
  VERIFY_SECURITY_INCIDENT,
  securityIncidentPeopleSource,
} from './gql';
import {
  IncidentSeverityTag,
  IncidentStatusTag,
  formatIncidentDate,
  formatIncidentDateTime,
  fromDateValue,
  incidentActionTypeName,
  incidentRoleName,
  incidentRootCauseCategoryName,
  incidentSourceName,
  toDateTimeVariable,
  toDateVariable,
  useSecurityIncidentAccess,
} from './incident-display';
import IncidentModal from './incident-modal';
import IncidentViewHelp from './incident-view-help';
import IncidentPersonModal, { type IncidentPersonValues } from './person-modal';
import RestrictionModal, { type RestrictionPrefill } from '../restrictions/restriction-modal';
import { useSecurityRestrictionAccess } from '../restrictions/restriction-display';
import { useSecurityQmsAccess } from '../risks/qms-display';

type Props = RouteComponentProps<{ incidentId: string }>;
type Incident = NonNullable<SecurityIncidentByIdQuery['securityIncidentById']>;
type PersonRow = NonNullable<NonNullable<Incident['people']>[number]> & { _id: string };
type ActionRow = NonNullable<NonNullable<Incident['actions']>[number]> & { _id: string };
type VerificationRow = NonNullable<NonNullable<Incident['verifications']>[number]>;
type ReopeningRow = NonNullable<NonNullable<Incident['reopenings']>[number]>;

// The steps of the workflow, in order; cancelled is shown apart.
const STEPS: Array<{ status: SecurityIncidentStatusValue; title: string }> = [
  { status: SecurityIncidentStatus.REPORTED, title: 'Reported' },
  { status: SecurityIncidentStatus.INVESTIGATING, title: 'Investigating' },
  { status: SecurityIncidentStatus.ACTION_PLANNED, title: 'Action planned' },
  { status: SecurityIncidentStatus.IMPLEMENTED, title: 'Implemented' },
  { status: SecurityIncidentStatus.VERIFIED, title: 'Verified' },
  { status: SecurityIncidentStatus.CLOSED, title: 'Closed' },
];

const EARLY_STATUSES: string[] = [
  SecurityIncidentStatus.REPORTED,
  SecurityIncidentStatus.INVESTIGATING,
];

// The actions and the investigation can be changed until the actions are implemented.
const EDITABLE_ACTION_STATUSES: string[] = [...EARLY_STATUSES, SecurityIncidentStatus.ACTION_PLANNED];

interface ActionValues {
  type: string;
  description: string;
  owner?: PickedPerson | null;
  dueDate: Dayjs;
}

interface InvestigationValues {
  investigator?: PickedPerson | null;
  findings?: string;
  rootCause?: string;
  rootCauseCategory?: string | null;
  contributingFactors?: string[];
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const multiline = (text?: string | null) =>
  text ? <span style={{ whiteSpace: 'pre-wrap' }}>{text}</span> : '-';


/** One incident: what happened, who was involved, the investigation and the actions taken. */
const IncidentView = ({ match, history }: Props) => {
  const { incidentId } = match.params;
  const { canReport, canManage } = useSecurityIncidentAccess();
  const { canManage: canManageRestrictions } = useSecurityRestrictionAccess();
  const { canViewRisks: canViewQmsRisks, canViewInspections: canViewQmsInspections } =
    useSecurityQmsAccess();
  // A person being put on the ban / watch list from this incident.
  const [banTarget, setBanTarget] = useState<RestrictionPrefill | null>(null);
  const [editing, setEditing] = useState(false);
  // undefined: closed; null: a new entry; otherwise the entry being edited.
  const [personTarget, setPersonTarget] = useState<PersonRow | null | undefined>(undefined);
  const [actionTarget, setActionTarget] = useState<ActionRow | null | undefined>(undefined);
  const [completeTarget, setCompleteTarget] = useState<ActionRow | null>(null);
  const [investigating, setInvestigating] = useState(false);
  const [verifying, setVerifying] = useState(false);
  // A dialog that only asks for a reason: cancel, close without action or reopen.
  const [reasonFor, setReasonFor] = useState<'cancel' | 'no-action' | 'reopen' | null>(null);
  const [timelineForm] = Form.useForm<{ text: string; at?: Dayjs | null }>();
  const [actionForm] = Form.useForm<ActionValues>();
  const [completeForm] = Form.useForm<{ completedOn?: Dayjs | null; remarks?: string }>();
  const [investigationForm] = Form.useForm<InvestigationValues>();
  const [verifyForm] = Form.useForm<{ effective: boolean; verifiedOn?: Dayjs | null; remarks?: string }>();
  const [reasonForm] = Form.useForm<{ reason?: string }>();

  const { data, loading } = useQuery(SECURITY_INCIDENT_BY_ID, { variables: { _id: incidentId } });
  const options = { refetchQueries: SECURITY_INCIDENT_REFETCH_QUERIES };
  const [addTimelineEntry, { loading: addingEntry }] = useMutation(
    ADD_SECURITY_INCIDENT_TIMELINE_ENTRY,
    options
  );
  const [addPerson, { loading: addingPerson }] = useMutation(ADD_SECURITY_INCIDENT_PERSON, options);
  const [updatePerson, { loading: updatingPerson }] = useMutation(
    UPDATE_SECURITY_INCIDENT_PERSON,
    options
  );
  const [removePerson] = useMutation(REMOVE_SECURITY_INCIDENT_PERSON, options);
  const [updateInvestigation, { loading: savingInvestigation }] = useMutation(
    UPDATE_SECURITY_INCIDENT_INVESTIGATION,
    options
  );
  const [addAction, { loading: addingAction }] = useMutation(ADD_SECURITY_INCIDENT_ACTION, options);
  const [updateAction, { loading: updatingAction }] = useMutation(
    UPDATE_SECURITY_INCIDENT_ACTION,
    options
  );
  const [removeAction] = useMutation(REMOVE_SECURITY_INCIDENT_ACTION, options);
  const [completeAction, { loading: completing }] = useMutation(
    COMPLETE_SECURITY_INCIDENT_ACTION,
    options
  );
  const [startInvestigation] = useMutation(START_SECURITY_INCIDENT_INVESTIGATION, options);
  const [planActions] = useMutation(PLAN_SECURITY_INCIDENT_ACTIONS, options);
  const [markImplemented] = useMutation(MARK_SECURITY_INCIDENT_IMPLEMENTED, options);
  const [verifyIncident, { loading: verifyingIncident }] = useMutation(
    VERIFY_SECURITY_INCIDENT,
    options
  );
  const [closeIncident] = useMutation(CLOSE_SECURITY_INCIDENT, options);
  const [closeWithoutAction, { loading: closingWithoutAction }] = useMutation(
    CLOSE_SECURITY_INCIDENT_WITHOUT_ACTION,
    options
  );
  const [cancelIncident, { loading: cancelling }] = useMutation(CANCEL_SECURITY_INCIDENT, options);
  const [reopenIncident, { loading: reopening }] = useMutation(REOPEN_SECURITY_INCIDENT, options);

  const incident = data?.securityIncidentById;
  const userNames = useUserNameMap([
    incident?.reportedBy,
    ...(incident?.timeline ?? []).map(entry => entry?.by),
    ...(incident?.verifications ?? []).map(item => item?.verifiedBy),
    ...(incident?.reopenings ?? []).map(item => item?.by),
  ]);
  useDynamicBreadcrumbs([
    'Security',
    'Incidents & Quality',
    'Incidents',
    incident?.incidentNo ? `${incident.incidentNo}: ${incident.title ?? ''}` : 'Incident',
  ]);
  usePageHelp(<IncidentViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!incident?._id) {
    return <Empty description="Incident not found" style={{ padding: '80px 0' }} />;
  }

  const status = incident.status ?? '';
  const isOpen = (OPEN_SECURITY_INCIDENT_STATUSES as string[]).includes(status);
  const canEditActions = canManage && EDITABLE_ACTION_STATUSES.includes(status);
  const canCompleteActions = canManage && status === SecurityIncidentStatus.ACTION_PLANNED;
  const people = (incident.people ?? []).filter((item): item is PersonRow => !!item?._id);
  const actions = (incident.actions ?? []).filter((item): item is ActionRow => !!item?._id);
  const verifications = (incident.verifications ?? []).filter(
    (item): item is VerificationRow => !!item
  );
  const timeline = [...(incident.timeline ?? [])]
    .filter(entry => entry?._id)
    .sort((a, b) => Number(a?.at ?? 0) - Number(b?.at ?? 0));
  const userName = (id?: string | null) => (id ? userNames[id] ?? '' : '');
  // An incident raised from an inspection or a drill links back to it.
  let sourcePath: string | null = null;
  if (incident.sourceRefId && canViewQmsInspections) {
    if (incident.source === SecurityIncidentSource.INSPECTION) {
      sourcePath = paths.inspectionPath(incident.sourceRefId);
    } else if (incident.source === SecurityIncidentSource.DRILL) {
      sourcePath = paths.drillPath(incident.sourceRefId);
    }
  }
  let riskCell: React.ReactNode = '-';
  if (incident.risk?._id) {
    const label = `${incident.risk.riskNo} · ${incident.risk.title}`;
    riskCell = canViewQmsRisks ? <Link to={paths.riskPath(incident.risk._id)}>{label}</Link> : label;
  }
  const sourceCell = sourcePath ? (
    <Link to={sourcePath}>{incidentSourceName(incident.source)}</Link>
  ) : (
    incidentSourceName(incident.source)
  );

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

  // ---- Timeline ----
  const handleAddEntry = async () => {
    let values: { text: string; at?: Dayjs | null };
    try {
      values = await timelineForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      addTimelineEntry({
        variables: { incidentId, text: values.text, at: toDateTimeVariable(values.at) },
      }),
      'Added to the timeline'
    );
    if (done) timelineForm.resetFields();
  };

  // ---- People ----
  const personValues = (row: PersonRow): IncidentPersonValues => ({
    role: row.role ?? '',
    personId: row.personId,
    personName: row.person?.sharedData?.name,
    name: row.name,
    cnicNumber: row.cnicNumber,
    phoneNumber: row.phoneNumber,
    notes: row.notes,
  });

  const handleSavePerson = async ({ personName: _name, ...values }: IncidentPersonValues) => {
    const variables = {
      incidentId,
      role: values.role,
      personId: values.personId ?? null,
      name: values.name ?? null,
      cnicNumber: values.cnicNumber ?? null,
      phoneNumber: values.phoneNumber ?? null,
      notes: values.notes ?? null,
    };
    const done = personTarget
      ? await run(
          updatePerson({ variables: { ...variables, entryId: personTarget._id } }),
          'Person saved'
        )
      : await run(addPerson({ variables }), 'Person added');
    if (done) setPersonTarget(undefined);
  };

  // ---- Investigation ----
  const openInvestigation = () => {
    investigationForm.resetFields();
    investigationForm.setFieldsValue({
      investigator: incident.investigatorPersonId
        ? {
            _id: incident.investigatorPersonId,
            name: incident.investigator?.sharedData?.name ?? '',
          }
        : null,
      findings: incident.findings ?? '',
      rootCause: incident.rootCause ?? '',
      rootCauseCategory: incident.rootCauseCategory ?? undefined,
      contributingFactors: (incident.contributingFactors ?? []).filter(Boolean) as string[],
    });
    setInvestigating(true);
  };

  const handleSaveInvestigation = async () => {
    const values = await investigationForm.validateFields();
    const done = await run(
      updateInvestigation({
        variables: {
          _id: incidentId,
          version: incident.version as number,
          investigatorPersonId: values.investigator?._id ?? null,
          findings: values.findings || null,
          rootCause: values.rootCause || null,
          rootCauseCategory: values.rootCauseCategory || null,
          contributingFactors: values.contributingFactors ?? [],
        },
      }),
      'Investigation saved'
    );
    if (done) setInvestigating(false);
  };

  // ---- Actions ----
  const openAction = (action: ActionRow | null) => {
    actionForm.resetFields();
    if (action) {
      actionForm.setFieldsValue({
        type: action.type ?? SecurityIncidentActionType.CORRECTIVE,
        description: action.description ?? '',
        owner: action.ownerPersonId
          ? { _id: action.ownerPersonId, name: action.owner?.sharedData?.name ?? '' }
          : null,
        dueDate: fromDateValue(action.dueDate),
      });
    } else {
      actionForm.setFieldsValue({ type: SecurityIncidentActionType.CORRECTIVE, owner: null });
    }
    setActionTarget(action);
  };

  const handleSaveAction = async () => {
    let values: ActionValues;
    try {
      values = await actionForm.validateFields();
    } catch {
      return;
    }
    const variables = {
      incidentId,
      type: values.type,
      description: values.description,
      ownerPersonId: values.owner?._id ?? null,
      dueDate: toDateVariable(values.dueDate) as string,
    };
    const done = actionTarget
      ? await run(
          updateAction({ variables: { ...variables, actionId: actionTarget._id } }),
          'Action saved'
        )
      : await run(addAction({ variables }), 'Action added');
    if (done) setActionTarget(undefined);
  };

  const openComplete = (action: ActionRow) => {
    completeForm.resetFields();
    completeForm.setFieldsValue({ completedOn: dayjs().startOf('day') });
    setCompleteTarget(action);
  };

  const handleComplete = async () => {
    if (!completeTarget) return;
    const values = await completeForm.validateFields();
    const done = await run(
      completeAction({
        variables: {
          incidentId,
          actionId: completeTarget._id,
          completedOn: toDateVariable(values.completedOn),
          remarks: values.remarks || null,
        },
      }),
      'Action marked done'
    );
    if (done) setCompleteTarget(null);
  };

  // ---- Workflow ----
  const openVerify = () => {
    verifyForm.resetFields();
    verifyForm.setFieldsValue({ effective: true, verifiedOn: dayjs().startOf('day') });
    setVerifying(true);
  };

  const handleVerify = async () => {
    let values: { effective: boolean; verifiedOn?: Dayjs | null; remarks?: string };
    try {
      values = await verifyForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      verifyIncident({
        variables: {
          _id: incidentId,
          effective: values.effective,
          verifiedOn: toDateVariable(values.verifiedOn),
          remarks: values.remarks || null,
        },
      }),
      values.effective ? 'Incident verified' : 'Incident sent back for more action'
    );
    if (done) setVerifying(false);
  };

  const openReason = (kind: 'cancel' | 'no-action' | 'reopen') => {
    reasonForm.resetFields();
    setReasonFor(kind);
  };

  const handleReason = async () => {
    let values: { reason?: string };
    try {
      values = await reasonForm.validateFields();
    } catch {
      return;
    }
    const reason = values.reason || '';
    let done = false;
    if (reasonFor === 'cancel') {
      done = await run(
        cancelIncident({ variables: { _id: incidentId, cancellationReason: reason || null } }),
        'Incident cancelled'
      );
    } else if (reasonFor === 'no-action') {
      done = await run(
        closeWithoutAction({ variables: { _id: incidentId, reason } }),
        'Incident closed'
      );
    } else if (reasonFor === 'reopen') {
      done = await run(reopenIncident({ variables: { _id: incidentId, reason } }), 'Incident reopened');
    }
    if (done) setReasonFor(null);
  };

  const reasonDialog = {
    cancel: { title: 'Cancel Incident', ok: 'Cancel Incident', label: 'Reason', required: false },
    'no-action': {
      title: 'Close Without Action',
      ok: 'Close',
      label: 'Why no action is needed',
      required: true,
    },
    reopen: { title: 'Reopen Incident', ok: 'Reopen', label: 'Why it is reopened', required: true },
  };

  // ---- Sections ----
  const personColumns = [
    {
      title: 'Role',
      key: 'role',
      width: 120,
      render: (_t: unknown, row: PersonRow) => incidentRoleName(row.role),
    },
    {
      title: 'Name',
      key: 'name',
      render: (_t: unknown, row: PersonRow) =>
        row.personId ? (
          <>
            {row.person?.sharedData?.name ?? 'Unknown person'}
            {row.person?.isKarkun ? <Tag style={{ marginLeft: 8 }}>Karkun</Tag> : null}
            {row.person?.isEmployee ? <Tag style={{ marginLeft: 8 }}>Employee</Tag> : null}
          </>
        ) : (
          row.name
        ),
    },
    {
      title: 'CNIC / Phone',
      key: 'contact',
      width: 220,
      render: (_t: unknown, row: PersonRow) =>
        (row.personId
          ? [row.person?.sharedData?.cnicNumber, row.person?.sharedData?.contactNumber1]
          : [row.cnicNumber, row.phoneNumber]
        )
          .filter(Boolean)
          .join(' · ') || '-',
    },
    {
      title: 'Notes',
      key: 'notes',
      render: (_t: unknown, row: PersonRow) => row.notes || '-',
    },
    ...(canManage && isOpen
      ? [
          {
            key: 'buttons',
            width: 130,
            render: (_t: unknown, row: PersonRow) => (
              <Space size={4}>
                <Button type="link" size="small" onClick={() => setPersonTarget(row)}>
                  Edit
                </Button>
                <Popconfirm
                  title="Remove this person from the incident?"
                  okText="Yes"
                  cancelText="No"
                  onConfirm={() =>
                    run(
                      removePerson({ variables: { incidentId, entryId: row._id } }),
                      'Person removed'
                    )
                  }
                >
                  <Button type="link" size="small" danger>
                    Remove
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]
      : []),
    ...(canManageRestrictions
      ? [
          {
            key: 'restrict',
            width: 120,
            render: (_t: unknown, row: PersonRow) => (
              <Button
                type="link"
                size="small"
                onClick={() =>
                  setBanTarget({
                    personId: row.personId,
                    personName: row.person?.sharedData?.name,
                    name: row.name,
                    cnicNumber: row.cnicNumber,
                    phoneNumber: row.phoneNumber,
                    incidentId,
                    incidentLabel: `${incident.incidentNo}: ${incident.title}`,
                  })
                }
              >
                Ban / Watch
              </Button>
            ),
          },
        ]
      : []),
  ];

  const actionColumns = [
    {
      title: 'Type',
      key: 'type',
      width: 120,
      render: (_t: unknown, row: ActionRow) => incidentActionTypeName(row.type),
    },
    {
      title: 'Action',
      key: 'description',
      render: (_t: unknown, row: ActionRow) => (
        <>
          <div>{row.description}</div>
          {row.remarks ? (
            <div style={{ color: 'rgba(0, 0, 0, 0.45)', fontSize: 12 }}>{row.remarks}</div>
          ) : null}
        </>
      ),
    },
    {
      title: 'Owner',
      key: 'owner',
      width: 170,
      render: (_t: unknown, row: ActionRow) => row.owner?.sharedData?.name || '-',
    },
    {
      title: 'Due',
      key: 'dueDate',
      width: 150,
      render: (_t: unknown, row: ActionRow) => (
        <>
          {formatIncidentDate(row.dueDate)}
          {row.isOverdue ? (
            <Tag color="red" style={{ marginLeft: 8 }}>
              Overdue
            </Tag>
          ) : null}
        </>
      ),
    },
    {
      title: 'Done',
      key: 'completedOn',
      width: 120,
      render: (_t: unknown, row: ActionRow) => formatIncidentDate(row.completedOn) || '-',
    },
    ...(canEditActions || canCompleteActions
      ? [
          {
            key: 'buttons',
            width: 180,
            render: (_t: unknown, row: ActionRow) =>
              row.completedOn ? null : (
                <Space size={4}>
                  {canCompleteActions ? (
                    <Button type="link" size="small" onClick={() => openComplete(row)}>
                      Mark done
                    </Button>
                  ) : null}
                  {canEditActions ? (
                    <>
                      <Button type="link" size="small" onClick={() => openAction(row)}>
                        Edit
                      </Button>
                      <Popconfirm
                        title="Remove this action?"
                        okText="Yes"
                        cancelText="No"
                        onConfirm={() =>
                          run(
                            removeAction({ variables: { incidentId, actionId: row._id } }),
                            'Action removed'
                          )
                        }
                      >
                        <Button type="link" size="small" danger>
                          Remove
                        </Button>
                      </Popconfirm>
                    </>
                  ) : null}
                </Space>
              ),
          },
        ]
      : []),
  ];

  const sections: CollapseProps['items'] = [
    {
      key: 'incident',
      label: 'Incident',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'no', label: 'Incident', children: incident.incidentNo },
            { key: 'title', label: 'Title', children: incident.title },
            {
              key: 'occurredAt',
              label: 'Happened At',
              children: formatIncidentDateTime(incident.occurredAt),
            },
            { key: 'category', label: 'Category', children: incident.category?.name ?? '-' },
            {
              key: 'severity',
              label: 'Severity',
              children: <IncidentSeverityTag value={incident.severity} />,
            },
            { key: 'event', label: 'Event', children: incident.event?.name || '-' },
            { key: 'booth', label: 'Booth', children: incident.booth?.name || '-' },
            { key: 'area', label: 'Area', children: incident.area?.name || '-' },
            { key: 'location', label: 'Exact Location', children: incident.locationText || '-' },
            { key: 'description', label: 'What Happened', children: multiline(incident.description) },
            {
              key: 'immediate',
              label: 'Action Taken',
              children: multiline(incident.immediateActionTaken),
            },
            {
              key: 'risk',
              label: 'Risk',
              children: riskCell,
            },
            { key: 'source', label: 'Source', children: sourceCell },
            {
              key: 'reported',
              label: 'Reported',
              children: [formatIncidentDateTime(incident.reportedAt), userName(incident.reportedBy)]
                .filter(Boolean)
                .join(' · '),
            },
            {
              key: 'restricted',
              label: 'Restricted',
              children: incident.isRestricted ? <Tag icon={<LockOutlined />}>Restricted</Tag> : 'No',
            },
            { key: 'status', label: 'Status', children: <IncidentStatusTag value={status} /> },
            ...(incident.noActionReason
              ? [{ key: 'noAction', label: 'No Action Needed', children: multiline(incident.noActionReason) }]
              : []),
            ...(incident.closedAt
              ? [{ key: 'closed', label: 'Closed', children: formatIncidentDate(incident.closedAt) }]
              : []),
            ...(incident.cancelledAt
              ? [
                  { key: 'cancelled', label: 'Cancelled', children: formatIncidentDate(incident.cancelledAt) },
                  { key: 'reason', label: 'Reason', children: incident.cancellationReason || '-' },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'people',
      label: `People Involved (${people.length})`,
      children: (
        <>
          {canManage && isOpen ? (
            <Button
              icon={<PlusCircleOutlined />}
              style={{ marginBottom: 12 }}
              onClick={() => setPersonTarget(null)}
            >
              Add Person
            </Button>
          ) : null}
          <Table
            rowKey="_id"
            size="small"
            bordered
            pagination={false}
            dataSource={people}
            columns={personColumns}
            locale={{ emptyText: 'No one named.' }}
          />
        </>
      ),
    },
    {
      key: 'timeline',
      label: `Timeline (${timeline.length})`,
      children: (
        <>
          {timeline.length ? (
            <Timeline
              items={timeline.map(entry => ({
                key: entry?._id as string,
                children: (
                  <>
                    <div style={{ color: 'rgba(0, 0, 0, 0.45)', fontSize: 12 }}>
                      {[formatIncidentDateTime(entry?.at), userName(entry?.by)]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{entry?.text}</div>
                  </>
                ),
              }))}
            />
          ) : (
            <Empty description="Nothing added yet." />
          )}
          {canReport && isOpen ? (
            <Form form={timelineForm} layout="vertical" style={{ width: '100%' }}>
              <Form.Item
                name="text"
                label="Add to the timeline"
                rules={[{ required: true, message: 'Please enter what happened.' }]}
              >
                <Input.TextArea rows={2} placeholder="e.g. Police informed; guard posted at the gate" />
              </Form.Item>
              <Space>
                <Form.Item name="at" noStyle>
                  <DatePicker
                    showTime={{ format: 'hh:mm A', use12Hours: true }}
                    format="DD MMM YYYY, hh:mm A"
                    placeholder="Time (now if empty)"
                  />
                </Form.Item>
                <Button loading={addingEntry} onClick={handleAddEntry}>
                  Add
                </Button>
              </Space>
            </Form>
          ) : null}
        </>
      ),
    },
    {
      key: 'investigation',
      label: 'Investigation',
      children: (
        <>
          <Descriptions
            column={1}
            size="small"
            labelStyle={{ width: 180 }}
            items={[
              {
                key: 'investigator',
                label: 'Investigator',
                children: incident.investigator?.sharedData?.name || '-',
              },
              { key: 'findings', label: 'Findings', children: multiline(incident.findings) },
              { key: 'rootCause', label: 'Root Cause', children: multiline(incident.rootCause) },
              {
                key: 'rootCauseCategory',
                label: 'Kind of Cause',
                children: incidentRootCauseCategoryName(incident.rootCauseCategory) || '-',
              },
              {
                key: 'factors',
                label: 'Contributing Factors',
                children: (incident.contributingFactors ?? []).length
                  ? (incident.contributingFactors ?? []).map(factor => <Tag key={factor}>{factor}</Tag>)
                  : '-',
              },
            ]}
          />
          {canEditActions ? (
            <Button style={{ marginTop: 12 }} onClick={openInvestigation}>
              Edit Investigation
            </Button>
          ) : null}
        </>
      ),
    },
    {
      key: 'actions',
      label: `Actions (${actions.length})`,
      children: (
        <>
          {canEditActions ? (
            <Button
              icon={<PlusCircleOutlined />}
              style={{ marginBottom: 12 }}
              onClick={() => openAction(null)}
            >
              Add Action
            </Button>
          ) : null}
          <Table
            rowKey="_id"
            size="small"
            bordered
            pagination={false}
            dataSource={actions}
            columns={actionColumns}
            locale={{ emptyText: 'No actions yet.' }}
          />
        </>
      ),
    },
    {
      key: 'verifications',
      label: `Verification (${verifications.length})`,
      children: verifications.length ? (
        <Table
          rowKey={(_row, index) => String(index)}
          size="small"
          bordered
          pagination={false}
          dataSource={verifications}
          columns={[
            {
              title: 'Checked On',
              key: 'verifiedOn',
              width: 140,
              render: (_t: unknown, row: VerificationRow) => formatIncidentDate(row.verifiedOn),
            },
            {
              title: 'By',
              key: 'verifiedBy',
              width: 160,
              render: (_t: unknown, row: VerificationRow) => userName(row.verifiedBy) || '-',
            },
            {
              title: 'Result',
              key: 'effective',
              width: 140,
              render: (_t: unknown, row: VerificationRow) =>
                row.effective ? (
                  <Tag color="green">Effective</Tag>
                ) : (
                  <Tag color="red">Not effective</Tag>
                ),
            },
            {
              title: 'Remarks',
              key: 'remarks',
              render: (_t: unknown, row: VerificationRow) => row.remarks || '-',
            },
          ]}
        />
      ) : (
        <Empty description="Checked once the actions are implemented." />
      ),
    },
    ...((incident.reopenings ?? []).length
      ? [
          {
            key: 'reopenings',
            label: `Reopened (${(incident.reopenings ?? []).length})`,
            children: (
              <Table
                rowKey={(_row, index) => String(index)}
                size="small"
                bordered
                pagination={false}
                dataSource={(incident.reopenings ?? []).filter(
                  (row): row is NonNullable<typeof row> => !!row
                )}
                columns={[
                  {
                    title: 'When',
                    key: 'at',
                    width: 200,
                    render: (_t: unknown, row: ReopeningRow) =>
                      formatIncidentDateTime(row.at),
                  },
                  {
                    title: 'By',
                    key: 'by',
                    width: 160,
                    render: (_t: unknown, row: ReopeningRow) => userName(row.by) || '-',
                  },
                  {
                    title: 'Reason',
                    key: 'reason',
                    render: (_t: unknown, row: ReopeningRow) => row.reason,
                  },
                ]}
              />
            ),
          },
        ]
      : []),
    {
      key: 'files',
      label: `Evidence (${incident.fileCount ?? 0})`,
      children: (
        <SecurityFilesPanel
          ownerType={SecurityFileOwnerType.INCIDENT}
          ownerId={incidentId}
          canAdd={canReport && isOpen}
          canDelete={canManage && isOpen}
          refetchQueries={['securityIncidentById']}
        />
      ),
    },
  ];

  const stepIndex = STEPS.findIndex(item => item.status === status);
  const dialog = reasonFor ? reasonDialog[reasonFor] : null;

  return (
    <div className="visitor-form" style={{ maxWidth: 960 }}>
      {status === SecurityIncidentStatus.CANCELLED ? (
        <Alert type="info" showIcon style={{ marginBottom: 16 }} message="This incident was cancelled." />
      ) : (
        <Steps
          size="small"
          style={{ marginBottom: 16 }}
          current={stepIndex}
          status={status === SecurityIncidentStatus.CLOSED ? 'finish' : 'process'}
          items={STEPS.map(item => ({ title: item.title }))}
        />
      )}
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={[
          'incident',
          'people',
          'timeline',
          'investigation',
          'actions',
          'verifications',
          'reopenings',
          'files',
        ]}
        items={sections}
      />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.incidentsPath)}>Back</Button>
        {canManage && isOpen ? (
          <>
            <Button onClick={() => openReason('cancel')}>Cancel Incident</Button>
            <Button onClick={() => setEditing(true)}>Edit</Button>
          </>
        ) : null}
        {canManage && EARLY_STATUSES.includes(status) && actions.length === 0 ? (
          <Button onClick={() => openReason('no-action')}>Close Without Action</Button>
        ) : null}
        {canManage && status === SecurityIncidentStatus.REPORTED ? (
          <Button
            type="primary"
            onClick={() =>
              run(startInvestigation({ variables: { _id: incidentId } }), 'Investigation started')
            }
          >
            Start Investigation
          </Button>
        ) : null}
        {canManage && EARLY_STATUSES.includes(status) ? (
          <Popconfirm
            title="The root cause and actions are agreed?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(planActions({ variables: { _id: incidentId } }), 'Actions planned')}
          >
            <Button type={status === SecurityIncidentStatus.INVESTIGATING ? 'primary' : 'default'}>
              Actions Planned
            </Button>
          </Popconfirm>
        ) : null}
        {canManage && status === SecurityIncidentStatus.ACTION_PLANNED ? (
          <Popconfirm
            title="Every action has been done?"
            okText="Yes"
            cancelText="No"
            onConfirm={() =>
              run(markImplemented({ variables: { _id: incidentId } }), 'Marked as implemented')
            }
          >
            <Button type="primary">Implemented</Button>
          </Popconfirm>
        ) : null}
        {canManage && status === SecurityIncidentStatus.IMPLEMENTED ? (
          <Button type="primary" onClick={openVerify}>
            Verify
          </Button>
        ) : null}
        {canManage && status === SecurityIncidentStatus.VERIFIED ? (
          <Popconfirm
            title="Close this incident?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(closeIncident({ variables: { _id: incidentId } }), 'Incident closed')}
          >
            <Button type="primary">Close</Button>
          </Popconfirm>
        ) : null}
        {canManage && status === SecurityIncidentStatus.CLOSED ? (
          <Button onClick={() => openReason('reopen')}>Reopen</Button>
        ) : null}
      </Space>
      <AuditInfo record={incident} />

      <IncidentModal open={editing} incident={incident} onClose={() => setEditing(false)} />

      <RestrictionModal
        open={!!banTarget}
        prefill={banTarget}
        onClose={() => setBanTarget(null)}
        onCreated={restrictionId => history.push(paths.restrictionPath(restrictionId))}
      />

      <IncidentPersonModal
        open={personTarget !== undefined}
        value={personTarget ? personValues(personTarget) : null}
        saving={addingPerson || updatingPerson}
        onSave={handleSavePerson}
        onClose={() => setPersonTarget(undefined)}
      />

      <Modal
        title="Investigation"
        open={investigating}
        width={720}
        okText="Save"
        confirmLoading={savingInvestigation}
        onOk={handleSaveInvestigation}
        onCancel={() => setInvestigating(false)}
        forceRender
      >
        <Form form={investigationForm} layout="horizontal" style={{ width: '100%' }}>
          <PersonPickerField
            fieldName="investigator"
            fieldLabel="Investigator"
            source={securityIncidentPeopleSource}
            drawerTitle="Select the investigator"
            fieldLayout={formItemLayout}
          />
          <Form.Item name="findings" label="Findings" {...formItemLayout}>
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item
            name="rootCause"
            label="Root Cause"
            extra="Needed before the actions can be planned."
            {...formItemLayout}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="rootCauseCategory" label="Kind of Cause" {...formItemLayout}>
            <Select
              allowClear
              options={SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES.map(value => ({
                value,
                label: SecurityIncidentRootCauseCategoryNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item
            name="contributingFactors"
            label="Contributing Factors"
            extra="Type a factor and press Enter, e.g. Booth unstaffed."
            {...formItemLayout}
          >
            <Select mode="tags" open={false} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={actionTarget ? 'Edit Action' : 'Add Action'}
        open={actionTarget !== undefined}
        width={640}
        okText="Save"
        confirmLoading={addingAction || updatingAction}
        onOk={handleSaveAction}
        onCancel={() => setActionTarget(undefined)}
        forceRender
      >
        <Form form={actionForm} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item name="type" label="Type" {...formItemLayout}>
            <Select
              options={SECURITY_INCIDENT_ACTION_TYPES.map(value => ({
                value,
                label: SecurityIncidentActionTypeNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item
            name="description"
            label="Action"
            rules={[{ required: true, message: 'Please describe the action.' }]}
            {...formItemLayout}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <PersonPickerField
            fieldName="owner"
            fieldLabel="Owner"
            source={securityIncidentPeopleSource}
            drawerTitle="Select who will do it"
            fieldLayout={formItemLayout}
          />
          <Form.Item
            name="dueDate"
            label="Due"
            rules={[{ required: true, message: 'Please enter the due date.' }]}
            {...formItemLayout}
          >
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Mark Action Done"
        open={!!completeTarget}
        okText="Save"
        confirmLoading={completing}
        onOk={handleComplete}
        onCancel={() => setCompleteTarget(null)}
        forceRender
      >
        <Form form={completeForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item name="completedOn" label="Done on">
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remarks" label="Remarks">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Verify the Actions"
        open={verifying}
        okText="Save"
        confirmLoading={verifyingIncident}
        onOk={handleVerify}
        onCancel={() => setVerifying(false)}
        forceRender
      >
        <Form form={verifyForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item name="effective" label="Did the actions work?">
            <Radio.Group
              options={[
                { value: true, label: 'Yes, effective' },
                { value: false, label: 'No, more action is needed' },
              ]}
            />
          </Form.Item>
          <Form.Item name="verifiedOn" label="Checked on">
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item noStyle dependencies={['effective']}>
            {({ getFieldValue }) => (
              <Form.Item
                name="remarks"
                label="Remarks"
                rules={
                  getFieldValue('effective') === false
                    ? [{ required: true, message: 'Please say why the actions did not work.' }]
                    : []
                }
              >
                <Input.TextArea rows={3} />
              </Form.Item>
            )}
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={dialog?.title}
        open={!!reasonFor}
        okText={dialog?.ok}
        cancelText="Back"
        confirmLoading={cancelling || closingWithoutAction || reopening}
        onOk={handleReason}
        onCancel={() => setReasonFor(null)}
        forceRender
      >
        <Form form={reasonForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item
            name="reason"
            label={dialog?.label}
            rules={dialog?.required ? [{ required: true, message: 'Please give the reason.' }] : []}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default IncidentView;
