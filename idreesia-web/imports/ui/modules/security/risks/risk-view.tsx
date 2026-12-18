import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Button,
  Collapse,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Table,
  Typography,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  SecurityRiskImpactNames,
  SecurityRiskLikelihoodNames,
  SecurityRiskStatus,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityRiskByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks/use-user-name-map';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import {
  IncidentSeverityTag,
  IncidentStatusTag,
  formatIncidentDate,
  formatIncidentDateTime,
  toDateVariable,
} from '../incidents/incident-display';
import {
  CLOSE_SECURITY_RISK,
  REOPEN_SECURITY_RISK,
  REVIEW_SECURITY_RISK,
  SECURITY_RISK_BY_ID,
  SECURITY_RISK_REFETCH_QUERIES,
} from './gql';
import RiskModal from './risk-modal';
import { RiskLevelTag, RiskStatusTag, multiline, useSecurityQmsAccess } from './qms-display';
import RiskViewHelp from './risk-view-help';

type Props = RouteComponentProps<{ riskId: string }>;
type Risk = NonNullable<SecurityRiskByIdQuery['securityRiskById']>;
type IncidentRow = NonNullable<NonNullable<Risk['incidents']>[number]>;
type ReviewRow = NonNullable<NonNullable<Risk['reviews']>[number]>;

const rating = (value: number | null | undefined, names: Record<number, string>) =>
  value ? names[value] ?? String(value) : '-';

/** One risk: its ratings and controls, its reviews, and the incidents it led to. */
const RiskView = ({ match, history }: Props) => {
  const { riskId } = match.params;
  const { canManageRisks } = useSecurityQmsAccess();
  const [editing, setEditing] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [closing, setClosing] = useState(false);
  const [reviewForm] = Form.useForm<{ notes?: string; nextReviewDate?: Dayjs | null }>();
  const [closeForm] = Form.useForm<{ reason: string }>();

  const { data, loading } = useQuery(SECURITY_RISK_BY_ID, { variables: { _id: riskId } });
  const options = { refetchQueries: SECURITY_RISK_REFETCH_QUERIES };
  const [reviewRisk, { loading: reviewingNow }] = useMutation(REVIEW_SECURITY_RISK, options);
  const [closeRisk, { loading: closingNow }] = useMutation(CLOSE_SECURITY_RISK, options);
  const [reopenRisk] = useMutation(REOPEN_SECURITY_RISK, options);

  const risk = data?.securityRiskById;
  const reviews = (risk?.reviews ?? []).filter((row): row is ReviewRow => !!row);
  const userNames = useUserNameMap([risk?.closedBy, ...reviews.map(review => review.by)]);
  useDynamicBreadcrumbs(['Security', 'Incidents & Quality', 'Risk Register', risk?.riskNo ?? 'Risk']);
  usePageHelp(<RiskViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!risk?._id) {
    return <Empty description="Risk not found" style={{ padding: '80px 0' }} />;
  }

  const isActive = risk.status === SecurityRiskStatus.ACTIVE;
  const userName = (id?: string | null) => (id ? userNames[id] ?? '' : '');
  // Null when the user can not see incidents.
  const incidents = risk.incidents
    ? risk.incidents.filter((row): row is IncidentRow => !!row?._id)
    : null;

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

  const handleReview = async () => {
    const values = await reviewForm.validateFields();
    const done = await run(
      reviewRisk({
        variables: {
          _id: riskId,
          version: risk.version as number,
          notes: values.notes || null,
          nextReviewDate: toDateVariable(values.nextReviewDate),
        },
      }),
      'Review recorded'
    );
    if (done) setReviewing(false);
  };

  const handleClose = async () => {
    let values: { reason: string };
    try {
      values = await closeForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      closeRisk({ variables: { _id: riskId, version: risk.version as number, reason: values.reason } }),
      'Risk closed'
    );
    if (done) setClosing(false);
  };

  const controls = (risk.controls ?? []).filter(Boolean);

  const sections: CollapseProps['items'] = [
    {
      key: 'risk',
      label: 'Risk',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'no', label: 'Risk', children: risk.riskNo },
            { key: 'title', label: 'Title', children: risk.title },
            { key: 'description', label: 'Description', children: multiline(risk.description) },
            {
              key: 'event',
              label: 'Event',
              children: risk.event?.name || 'All year',
            },
            { key: 'area', label: 'Area', children: risk.area?.name || '-' },
            { key: 'owner', label: 'Owner', children: risk.owner?.sharedData?.name || '-' },
            { key: 'status', label: 'Status', children: <RiskStatusTag value={risk.status} /> },
            ...(risk.status === SecurityRiskStatus.CLOSED
              ? [
                  {
                    key: 'closed',
                    label: 'Closed',
                    children: [formatIncidentDateTime(risk.closedAt), userName(risk.closedBy)]
                      .filter(Boolean)
                      .join(' · '),
                  },
                  { key: 'reason', label: 'Reason', children: multiline(risk.closureReason) },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'rating',
      label: 'Rating & Controls',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'likelihood', label: 'Likelihood', children: rating(risk.likelihood, SecurityRiskLikelihoodNames) },
            { key: 'impact', label: 'Impact', children: rating(risk.impact, SecurityRiskImpactNames) },
            { key: 'level', label: 'Level', children: <RiskLevelTag value={risk.level} score={risk.score} /> },
            {
              key: 'controls',
              label: 'Controls',
              children: controls.length ? (
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {controls.map((control, index) => (
                    <li key={index}>{control}</li>
                  ))}
                </ul>
              ) : (
                '-'
              ),
            },
            {
              key: 'residualLikelihood',
              label: 'Residual Likelihood',
              children: rating(risk.residualLikelihood, SecurityRiskLikelihoodNames),
            },
            {
              key: 'residualImpact',
              label: 'Residual Impact',
              children: rating(risk.residualImpact, SecurityRiskImpactNames),
            },
            {
              key: 'residualLevel',
              label: 'Residual Level',
              children: risk.residualLevel ? (
                <RiskLevelTag value={risk.residualLevel} score={risk.residualScore} />
              ) : (
                '-'
              ),
            },
          ]}
        />
      ),
    },
    {
      key: 'reviews',
      label: `Reviews (${reviews.length})`,
      children: (
        <>
          <p>
            Next review:{' '}
            {risk.reviewDate ? (
              <Typography.Text type={risk.reviewOverdue ? 'danger' : undefined}>
                {formatIncidentDate(risk.reviewDate)}
                {risk.reviewOverdue ? ' (overdue)' : ''}
              </Typography.Text>
            ) : (
              'not set'
            )}
          </p>
          <Table
            rowKey={(row: ReviewRow) => `${row.at}-${row.by}`}
            size="small"
            bordered
            pagination={false}
            dataSource={[...reviews].reverse()}
            locale={{ emptyText: 'Not reviewed yet.' }}
            columns={[
              {
                title: 'When',
                key: 'at',
                width: 190,
                render: (_t: unknown, row: ReviewRow) => formatIncidentDateTime(row.at),
              },
              { title: 'By', key: 'by', width: 180, render: (_t: unknown, row: ReviewRow) => userName(row.by) },
              { title: 'Notes', key: 'notes', render: (_t: unknown, row: ReviewRow) => multiline(row.notes) },
            ]}
          />
        </>
      ),
    },
    ...(incidents
      ? [
          {
            key: 'incidents',
            label: `Incidents (${incidents.length})`,
            children: (
              <Table
                rowKey="_id"
                size="small"
                bordered
                pagination={false}
                dataSource={incidents}
                locale={{ emptyText: 'No incident is linked to this risk.' }}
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
                    title: 'When',
                    key: 'when',
                    width: 180,
                    render: (_t: unknown, row: IncidentRow) => formatIncidentDateTime(row.occurredAt),
                  },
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
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="visitor-form" style={{ maxWidth: 960 }}>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['risk', 'rating', 'reviews', 'incidents']}
        items={sections}
      />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.risksPath)}>Back</Button>
        {canManageRisks && isActive ? (
          <>
            <Button onClick={() => setEditing(true)}>Edit</Button>
            <Button
              onClick={() => {
                closeForm.resetFields();
                setClosing(true);
              }}
            >
              Close Risk
            </Button>
            <Button
              type="primary"
              onClick={() => {
                reviewForm.resetFields();
                setReviewing(true);
              }}
            >
              Record Review
            </Button>
          </>
        ) : null}
        {canManageRisks && !isActive ? (
          <Popconfirm
            title="Reopen this risk?"
            okText="Yes"
            cancelText="No"
            onConfirm={() =>
              run(reopenRisk({ variables: { _id: riskId, version: risk.version as number } }), 'Risk reopened')
            }
          >
            <Button>Reopen</Button>
          </Popconfirm>
        ) : null}
      </Space>
      <AuditInfo record={risk} />

      <RiskModal open={editing} risk={risk} onClose={() => setEditing(false)} />

      <Modal
        title="Record Review"
        open={reviewing}
        okText="Record"
        confirmLoading={reviewingNow}
        onOk={handleReview}
        onCancel={() => setReviewing(false)}
        forceRender
      >
        <Form form={reviewForm} layout="vertical">
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} placeholder="Is the risk still rated right, and are the controls working?" />
          </Form.Item>
          <Form.Item name="nextReviewDate" label="Next Review">
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Close Risk"
        open={closing}
        okText="Close Risk"
        confirmLoading={closingNow}
        onOk={handleClose}
        onCancel={() => setClosing(false)}
        forceRender
      >
        <Form form={closeForm} layout="vertical">
          <Form.Item
            name="reason"
            label="Why does the risk no longer apply?"
            rules={[{ required: true, message: 'Please give the reason.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RiskView;
