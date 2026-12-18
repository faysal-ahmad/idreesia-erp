import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { DownloadOutlined, LockOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Input, Select, Space, Spin, Statistic, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { SecurityEventIncidentReportQuery } from 'meteor/idreesia-common/types/client-operations';
import { downloadReport } from 'meteor/idreesia-common/utilities';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks/use-user-name-map';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import {
  IncidentSeverityTag,
  IncidentStatusTag,
  formatIncidentDateTime,
  incidentPlace,
  useSecurityIncidentAccess,
} from '../incidents/incident-display';
import { SECURITY_EVENT_INCIDENT_REPORT, UPDATE_SECURITY_EVENT_LESSONS_LEARNED } from './gql';
import EventIncidentReportHelp from './report-help';

type Report = NonNullable<SecurityEventIncidentReportQuery['securityEventIncidentReport']>;
type CountRow = NonNullable<NonNullable<Report['byCategory']>[number]>;
type IncidentRow = NonNullable<NonNullable<Report['incidents']>[number]>;

const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

/** A count with a bar showing its share of the largest one. */
const CountTable = ({ title, rows }: { title: string; rows: CountRow[] }) => {
  const max = Math.max(1, ...rows.map(row => row.count ?? 0));
  return (
    <Card size="small" title={title} className="event-incident-report-card">
      {rows.length ? (
        <table className="event-incident-report-counts">
          <tbody>
            {rows.map(row => (
              <tr key={row.key ?? row.label ?? ''}>
                <td className="event-incident-report-count-label">{row.label}</td>
                <td className="event-incident-report-count-bar">
                  <span style={{ width: `${((row.count ?? 0) / max) * 100}%` }} />
                </td>
                <td className="event-incident-report-count-value">{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="None" />
      )}
    </Card>
  );
};

/** Incidents & Quality → Event Incident Report: one event's incidents in figures. */
const EventIncidentReport = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Event Incident Report']);
  usePageHelp(<EventIncidentReportHelp />);
  const { canManage } = useSecurityIncidentAccess();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['eventId'],
  });
  const eventId = String(queryParams.eventId ?? '');
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);
  const { data, loading, refetch } = useQuery(SECURITY_EVENT_INCIDENT_REPORT, {
    variables: { eventId },
    skip: !eventId,
    fetchPolicy: 'cache-and-network',
  });
  const [saveLessons, { loading: savingLessons }] = useMutation(UPDATE_SECURITY_EVENT_LESSONS_LEARNED);
  const report = eventId ? data?.securityEventIncidentReport : null;
  const [lessons, setLessons] = useState('');
  useEffect(() => setLessons(report?.lessonsLearned ?? ''), [report?.eventId, report?.lessonsLearned]);
  const userNames = useUserNameMap([report?.lessonsUpdatedBy]);

  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));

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
          icon={<DownloadOutlined />}
          disabled={!eventId}
          onClick={() =>
            downloadReport('SecurityEventIncidentReport', eventId).catch(() =>
              message.error('The report could not be downloaded.', 5)
            )
          }
        >
          Excel
        </Button>
        <Button
          icon={<SyncOutlined />}
          disabled={!eventId}
          onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
          title="Reload Data"
        />
      </Space>
    </div>
  );

  if (!eventId) {
    return (
      <div className="event-incident-report">
        {toolbar}
        <Empty description="Choose an event to see its incidents." style={{ padding: '80px 0' }} />
      </div>
    );
  }
  if (loading && !report) {
    return (
      <div className="event-incident-report">
        {toolbar}
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      </div>
    );
  }
  if (!report) {
    return (
      <div className="event-incident-report">
        {toolbar}
        <Empty description="The report could not be loaded." style={{ padding: '80px 0' }} />
      </div>
    );
  }

  const count = (rows?: Array<CountRow | null> | null) =>
    (rows ?? []).filter((row): row is CountRow => !!row);
  const hours = (report.byHour ?? []).filter(row => row != null);
  const maxHour = Math.max(1, ...hours.map(row => row?.count ?? 0));
  const incidents = (report.incidents ?? []).filter((row): row is IncidentRow => !!row?._id);
  const listPath = `${paths.incidentsPath}?eventId=${eventId}&status=all`;

  const tiles = [
    { label: 'Incidents', value: report.total, to: listPath },
    { label: 'Open', value: report.open },
    { label: 'Closed', value: report.closed },
    { label: 'Cancelled', value: report.cancelled },
    {
      label: 'Average hours to close',
      value: report.averageHoursToClose == null ? '-' : report.averageHoursToClose,
    },
  ];

  const handleSaveLessons = async () => {
    try {
      await saveLessons({ variables: { eventId, lessonsLearned: lessons || null } });
      message.success('Lessons learned saved', 2);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <div className="event-incident-report">
      {toolbar}

      <div className="event-incident-report-tiles">
        {tiles.map(tile => {
          const card = (
            <Card size="small" hoverable={!!tile.to} className="event-incident-report-tile">
              <Statistic title={tile.label} value={tile.value ?? 0} />
            </Card>
          );
          return tile.to ? (
            <Link key={tile.label} to={tile.to}>
              {card}
            </Link>
          ) : (
            <div key={tile.label}>{card}</div>
          );
        })}
      </div>

      <div className="event-incident-report-grid">
        <CountTable title="By category" rows={count(report.byCategory)} />
        <CountTable title="By severity" rows={count(report.bySeverity)} />
        <CountTable title="By area" rows={count(report.byArea)} />
        <CountTable title="By booth" rows={count(report.byBooth)} />
      </div>

      <Card size="small" title="By hour of the day" className="event-incident-report-section">
        <div className="event-incident-report-hours">
          {hours.map(row => (
            <div
              key={row?.hour}
              className="event-incident-report-hour"
              title={`${hourLabel(row?.hour ?? 0)}: ${row?.count ?? 0}`}
            >
              <div className="event-incident-report-hour-bar">
                <span style={{ height: `${((row?.count ?? 0) / maxHour) * 100}%` }} />
              </div>
              <div className="event-incident-report-hour-label">{row?.hour}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card size="small" title={`Incidents (${incidents.length})`} className="event-incident-report-section">
        <Table
          rowKey="_id"
          size="small"
          bordered
          pagination={false}
          dataSource={incidents}
          locale={{ emptyText: 'No incidents at this event.' }}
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
              title: 'Category',
              key: 'category',
              width: 160,
              render: (_t: unknown, row: IncidentRow) => row.category?.name ?? '-',
            },
            {
              title: 'Where',
              key: 'where',
              width: 180,
              render: (_t: unknown, row: IncidentRow) => incidentPlace(row) || '-',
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
      </Card>

      <Card size="small" title="Lessons learned" className="event-incident-report-section">
        {canManage ? (
          <>
            <Input.TextArea
              rows={5}
              value={lessons}
              onChange={event => setLessons(event.target.value)}
              placeholder="What went well, what didn't, and what to do differently next time"
            />
            <Space style={{ marginTop: 8, width: '100%', justifyContent: 'space-between' }}>
              <span className="event-incident-report-muted">
                {report.lessonsUpdatedAt
                  ? `Last saved ${formatIncidentDateTime(report.lessonsUpdatedAt)}${
                      report.lessonsUpdatedBy && userNames[report.lessonsUpdatedBy]
                        ? ` by ${userNames[report.lessonsUpdatedBy]}`
                        : ''
                    }`
                  : ''}
              </span>
              <Button
                type="primary"
                loading={savingLessons}
                disabled={lessons === (report.lessonsLearned ?? '')}
                onClick={handleSaveLessons}
              >
                Save
              </Button>
            </Space>
          </>
        ) : (
          <div style={{ whiteSpace: 'pre-wrap' }}>
            {report.lessonsLearned || <span className="event-incident-report-muted">None recorded.</span>}
          </div>
        )}
      </Card>
    </div>
  );
};

export default EventIncidentReport;
