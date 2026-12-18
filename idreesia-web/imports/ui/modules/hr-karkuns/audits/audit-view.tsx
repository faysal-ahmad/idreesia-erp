import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { RobotOutlined } from '@ant-design/icons';
import {
  Button,
  Collapse,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  KARKUN_AUDIT_FINDING_RESULTS,
  KARKUN_NCR_SEVERITIES,
  KarkunAuditAutoCheckNames,
  KarkunAuditFindingResult,
  KarkunAuditFindingResultNames,
  KarkunAuditStatus,
  KarkunFileOwnerType,
  KarkunNcrSeverity,
  KarkunNcrSeverityNames,
  type KarkunAuditAutoCheckValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunAuditByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import KarkunFilesPanel from '../common/qms/files-panel';
import { formatQmsDate, useKarkunQmsAccess } from '../common/qms/qms-display';
import { KarkunNcrStatusTag } from '../ncrs/ncr-tags';
import KarkunAuditModal from './audit-modal';
import { KarkunAuditFindingResultTag, KarkunAuditStatusTag } from './audit-tags';
import KarkunAuditViewHelp from './audit-view-help';
import {
  CANCEL_HR_KARKUN_AUDIT,
  COMPLETE_HR_KARKUN_AUDIT,
  HR_KARKUN_AUDIT_BY_ID,
  KARKUN_AUDIT_REFETCH_QUERIES,
  RAISE_HR_KARKUN_NCR_FROM_AUDIT_FINDING,
  RECORD_HR_KARKUN_AUDIT_FINDING,
  RUN_HR_KARKUN_AUDIT_AUTO_CHECKS,
  START_HR_KARKUN_AUDIT,
} from './gql';

type Props = RouteComponentProps<{ auditId: string }>;
type KarkunAudit = NonNullable<HrKarkunAuditByIdQuery['hrKarkunAuditById']>;
type FindingRow = NonNullable<NonNullable<KarkunAudit['findings']>[number]> & { _id: string };

interface FindingValues {
  result?: string | null;
  notes?: string;
}

interface RaiseValues {
  severity: string;
  description?: string;
}

// How many affected people to name before "and N more".
const PEOPLE_SHOWN = 5;

/** One duty readiness audit: its findings, the NCRs raised from them, and its files. */
const KarkunAuditView = ({ match, history }: Props) => {
  const { auditId } = match.params;
  const { canManageCapa } = useKarkunQmsAccess();
  const [editing, setEditing] = useState(false);
  const [findingTarget, setFindingTarget] = useState<FindingRow | null>(null);
  const [raiseTarget, setRaiseTarget] = useState<FindingRow | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [findingForm] = Form.useForm<FindingValues>();
  const [raiseForm] = Form.useForm<RaiseValues>();
  const [cancelForm] = Form.useForm<{ reason?: string }>();

  const { data, loading } = useQuery(HR_KARKUN_AUDIT_BY_ID, { variables: { _id: auditId } });
  const options = { refetchQueries: KARKUN_AUDIT_REFETCH_QUERIES };
  const [startAudit] = useMutation(START_HR_KARKUN_AUDIT, options);
  const [recordFinding, { loading: recording }] = useMutation(
    RECORD_HR_KARKUN_AUDIT_FINDING,
    options
  );
  const [runChecks, { loading: checking }] = useMutation(RUN_HR_KARKUN_AUDIT_AUTO_CHECKS, options);
  const [raiseNcr, { loading: raising }] = useMutation(
    RAISE_HR_KARKUN_NCR_FROM_AUDIT_FINDING,
    options
  );
  const [completeAudit] = useMutation(COMPLETE_HR_KARKUN_AUDIT, options);
  const [cancelAudit, { loading: cancellingAudit }] = useMutation(CANCEL_HR_KARKUN_AUDIT, options);

  const audit = data?.hrKarkunAuditById;
  useDynamicBreadcrumbs([
    'HR - Karkuns',
    'Quality',
    'Audits',
    audit?.auditNo ? `${audit.auditNo}: ${audit.title ?? ''}` : 'Audit',
  ]);
  usePageHelp(<KarkunAuditViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!audit?._id) {
    return <Empty description="Audit not found" style={{ padding: '80px 0' }} />;
  }

  const status = audit.status ?? '';
  const isOpen = status === KarkunAuditStatus.PLANNED || status === KarkunAuditStatus.IN_PROGRESS;
  const inProgress = status === KarkunAuditStatus.IN_PROGRESS;
  const canWork = canManageCapa && inProgress;
  const findings = (audit.findings ?? []).filter((item): item is FindingRow => !!item?._id);
  const hasAutoChecks = findings.some(item => item.autoCheck);
  const unchecked = findings.filter(item => !item.result).length;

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

  const openFinding = (finding: FindingRow) => {
    findingForm.resetFields();
    findingForm.setFieldsValue({ result: finding.result ?? undefined, notes: finding.notes ?? '' });
    setFindingTarget(finding);
  };

  const handleFinding = async () => {
    if (!findingTarget) return;
    const values = await findingForm.validateFields();
    const done = await run(
      recordFinding({
        variables: {
          auditId,
          findingId: findingTarget._id,
          result: values.result || null,
          notes: values.notes || null,
        },
      }),
      'Finding saved'
    );
    if (done) setFindingTarget(null);
  };

  const openRaise = (finding: FindingRow) => {
    raiseForm.resetFields();
    raiseForm.setFieldsValue({
      severity:
        finding.result === KarkunAuditFindingResult.NONCONFORM
          ? KarkunNcrSeverity.MAJOR
          : KarkunNcrSeverity.MINOR,
      description: finding.notes ?? '',
    });
    setRaiseTarget(finding);
  };

  const handleRaise = async () => {
    if (!raiseTarget) return;
    let values: RaiseValues;
    try {
      values = await raiseForm.validateFields();
    } catch {
      return;
    }
    try {
      const result = await raiseNcr({
        variables: {
          auditId,
          findingId: raiseTarget._id,
          severity: values.severity,
          description: values.description || null,
        },
      });
      message.success(`${result.data?.raiseHrKarkunNcrFromAuditFinding?.ncrNo ?? 'NCR'} raised`, 2);
      setRaiseTarget(null);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleCancel = async () => {
    const values = await cancelForm.validateFields();
    const done = await run(
      cancelAudit({ variables: { _id: auditId, cancellationReason: values.reason || null } }),
      'Audit cancelled'
    );
    if (done) setCancelling(false);
  };

  const renderPeople = (finding: FindingRow) => {
    const people = (finding.affectedPeople ?? []).filter(person => person?._id);
    if (!people.length) return null;
    const shown = people.slice(0, PEOPLE_SHOWN);
    return (
      <div style={{ marginTop: 4, fontSize: 12 }}>
        <span style={{ color: 'rgba(0, 0, 0, 0.45)' }}>Affected: </span>
        {shown.map((person, index) => (
          <React.Fragment key={person?._id}>
            {index ? ', ' : ''}
            <Link
              to={`${paths.karkunsEditFormPath(person?._id as string)}?default-active-tab=quality`}
            >
              {person?.sharedData?.name}
            </Link>
          </React.Fragment>
        ))}
        {people.length > PEOPLE_SHOWN ? ` and ${people.length - PEOPLE_SHOWN} more` : ''}
      </div>
    );
  };

  const findingColumns = [
    {
      title: 'Item',
      key: 'title',
      render: (_t: unknown, row: FindingRow) => (
        <>
          <div>
            {row.title}
            {row.autoCheck ? (
              <Tooltip
                title={`Checked by the ERP: ${
                  KarkunAuditAutoCheckNames[row.autoCheck as KarkunAuditAutoCheckValue] ??
                  row.autoCheck
                }`}
              >
                <RobotOutlined style={{ marginLeft: 8, color: 'rgba(0, 0, 0, 0.45)' }} />
              </Tooltip>
            ) : null}
          </div>
          {row.guidance ? (
            <div style={{ color: 'rgba(0, 0, 0, 0.45)', fontSize: 12 }}>{row.guidance}</div>
          ) : null}
        </>
      ),
    },
    {
      title: 'Result',
      key: 'result',
      width: 140,
      render: (_t: unknown, row: FindingRow) => <KarkunAuditFindingResultTag value={row.result} />,
    },
    {
      title: 'Notes',
      key: 'notes',
      width: 360,
      render: (_t: unknown, row: FindingRow) => (
        <>
          {row.notes ? <div style={{ whiteSpace: 'pre-wrap' }}>{row.notes}</div> : null}
          {renderPeople(row)}
          {!row.notes && !(row.affectedPeople ?? []).length ? '-' : null}
        </>
      ),
    },
    {
      title: 'NCR',
      key: 'ncr',
      width: 200,
      render: (_t: unknown, row: FindingRow) => {
        if (row.ncr?._id) {
          return (
            <Space size={4}>
              <Link to={paths.ncrPath(row.ncr._id)}>{row.ncr.ncrNo}</Link>
              <KarkunNcrStatusTag value={row.ncr.status} />
            </Space>
          );
        }
        // Raised, but restricted from this user.
        if (row.ncrId) return <Tag>Raised</Tag>;
        return '-';
      },
    },
    ...(canWork
      ? [
          {
            title: '',
            key: 'buttons',
            width: 170,
            render: (_t: unknown, row: FindingRow) => (
              <Space size={4}>
                <Button type="link" size="small" onClick={() => openFinding(row)}>
                  Record
                </Button>
                {!row.ncrId &&
                (row.result === KarkunAuditFindingResult.NONCONFORM ||
                  row.result === KarkunAuditFindingResult.OBSERVATION) ? (
                  <Button type="link" size="small" onClick={() => openRaise(row)}>
                    Raise NCR
                  </Button>
                ) : null}
              </Space>
            ),
          },
        ]
      : []),
  ];

  const sections: CollapseProps['items'] = [
    {
      key: 'audit',
      label: 'Audit',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'auditNo', label: 'Audit', children: audit.auditNo },
            { key: 'title', label: 'Title', children: audit.title },
            { key: 'checklist', label: 'Checklist', children: audit.checklistName },
            { key: 'auditDate', label: 'Audit Date', children: formatQmsDate(audit.auditDate) },
            { key: 'auditor', label: 'Auditor', children: audit.auditor?.sharedData?.name || '-' },
            {
              key: 'duties',
              label: 'Duties',
              children: (audit.duties ?? []).length ? (
                <Space size={[4, 4]} wrap>
                  {(audit.duties ?? []).map(duty => (
                    <Tag key={duty?._id}>{duty?.name}</Tag>
                  ))}
                </Space>
              ) : (
                'Every duty'
              ),
            },
            { key: 'status', label: 'Status', children: <KarkunAuditStatusTag value={status} /> },
            ...(audit.startedAt
              ? [{ key: 'started', label: 'Started', children: formatQmsDate(audit.startedAt) }]
              : []),
            ...(audit.completedAt
              ? [{ key: 'completed', label: 'Completed', children: formatQmsDate(audit.completedAt) }]
              : []),
            ...(audit.cancelledAt
              ? [
                  { key: 'cancelled', label: 'Cancelled', children: formatQmsDate(audit.cancelledAt) },
                  { key: 'reason', label: 'Reason', children: audit.cancellationReason || '-' },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'findings',
      label: inProgress && unchecked ? `Findings (${unchecked} not checked)` : 'Findings',
      children: (
        <>
          {canWork && hasAutoChecks ? (
            <Button
              icon={<RobotOutlined />}
              loading={checking}
              style={{ marginBottom: 12 }}
              onClick={() =>
                run(runChecks({ variables: { _id: auditId } }), 'Automatic checks done')
              }
            >
              Run Automatic Checks
            </Button>
          ) : null}
          <Table
            rowKey="_id"
            size="small"
            bordered
            pagination={false}
            dataSource={findings}
            columns={findingColumns}
          />
        </>
      ),
    },
    {
      key: 'files',
      label: `Files (${audit.fileCount ?? 0})`,
      children: (
        <KarkunFilesPanel
          ownerType={KarkunFileOwnerType.AUDIT}
          ownerId={auditId}
          canManage={canManageCapa && isOpen}
          refetchQueries={['hrKarkunAuditById']}
        />
      ),
    },
  ];

  return (
    <div className="visitor-form">
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['audit', 'findings', 'files']}
        items={sections}
      />
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.auditsPath)}>Back</Button>
        {canManageCapa && isOpen ? (
          <>
            <Button
              onClick={() => {
                cancelForm.resetFields();
                setCancelling(true);
              }}
            >
              Cancel Audit
            </Button>
            <Button onClick={() => setEditing(true)}>Edit</Button>
          </>
        ) : null}
        {canManageCapa && status === KarkunAuditStatus.PLANNED ? (
          <Button
            type="primary"
            onClick={() => run(startAudit({ variables: { _id: auditId } }), 'Audit started')}
          >
            Start Audit
          </Button>
        ) : null}
        {canWork ? (
          <Popconfirm
            title="Complete this audit? The findings can't be changed afterwards."
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(completeAudit({ variables: { _id: auditId } }), 'Audit completed')}
          >
            <Button type="primary">Complete</Button>
          </Popconfirm>
        ) : null}
      </Space>
      <AuditInfo record={audit} />

      <KarkunAuditModal open={editing} audit={audit} onClose={() => setEditing(false)} />

      <Modal
        title={findingTarget?.title ?? 'Finding'}
        open={!!findingTarget}
        okText="Save"
        confirmLoading={recording}
        onOk={handleFinding}
        onCancel={() => setFindingTarget(null)}
        forceRender
      >
        <Form form={findingForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item name="result" label="Result">
            <Select
              allowClear
              placeholder="Not checked"
              options={KARKUN_AUDIT_FINDING_RESULTS.map(value => ({
                value,
                label: KarkunAuditFindingResultNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Raise NCR"
        open={!!raiseTarget}
        okText="Raise"
        confirmLoading={raising}
        onOk={handleRaise}
        onCancel={() => setRaiseTarget(null)}
        forceRender
      >
        <Form form={raiseForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item label="Finding">
            <Input value={`${audit.auditNo}: ${raiseTarget?.title ?? ''}`} disabled />
          </Form.Item>
          <Form.Item
            name="severity"
            label="Severity"
            rules={[{ required: true, message: 'Please choose the severity.' }]}
          >
            <Select
              options={KARKUN_NCR_SEVERITIES.map(value => ({
                value,
                label: KarkunNcrSeverityNames[value],
              }))}
            />
          </Form.Item>
          <Form.Item
            name="description"
            label="What was found"
            extra="Empty uses the finding's notes."
          >
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Cancel Audit"
        open={cancelling}
        okText="Cancel Audit"
        cancelText="Back"
        confirmLoading={cancellingAudit}
        onOk={handleCancel}
        onCancel={() => setCancelling(false)}
        forceRender
      >
        <Form form={cancelForm} layout="vertical" style={{ width: '100%' }}>
          <Form.Item name="reason" label="Reason">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default KarkunAuditView;
