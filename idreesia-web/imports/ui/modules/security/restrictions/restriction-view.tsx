import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { LockOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Collapse,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Space,
  Spin,
  Table,
  Tag,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  SecurityFileOwnerType,
  SecurityRestrictionStatus,
} from 'meteor/idreesia-common/constants/security';
import type {
  SecurityRestrictionByIdQuery,
  SecurityRestrictionOverridesQuery,
} from 'meteor/idreesia-common/types/client-operations';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks/use-user-name-map';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import RestrictionViewHelp from './restriction-view-help';
import SecurityFilesPanel from '../incidents/files-panel';
import {
  IncidentSeverityTag,
  IncidentStatusTag,
  formatIncidentDateTime,
  useSecurityIncidentAccess,
} from '../incidents/incident-display';
import {
  LIFT_SECURITY_RESTRICTION,
  SECURITY_RESTRICTION_BY_ID,
  SECURITY_RESTRICTION_OVERRIDES,
  SECURITY_RESTRICTION_REFETCH_QUERIES,
} from './gql';
import {
  RestrictionStateTag,
  RestrictionTypeTag,
  formatRestrictionDate,
  restrictionCardKindName,
  restrictionPeriod,
  restrictionPersonName,
  restrictionScopeName,
  useSecurityRestrictionAccess,
} from './restriction-display';
import RestrictionModal from './restriction-modal';

type Props = RouteComponentProps<{ restrictionId: string }>;
type Restriction = NonNullable<SecurityRestrictionByIdQuery['securityRestrictionById']>;
type IncidentRow = NonNullable<NonNullable<Restriction['incidents']>[number]>;
type OverrideRow = NonNullable<
  NonNullable<SecurityRestrictionOverridesQuery['securityRestrictionOverrides']>[number]
>;

const multiline = (text?: string | null) =>
  text ? <span style={{ whiteSpace: 'pre-wrap' }}>{text}</span> : '-';

/** One entry on the ban / watch list: who, why, and the cards issued to them anyway. */
const RestrictionView = ({ match, history }: Props) => {
  const { restrictionId } = match.params;
  const { canManage } = useSecurityRestrictionAccess();
  const { canView: canViewIncidents } = useSecurityIncidentAccess();
  const [editing, setEditing] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [liftForm] = Form.useForm<{ reason: string }>();

  const { data, loading } = useQuery(SECURITY_RESTRICTION_BY_ID, {
    variables: { _id: restrictionId },
  });
  const { data: overridesData } = useQuery(SECURITY_RESTRICTION_OVERRIDES, {
    variables: { restrictionId },
  });
  const [liftRestriction, { loading: liftingNow }] = useMutation(LIFT_SECURITY_RESTRICTION, {
    refetchQueries: SECURITY_RESTRICTION_REFETCH_QUERIES,
  });

  const restriction = data?.securityRestrictionById;
  const overrides = (overridesData?.securityRestrictionOverrides ?? []).filter(
    (row): row is OverrideRow => !!row?._id
  );
  const userNames = useUserNameMap([restriction?.liftedBy, ...overrides.map(row => row.by)]);
  const personName = restriction ? restrictionPersonName(restriction) : '';
  useDynamicBreadcrumbs([
    'Security',
    'Incidents & Quality',
    'Ban / Watch List',
    personName || 'Entry',
  ]);
  usePageHelp(<RestrictionViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!restriction?._id) {
    return <Empty description="Entry not found" style={{ padding: '80px 0' }} />;
  }

  const isLifted = restriction.status === SecurityRestrictionStatus.LIFTED;
  const userName = (id?: string | null) => (id ? userNames[id] ?? '' : '');
  const incidents = (restriction.incidents ?? []).filter((row): row is IncidentRow => !!row?._id);
  const hiddenIncidents = (restriction.incidentIds ?? []).length - incidents.length;
  const person = restriction.person;

  const handleLift = async () => {
    let values: { reason: string };
    try {
      values = await liftForm.validateFields();
    } catch {
      return;
    }
    try {
      await liftRestriction({ variables: { _id: restrictionId, reason: values.reason } });
      message.success('Restriction lifted', 2);
      setLifting(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const sections: CollapseProps['items'] = [
    {
      key: 'entry',
      label: 'Entry',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            {
              key: 'person',
              label: 'Person',
              children: (
                <Space size={6} wrap>
                  {person?._id && person.isVisitor ? (
                    <Link to={paths.visitorsEditFormPath(person._id)}>{personName}</Link>
                  ) : (
                    personName || '-'
                  )}
                  {person?.isKarkun ? <Tag color="green">Karkun</Tag> : null}
                  {person?.isEmployee ? <Tag color="blue">Employee</Tag> : null}
                  {!person ? <Tag>Not on record</Tag> : null}
                </Space>
              ),
            },
            {
              key: 'cnic',
              label: 'CNIC',
              children: person?.sharedData?.cnicNumber || restriction.cnicNumber || '-',
            },
            {
              key: 'phone',
              label: 'Phone',
              children: person?.sharedData?.contactNumber1 || restriction.phoneNumber || '-',
            },
            { key: 'type', label: 'Type', children: <RestrictionTypeTag value={restriction.type} /> },
            { key: 'scope', label: 'Applies To', children: restrictionScopeName(restriction.scope) },
            { key: 'reason', label: 'Reason', children: multiline(restriction.reason) },
            { key: 'period', label: 'Effective', children: restrictionPeriod(restriction) },
            { key: 'state', label: 'State', children: <RestrictionStateTag value={restriction.state} /> },
            ...(isLifted
              ? [
                  {
                    key: 'lifted',
                    label: 'Lifted',
                    children: [formatRestrictionDate(restriction.liftedAt), userName(restriction.liftedBy)]
                      .filter(Boolean)
                      .join(' · '),
                  },
                  { key: 'liftedReason', label: 'Why', children: multiline(restriction.liftedReason) },
                ]
              : []),
          ]}
        />
      ),
    },
    ...(canViewIncidents
      ? [
          {
            key: 'incidents',
            label: `Incidents (${incidents.length})`,
            children: (
              <>
                {hiddenIncidents > 0 ? (
                  <Alert
                    type="info"
                    showIcon
                    style={{ marginBottom: 12 }}
                    message={`${hiddenIncidents} more linked incident(s) are restricted.`}
                  />
                ) : null}
                <Table
                  rowKey="_id"
                  size="small"
                  bordered
                  pagination={false}
                  dataSource={incidents}
                  locale={{ emptyText: 'No incidents linked.' }}
                  columns={[
                    {
                      title: 'Incident',
                      key: 'no',
                      width: 170,
                      render: (_t: unknown, row: IncidentRow) => (
                        <Link to={paths.incidentPath(row._id as string)}>
                          {row.incidentNo}
                          {row.isRestricted ? <LockOutlined style={{ marginLeft: 6 }} /> : null}
                        </Link>
                      ),
                    },
                    { title: 'Title', key: 'title', render: (_t: unknown, row: IncidentRow) => row.title },
                    {
                      title: 'Happened',
                      key: 'at',
                      width: 180,
                      render: (_t: unknown, row: IncidentRow) => formatIncidentDateTime(row.occurredAt),
                    },
                    {
                      title: 'Severity',
                      key: 'severity',
                      width: 100,
                      render: (_t: unknown, row: IncidentRow) => <IncidentSeverityTag value={row.severity} />,
                    },
                    {
                      title: 'Status',
                      key: 'status',
                      width: 130,
                      render: (_t: unknown, row: IncidentRow) => <IncidentStatusTag value={row.status} />,
                    },
                  ]}
                />
              </>
            ),
          },
        ]
      : []),
    {
      key: 'overrides',
      label: `Cards Issued Anyway (${overrides.length})`,
      children: (
        <Table
          rowKey="_id"
          size="small"
          bordered
          pagination={false}
          dataSource={overrides}
          locale={{ emptyText: 'No card has been issued to this person since the entry was made.' }}
          columns={[
            {
              title: 'When',
              key: 'at',
              width: 190,
              render: (_t: unknown, row: OverrideRow) => formatIncidentDateTime(row.at),
            },
            {
              title: 'Card',
              key: 'card',
              render: (_t: unknown, row: OverrideRow) =>
                [restrictionCardKindName(row.cardKind), row.cardNumber].filter(Boolean).join(' '),
            },
            {
              title: 'Booth',
              key: 'booth',
              width: 200,
              render: (_t: unknown, row: OverrideRow) => row.booth?.name || '-',
            },
            {
              title: 'Issued By',
              key: 'by',
              width: 180,
              render: (_t: unknown, row: OverrideRow) => userName(row.by) || '-',
            },
          ]}
        />
      ),
    },
    {
      key: 'files',
      label: `Photos & Documents (${restriction.fileCount ?? 0})`,
      children: (
        <SecurityFilesPanel
          ownerType={SecurityFileOwnerType.RESTRICTION}
          ownerId={restrictionId}
          canAdd={canManage && !isLifted}
          canDelete={canManage && !isLifted}
          refetchQueries={['securityRestrictionById']}
        />
      ),
    },
  ];

  return (
    <div className="visitor-form" style={{ maxWidth: 960 }}>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['entry', 'incidents', 'overrides', 'files']}
        items={sections}
      />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.restrictionsPath)}>Back</Button>
        {canManage && !isLifted ? (
          <>
            <Button
              onClick={() => {
                liftForm.resetFields();
                setLifting(true);
              }}
            >
              Lift
            </Button>
            <Button type="primary" onClick={() => setEditing(true)}>
              Edit
            </Button>
          </>
        ) : null}
      </Space>
      <AuditInfo record={restriction} />

      <RestrictionModal open={editing} restriction={restriction} onClose={() => setEditing(false)} />

      <Modal
        title="Lift Restriction"
        open={lifting}
        okText="Lift"
        confirmLoading={liftingNow}
        onOk={handleLift}
        onCancel={() => setLifting(false)}
        forceRender
      >
        <Form form={liftForm} layout="vertical">
          <Form.Item
            name="reason"
            label="Why is it lifted?"
            rules={[{ required: true, message: 'Please say why the restriction is lifted.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RestrictionView;
