import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { CopyOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Modal, Select, Space, Spin, Statistic, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { SecurityEventRiskAssessmentQuery } from 'meteor/idreesia-common/types/client-operations';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import { useSecurityIncidentAccess } from '../incidents/incident-display';
import {
  COPY_SECURITY_EVENT_RISKS,
  SECURITY_EVENT_RISK_ASSESSMENT,
  SECURITY_RISK_REFETCH_QUERIES,
} from './gql';
import RiskModal from './risk-modal';
import { RiskLevelTag, RiskStatusTag, useSecurityQmsAccess } from './qms-display';
import RiskAssessmentHelp from './assessment-help';

type Assessment = NonNullable<SecurityEventRiskAssessmentQuery['securityEventRiskAssessment']>;
type RiskRow = NonNullable<NonNullable<Assessment['risks']>[number]>;

/**
 * Incidents & Quality → Pre-event Assessment: an event's risks before it,
 * and after it, set against the incidents that happened.
 */
const RiskAssessment = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Pre-event Assessment']);
  usePageHelp(<RiskAssessmentHelp />);
  const { canManageRisks } = useSecurityQmsAccess();
  const { canView: canViewIncidents } = useSecurityIncidentAccess();
  const [adding, setAdding] = useState(false);
  const [copying, setCopying] = useState(false);
  const [copyFrom, setCopyFrom] = useState<string | undefined>();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['eventId'],
  });
  const eventId = String(queryParams.eventId ?? '');
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);
  const { data, loading, refetch } = useQuery(SECURITY_EVENT_RISK_ASSESSMENT, {
    variables: { eventId },
    skip: !eventId,
    fetchPolicy: 'cache-and-network',
  });
  const [copyRisks, { loading: copyingNow }] = useMutation(COPY_SECURITY_EVENT_RISKS, {
    refetchQueries: SECURITY_RISK_REFETCH_QUERIES,
  });
  const assessment = eventId ? data?.securityEventRiskAssessment : null;

  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));
  const rows = (assessment?.risks ?? []).filter((row): row is RiskRow => !!row?.risk?._id);

  const handleCopy = async () => {
    if (!copyFrom) return;
    try {
      const result = await copyRisks({ variables: { fromEventId: copyFrom, toEventId: eventId } });
      const count = result.data?.copySecurityEventRisks ?? 0;
      message.success(`${count} ${count === 1 ? 'risk' : 'risks'} copied`, 2);
      setCopying(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const toolbar = (
    <div className="event-incident-report-toolbar">
      <Space size={8}>
        <Select
          showSearch
          optionFilterProp="label"
          placeholder="Choose the event"
          style={{ width: 320 }}
          value={eventId || undefined}
          onChange={(value?: string) => setPageParams({ eventId: value ?? '' })}
          options={events.map(event => ({ value: event?._id as string, label: event?.name }))}
        />
        <Button
          icon={<SyncOutlined />}
          disabled={!eventId}
          onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
          title="Reload Data"
        />
      </Space>
      {canManageRisks && eventId ? (
        <Space size={8}>
          <Button
            icon={<CopyOutlined />}
            onClick={() => {
              setCopyFrom(undefined);
              setCopying(true);
            }}
          >
            Copy From Event
          </Button>
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setAdding(true)}>
            Add Risk
          </Button>
        </Space>
      ) : null}
    </div>
  );

  let body: React.ReactNode;
  if (!eventId) {
    body = <Empty description="Choose an event to see its risk assessment." style={{ padding: '80px 0' }} />;
  } else if (loading && !assessment) {
    body = (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  } else if (!assessment) {
    body = <Empty description="The assessment could not be loaded." style={{ padding: '80px 0' }} />;
  } else {
    const incidentsLink = (text: React.ReactNode) =>
      canViewIncidents ? <Link to={`${paths.incidentsPath}?eventId=${eventId}&status=all`}>{text}</Link> : text;
    body = (
      <>
        <div className="event-incident-report-tiles">
          <Card size="small" className="event-incident-report-tile">
            <Statistic title="Risks" value={rows.length} />
          </Card>
          <Card size="small" className="event-incident-report-tile">
            <Statistic title="Incidents" value={assessment.totalIncidents ?? 0} />
          </Card>
          <Card size="small" className="event-incident-report-tile">
            <Statistic title="Foreseen by These Risks" value={assessment.linkedToEventRisks ?? 0} />
          </Card>
          <Card size="small" className="event-incident-report-tile">
            <Statistic title="Linked to Other Risks" value={assessment.linkedToOtherRisks ?? 0} />
          </Card>
          <Card size="small" className="event-incident-report-tile">
            <Statistic title="Not Foreseen" value={assessment.unforeseenIncidents ?? 0} />
          </Card>
        </div>
        <Table
          rowKey={(row: RiskRow) => row.risk?._id as string}
          size="middle"
          bordered
          pagination={false}
          dataSource={rows}
          locale={{ emptyText: 'No risks yet. Add them, or copy them from an earlier event.' }}
          footer={() =>
            assessment.unforeseenIncidents
              ? incidentsLink(
                  `${assessment.unforeseenIncidents} of the event's incidents are not linked to any risk.`
                )
              : null
          }
          columns={[
            {
              title: 'Risk',
              key: 'riskNo',
              width: 160,
              render: (_t: unknown, row: RiskRow) => (
                <Link to={paths.riskPath(row.risk?._id as string)}>{row.risk?.riskNo}</Link>
              ),
            },
            { title: 'Title', key: 'title', render: (_t: unknown, row: RiskRow) => row.risk?.title },
            {
              title: 'Area',
              key: 'area',
              width: 160,
              render: (_t: unknown, row: RiskRow) => row.risk?.area?.name || '-',
            },
            {
              title: 'Level',
              key: 'level',
              width: 130,
              render: (_t: unknown, row: RiskRow) => (
                <RiskLevelTag value={row.risk?.level} score={row.risk?.score} />
              ),
            },
            {
              title: 'Residual',
              key: 'residual',
              width: 130,
              render: (_t: unknown, row: RiskRow) =>
                row.risk?.residualLevel ? (
                  <RiskLevelTag value={row.risk.residualLevel} score={row.risk.residualScore} />
                ) : (
                  '-'
                ),
            },
            {
              title: 'Controls',
              key: 'controls',
              width: 90,
              align: 'right' as const,
              render: (_t: unknown, row: RiskRow) => (row.risk?.controls ?? []).filter(Boolean).length,
            },
            {
              title: 'Incidents',
              key: 'incidents',
              width: 100,
              align: 'right' as const,
              render: (_t: unknown, row: RiskRow) => row.incidentCount ?? 0,
            },
            {
              title: 'Status',
              key: 'status',
              width: 100,
              render: (_t: unknown, row: RiskRow) => <RiskStatusTag value={row.risk?.status} />,
            },
          ]}
        />
      </>
    );
  }

  return (
    <div className="event-incident-report">
      {toolbar}
      {body}
      <RiskModal open={adding} eventId={eventId} onClose={() => setAdding(false)} />
      <Modal
        title="Copy Risks From an Event"
        open={copying}
        okText="Copy"
        okButtonProps={{ disabled: !copyFrom }}
        confirmLoading={copyingNow}
        onOk={handleCopy}
        onCancel={() => setCopying(false)}
      >
        <p>The event's active risks are added to this event as new risks, without their reviews.</p>
        <Select
          showSearch
          optionFilterProp="label"
          placeholder="Choose the event to copy from"
          style={{ width: '100%' }}
          value={copyFrom}
          onChange={setCopyFrom}
          options={events
            .filter(event => event?._id !== eventId)
            .map(event => ({ value: event?._id as string, label: event?.name }))}
        />
      </Modal>
    </div>
  );
};

export default RiskAssessment;
