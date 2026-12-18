import React, { useState } from 'react';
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
  Space,
  Spin,
  Steps,
  Table,
  Tag,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  KarkunFileOwnerType,
  KarkunNcrSource,
  KarkunNcrStatus,
  OPEN_KARKUN_NCR_STATUSES,
  type KarkunNcrStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunNcrByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  PersonPickerField,
  type PickedPerson,
} from '/imports/ui/modules/helpers/controls';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import KarkunFilesPanel from '../common/qms/files-panel';
import {
  formatQmsDate,
  fromDateValue,
  toDateVariable,
  useKarkunQmsAccess,
} from '../common/qms/qms-display';
import {
  ADD_HR_KARKUN_NCR_ACTION,
  CANCEL_HR_KARKUN_NCR,
  CLOSE_HR_KARKUN_NCR,
  COMPLETE_HR_KARKUN_NCR_ACTION,
  HR_KARKUN_NCR_BY_ID,
  KARKUN_NCR_REFETCH_QUERIES,
  MARK_HR_KARKUN_NCR_IMPLEMENTED,
  PLAN_HR_KARKUN_NCR_ACTIONS,
  REMOVE_HR_KARKUN_NCR_ACTION,
  START_HR_KARKUN_NCR_INVESTIGATION,
  UPDATE_HR_KARKUN_NCR_ACTION,
  VERIFY_HR_KARKUN_NCR,
  karkunNcrKarkunSource,
} from './gql';
import KarkunNcrModal from './ncr-modal';
import { KarkunNcrSeverityTag, KarkunNcrStatusTag, karkunNcrSourceName } from './ncr-tags';
import KarkunNcrViewHelp from './ncr-view-help';

type Props = RouteComponentProps<{ ncrId: string }>;
type Ncr = NonNullable<HrKarkunNcrByIdQuery['hrKarkunNcrById']>;
type ActionRow = NonNullable<NonNullable<Ncr['actions']>[number]> & { _id: string };
type VerificationRow = NonNullable<NonNullable<Ncr['verifications']>[number]>;

// The steps of the workflow, in order; cancelled is shown apart.
const STEPS: Array<{ status: KarkunNcrStatusValue; title: string }> = [
  { status: KarkunNcrStatus.OPEN, title: 'Open' },
  { status: KarkunNcrStatus.INVESTIGATING, title: 'Investigating' },
  { status: KarkunNcrStatus.ACTION_PLANNED, title: 'Action planned' },
  { status: KarkunNcrStatus.IMPLEMENTED, title: 'Implemented' },
  { status: KarkunNcrStatus.VERIFIED, title: 'Verified' },
  { status: KarkunNcrStatus.CLOSED, title: 'Closed' },
];

const EDITABLE_ACTION_STATUSES: string[] = [
  KarkunNcrStatus.OPEN,
  KarkunNcrStatus.INVESTIGATING,
  KarkunNcrStatus.ACTION_PLANNED,
];

interface ActionValues {
  description: string;
  owner?: PickedPerson | null;
  dueDate: Dayjs;
}

interface CompleteValues {
  completedOn?: Dayjs | null;
  remarks?: string;
}

interface VerifyValues {
  effective: boolean;
  verifiedOn?: Dayjs | null;
  remarks?: string;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** One karkun NCR: what happened, why, the actions taken and whether they worked. */
const KarkunNcrView = ({ match, history }: Props) => {
  const { ncrId } = match.params;
  const { canManageCapa } = useKarkunQmsAccess();
  const [editing, setEditing] = useState(false);
  // undefined: closed; null: a new action; otherwise the action being edited.
  const [actionTarget, setActionTarget] = useState<ActionRow | null | undefined>(undefined);
  const [completeTarget, setCompleteTarget] = useState<ActionRow | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [actionForm] = Form.useForm<ActionValues>();
  const [completeForm] = Form.useForm<CompleteValues>();
  const [verifyForm] = Form.useForm<VerifyValues>();
  const [cancelForm] = Form.useForm<{ reason?: string }>();

  const { data, loading } = useQuery(HR_KARKUN_NCR_BY_ID, { variables: { _id: ncrId } });
  const options = { refetchQueries: KARKUN_NCR_REFETCH_QUERIES };
  const [addAction, { loading: adding }] = useMutation(ADD_HR_KARKUN_NCR_ACTION, options);
  const [updateAction, { loading: updating }] = useMutation(UPDATE_HR_KARKUN_NCR_ACTION, options);
  const [removeAction] = useMutation(REMOVE_HR_KARKUN_NCR_ACTION, options);
  const [completeAction, { loading: completing }] = useMutation(
    COMPLETE_HR_KARKUN_NCR_ACTION,
    options
  );
  const [startInvestigation] = useMutation(START_HR_KARKUN_NCR_INVESTIGATION, options);
  const [planActions] = useMutation(PLAN_HR_KARKUN_NCR_ACTIONS, options);
  const [markImplemented] = useMutation(MARK_HR_KARKUN_NCR_IMPLEMENTED, options);
  const [verifyNcr, { loading: verifyingNcr }] = useMutation(VERIFY_HR_KARKUN_NCR, options);
  const [closeNcr] = useMutation(CLOSE_HR_KARKUN_NCR, options);
  const [cancelNcr, { loading: cancellingNcr }] = useMutation(CANCEL_HR_KARKUN_NCR, options);

  const ncr = data?.hrKarkunNcrById;
  useDynamicBreadcrumbs([
    'HR - Karkuns',
    'Quality',
    'Corrective Actions',
    ncr?.ncrNo ? `${ncr.ncrNo}: ${ncr.title ?? ''}` : 'NCR',
  ]);
  usePageHelp(<KarkunNcrViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!ncr?._id) {
    return <Empty description="NCR not found" style={{ padding: '80px 0' }} />;
  }

  const status = ncr.status ?? '';
  const isUnfinished = (OPEN_KARKUN_NCR_STATUSES as string[]).includes(status);
  const canEditActions = canManageCapa && EDITABLE_ACTION_STATUSES.includes(status);
  const canCompleteActions = canManageCapa && status === KarkunNcrStatus.ACTION_PLANNED;
  const actions = (ncr.actions ?? []).filter((item): item is ActionRow => !!item?._id);
  const verifications = (ncr.verifications ?? []).filter(
    (item): item is VerificationRow => !!item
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

  const openAction = (action: ActionRow | null) => {
    actionForm.resetFields();
    if (action) {
      actionForm.setFieldsValue({
        description: action.description ?? '',
        owner: action.ownerPersonId
          ? { _id: action.ownerPersonId, name: action.owner?.sharedData?.name ?? '' }
          : null,
        dueDate: fromDateValue(action.dueDate),
      });
    } else {
      actionForm.setFieldsValue({ owner: null });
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
      ncrId,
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
    let values: CompleteValues;
    try {
      values = await completeForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      completeAction({
        variables: {
          ncrId,
          actionId: completeTarget._id,
          completedOn: toDateVariable(values.completedOn),
          remarks: values.remarks || null,
        },
      }),
      'Action marked done'
    );
    if (done) setCompleteTarget(null);
  };

  const openVerify = () => {
    verifyForm.resetFields();
    verifyForm.setFieldsValue({ effective: true, verifiedOn: dayjs().startOf('day') });
    setVerifying(true);
  };

  const handleVerify = async () => {
    let values: VerifyValues;
    try {
      values = await verifyForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      verifyNcr({
        variables: {
          _id: ncrId,
          effective: values.effective,
          verifiedOn: toDateVariable(values.verifiedOn),
          remarks: values.remarks || null,
        },
      }),
      values.effective ? 'NCR verified' : 'NCR sent back for more action'
    );
    if (done) setVerifying(false);
  };

  const handleCancel = async () => {
    const values = await cancelForm.validateFields();
    const done = await run(
      cancelNcr({ variables: { _id: ncrId, cancellationReason: values.reason || null } }),
      'NCR cancelled'
    );
    if (done) setCancelling(false);
  };

  const actionColumns = [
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
      width: 180,
      render: (_t: unknown, row: ActionRow) => row.owner?.sharedData?.name || '-',
    },
    {
      title: 'Due',
      key: 'dueDate',
      width: 140,
      render: (_t: unknown, row: ActionRow) => (
        <>
          {formatQmsDate(row.dueDate)}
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
      render: (_t: unknown, row: ActionRow) => formatQmsDate(row.completedOn) || '-',
    },
    ...(canEditActions || canCompleteActions
      ? [
          {
            title: '',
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
                            removeAction({ variables: { ncrId, actionId: row._id } }),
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
      key: 'ncr',
      label: 'Nonconformity',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'ncrNo', label: 'NCR', children: ncr.ncrNo },
            { key: 'title', label: 'Title', children: ncr.title },
            { key: 'raisedOn', label: 'Raised On', children: formatQmsDate(ncr.raisedOn) },
            { key: 'source', label: 'Source', children: karkunNcrSourceName(ncr.source) },
            {
              key: 'severity',
              label: 'Severity',
              children: <KarkunNcrSeverityTag value={ncr.severity} />,
            },
            { key: 'duty', label: 'Duty', children: ncr.duty?.name || '-' },
            { key: 'location', label: 'Location', children: ncr.location?.name || '-' },
            {
              key: 'person',
              label: 'Karkun',
              children: ncr.personId ? (
                <Button
                  type="link"
                  style={{ padding: 0, height: 'auto' }}
                  onClick={() =>
                    history.push(
                      `${paths.karkunsEditFormPath(ncr.personId as string)}?default-active-tab=quality`
                    )
                  }
                >
                  {ncr.person?.sharedData?.name}
                </Button>
              ) : (
                '-'
              ),
            },
            ...(ncr.source === KarkunNcrSource.AUDIT && ncr.sourceRefId
              ? [
                  {
                    key: 'audit',
                    label: 'Raised From',
                    children: (
                      <Button
                        type="link"
                        style={{ padding: 0, height: 'auto' }}
                        onClick={() => history.push(paths.auditPath(ncr.sourceRefId as string))}
                      >
                        Duty readiness audit
                      </Button>
                    ),
                  },
                ]
              : []),
            ...(ncr.source === KarkunNcrSource.SOP_CHECK && ncr.sourceRefId
              ? [
                  {
                    key: 'sop-rule',
                    label: 'Raised From',
                    children: (
                      <Button
                        type="link"
                        style={{ padding: 0, height: 'auto' }}
                        onClick={() =>
                          history.push(`${paths.sopFindingsPath}?ruleId=${ncr.sourceRefId}`)
                        }
                      >
                        SOP rule findings
                      </Button>
                    ),
                  },
                ]
              : []),
            {
              key: 'description',
              label: 'What Happened',
              children: <span style={{ whiteSpace: 'pre-wrap' }}>{ncr.description}</span>,
            },
            {
              key: 'rootCause',
              label: 'Root Cause',
              children: ncr.rootCause ? (
                <span style={{ whiteSpace: 'pre-wrap' }}>{ncr.rootCause}</span>
              ) : (
                '-'
              ),
            },
            {
              key: 'restricted',
              label: 'Restricted',
              children: ncr.isRestricted ? (
                <Tag icon={<LockOutlined />}>Restricted</Tag>
              ) : (
                'No'
              ),
            },
            { key: 'status', label: 'Status', children: <KarkunNcrStatusTag value={status} /> },
            ...(ncr.closedAt
              ? [{ key: 'closed', label: 'Closed', children: formatQmsDate(ncr.closedAt) }]
              : []),
            ...(ncr.cancelledAt
              ? [
                  { key: 'cancelled', label: 'Cancelled', children: formatQmsDate(ncr.cancelledAt) },
                  { key: 'reason', label: 'Reason', children: ncr.cancellationReason || '-' },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'actions',
      label: `Corrective Actions (${actions.length})`,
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
              render: (_t: unknown, row: VerificationRow) => formatQmsDate(row.verifiedOn),
            },
            {
              title: 'Result',
              key: 'effective',
              width: 140,
              render: (_t: unknown, row: VerificationRow) =>
                row.effective ? <Tag color="green">Effective</Tag> : <Tag color="red">Not effective</Tag>,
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
    {
      key: 'files',
      label: `Files (${ncr.fileCount ?? 0})`,
      children: (
        <KarkunFilesPanel
          ownerType={KarkunFileOwnerType.NCR}
          ownerId={ncrId}
          canManage={canManageCapa && isUnfinished}
          refetchQueries={['hrKarkunNcrById']}
        />
      ),
    },
  ];

  const stepIndex = STEPS.findIndex(item => item.status === status);

  return (
    <div className="visitor-form">
      {status === KarkunNcrStatus.CANCELLED ? (
        <Alert type="info" showIcon style={{ marginBottom: 16 }} message="This NCR was cancelled." />
      ) : (
        <Steps
          size="small"
          style={{ marginBottom: 16 }}
          current={stepIndex}
          status={status === KarkunNcrStatus.CLOSED ? 'finish' : 'process'}
          items={STEPS.map(item => ({ title: item.title }))}
        />
      )}
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['ncr', 'actions', 'verifications', 'files']}
        items={sections}
      />
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.ncrsPath)}>Back</Button>
        {canManageCapa && isUnfinished ? (
          <>
            <Button
              onClick={() => {
                cancelForm.resetFields();
                setCancelling(true);
              }}
            >
              Cancel NCR
            </Button>
            <Button onClick={() => setEditing(true)}>Edit</Button>
          </>
        ) : null}
        {canManageCapa && status === KarkunNcrStatus.OPEN ? (
          <Button
            type="primary"
            onClick={() =>
              run(startInvestigation({ variables: { _id: ncrId } }), 'Investigation started')
            }
          >
            Start Investigation
          </Button>
        ) : null}
        {canManageCapa && status === KarkunNcrStatus.INVESTIGATING ? (
          <Popconfirm
            title="The root cause and actions are agreed?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(planActions({ variables: { _id: ncrId } }), 'Actions planned')}
          >
            <Button type="primary">Actions Planned</Button>
          </Popconfirm>
        ) : null}
        {canManageCapa && status === KarkunNcrStatus.ACTION_PLANNED ? (
          <Popconfirm
            title="Every action has been done?"
            okText="Yes"
            cancelText="No"
            onConfirm={() =>
              run(markImplemented({ variables: { _id: ncrId } }), 'Marked as implemented')
            }
          >
            <Button type="primary">Implemented</Button>
          </Popconfirm>
        ) : null}
        {canManageCapa && status === KarkunNcrStatus.IMPLEMENTED ? (
          <Button type="primary" onClick={openVerify}>
            Verify
          </Button>
        ) : null}
        {canManageCapa && status === KarkunNcrStatus.VERIFIED ? (
          <Popconfirm
            title="Close this NCR?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(closeNcr({ variables: { _id: ncrId } }), 'NCR closed')}
          >
            <Button type="primary">Close</Button>
          </Popconfirm>
        ) : null}
      </Space>
      <AuditInfo record={ncr} />

      <KarkunNcrModal open={editing} ncr={ncr} onClose={() => setEditing(false)} />

      <Modal
        title={actionTarget ? 'Edit Action' : 'Add Action'}
        open={actionTarget !== undefined}
        width={640}
        okText="Save"
        confirmLoading={adding || updating}
        onOk={handleSaveAction}
        onCancel={() => setActionTarget(undefined)}
        forceRender
      >
        <Form form={actionForm} layout="horizontal" style={{ width: '100%' }}>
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
            source={karkunNcrKarkunSource}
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
        confirmLoading={verifyingNcr}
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
        title="Cancel NCR"
        open={cancelling}
        okText="Cancel NCR"
        cancelText="Back"
        confirmLoading={cancellingNcr}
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

export default KarkunNcrView;
