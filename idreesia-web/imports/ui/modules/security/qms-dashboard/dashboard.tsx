import React from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import {
  CheckCircleOutlined,
  DownloadOutlined,
  SyncOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Button, Card, DatePicker, Empty, Select, Space, Spin, Statistic, Table, Tooltip } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { SecurityQmsDashboardQuery } from 'meteor/idreesia-common/types/client-operations';
import { downloadReport } from 'meteor/idreesia-common/utilities';
import { ALL_SECURITY_EVENTS } from '/imports/ui/modules/security/events/gql';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import { formatIncidentDate, useSecurityIncidentAccess } from '../incidents/incident-display';
import { SECURITY_QMS_DASHBOARD } from './gql';
import SecurityQmsSettingsButton from './qms-settings';
import SecurityQmsDashboardHelp from './dashboard-help';

type Dashboard = NonNullable<SecurityQmsDashboardQuery['securityQmsDashboard']>;
type Figures = NonNullable<Dashboard['incidents']>;
type CountRow = NonNullable<NonNullable<Figures['byCategory']>[number]>;
type OwnerRow = NonNullable<NonNullable<Dashboard['actionsByOwner']>[number]>;
type PersonRow = NonNullable<NonNullable<Dashboard['repeatPeople']>[number]>;

interface Tile {
  label: string;
  value: number | string | null | undefined;
  detail?: string;
  to?: string;
}

const DATE_PARAM = 'YYYY-MM-DD';
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// One hue, light to dark (antd blue); no incidents is neutral grey.
const HEAT_STEPS = ['#bae0ff', '#91caff', '#4096ff', '#0958d9', '#002c8c'];
const HEAT_NONE = '#f2f4f7';

// Where each alert is followed up.
const ALERT_LINKS: Record<string, string> = {
  'actions-overdue': `${paths.incidentsPath}?overdue=true`,
  'restrictions-ending': paths.restrictionsPath,
  'risks-review-overdue': `${paths.risksPath}?reviewOverdue=true`,
  'inspections-failed': `${paths.inspectionsPath}?status=all&failed=true`,
  'drills-due': paths.drillsPath,
};

const toVariable = (value: string, end = false) => {
  if (!value) return null;
  const date = dayjs(value, DATE_PARAM);
  return String((end ? date.endOf('day') : date.startOf('day')).valueOf());
};

const formatHours = (value?: number | null) => {
  if (value == null) return '-';
  return value < 48 ? `${value} h` : `${Math.round((value / 24) * 10) / 10} days`;
};

const StatTile = ({ tile }: { tile: Tile }) => {
  const card = (
    <Card size="small" hoverable={!!tile.to} className="security-qms-dashboard-tile">
      <Statistic title={tile.label} value={tile.value ?? 0} />
      {tile.detail ? <div className="security-qms-dashboard-tile-detail">{tile.detail}</div> : null}
    </Card>
  );
  return tile.to ? <Link to={tile.to}>{card}</Link> : card;
};

/** A count per name, with a bar showing its share of the largest. */
const CountCard = ({ title, rows }: { title: string; rows: CountRow[] }) => {
  const max = Math.max(1, ...rows.map(row => row.count ?? 0));
  return (
    <Card size="small" title={title} className="security-qms-dashboard-card">
      {rows.length ? (
        <table className="security-qms-dashboard-counts">
          <tbody>
            {rows.map(row => (
              <tr key={row.key ?? row.label ?? ''}>
                <td className="security-qms-dashboard-count-label">{row.label}</td>
                <td className="security-qms-dashboard-count-bar">
                  <span style={{ width: `${((row.count ?? 0) / max) * 100}%` }} />
                </td>
                <td className="security-qms-dashboard-count-value">{row.count}</td>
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

const MonthlyTrend = ({ months }: { months: NonNullable<Figures['monthly']> }) => {
  const rows = months.filter(row => row?.month);
  const max = Math.max(1, ...rows.map(row => row?.reported ?? 0));
  return (
    <Card size="small" title="Incidents by month" className="security-qms-dashboard-card">
      <div className="security-qms-dashboard-months">
        {rows.map(row => {
          const label = dayjs(`${row?.month}-01`).format('MMM YY');
          return (
            <div key={row?.month}>
              <Tooltip title={`${label}: ${row?.reported ?? 0} reported, ${row?.closed ?? 0} closed`}>
                <div className="security-qms-dashboard-month-bar">
                  <span style={{ height: `${((row?.reported ?? 0) / max) * 100}%` }} />
                </div>
              </Tooltip>
              <div className="security-qms-dashboard-month-label">{label}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const HeatMap = ({ cells }: { cells: NonNullable<Figures['heatmap']> }) => {
  const counts = new Map(cells.map(cell => [`${cell?.day}-${cell?.hour}`, cell?.count ?? 0]));
  const max = Math.max(1, ...cells.map(cell => cell?.count ?? 0));
  const colorOf = (count: number) =>
    count ? HEAT_STEPS[Math.max(0, Math.ceil((count / max) * HEAT_STEPS.length) - 1)] : HEAT_NONE;
  const hours = Array.from({ length: 24 }, (_v, hour) => hour);
  return (
    <Card size="small" title="When incidents happen" className="security-qms-dashboard-card">
      <div className="security-qms-dashboard-heatmap">
        <span />
        {hours.map(hour => (
          <span key={hour} className="security-qms-dashboard-heat-hour">
            {hour % 3 === 0 ? String(hour).padStart(2, '0') : ''}
          </span>
        ))}
        {WEEKDAYS.map((day, dayIndex) => (
          <React.Fragment key={day}>
            <span className="security-qms-dashboard-heat-day">{day}</span>
            {hours.map(hour => {
              const count = counts.get(`${dayIndex}-${hour}`) ?? 0;
              return (
                <Tooltip
                  key={hour}
                  title={`${day} ${String(hour).padStart(2, '0')}:00–${String(hour).padStart(2, '0')}:59: ${count} ${
                    count === 1 ? 'incident' : 'incidents'
                  }`}
                >
                  <span className="security-qms-dashboard-heat-cell" style={{ background: colorOf(count) }} />
                </Tooltip>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="security-qms-dashboard-heat-scale">
        <span style={{ background: HEAT_NONE }} /> None
        <span style={{ background: HEAT_STEPS[0] }} /> Few
        {HEAT_STEPS.slice(1, -1).map(color => (
          <span key={color} style={{ background: color }} />
        ))}
        <span style={{ background: HEAT_STEPS[HEAT_STEPS.length - 1] }} /> Most ({max})
      </div>
    </Card>
  );
};

/** Incidents & Quality → Dashboard: the figures for a period, and what needs attention now. */
const SecurityQmsDashboard = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['Security', 'Incidents & Quality', 'Dashboard']);
  usePageHelp(<SecurityQmsDashboardHelp />);
  const { canManageSetup } = useSecurityIncidentAccess();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['from', 'to', 'eventId'],
  });
  const from = String(queryParams.from ?? '');
  const to = String(queryParams.to ?? '');
  const eventId = String(queryParams.eventId ?? '');
  const { data: eventsData } = useQuery(ALL_SECURITY_EVENTS);
  const variables = {
    dateFrom: toVariable(from),
    dateTo: toVariable(to, true),
    eventId: eventId || null,
  };
  const { data, loading, refetch } = useQuery(SECURITY_QMS_DASHBOARD, {
    variables,
    fetchPolicy: 'cache-and-network',
  });
  const dashboard = data?.securityQmsDashboard;
  const events = [...(eventsData?.allSecurityEvents ?? [])]
    .filter(event => event?._id)
    .sort((a, b) => Number(b?.eventDate ?? 0) - Number(a?.eventDate ?? 0));

  const toolbar = (
    <div className="security-qms-dashboard-toolbar">
      <Space size={8} wrap>
        <DatePicker.RangePicker
          format="DD MMM YYYY"
          allowEmpty={[true, true]}
          placeholder={['Last 12 months', 'Today']}
          value={[from ? dayjs(from, DATE_PARAM) : null, to ? dayjs(to, DATE_PARAM) : null]}
          onChange={(dates: [Dayjs | null, Dayjs | null] | null) =>
            setPageParams({
              from: dates?.[0] ? dates[0].format(DATE_PARAM) : '',
              to: dates?.[1] ? dates[1].format(DATE_PARAM) : '',
            })
          }
        />
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          placeholder="Every event"
          style={{ width: 240 }}
          value={eventId || undefined}
          onChange={(value?: string) => setPageParams({ eventId: value ?? '' })}
          options={events.map(event => ({ value: event?._id as string, label: event?.name }))}
        />
        <Button
          icon={<DownloadOutlined />}
          onClick={() =>
            downloadReport(
              'SecurityQmsDashboard',
              [variables.dateFrom ?? '', variables.dateTo ?? '', eventId].join(',')
            ).catch(() => message.error('The report could not be downloaded.', 5))
          }
        >
          Excel
        </Button>
        <Button
          icon={<SyncOutlined />}
          onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
          title="Reload Data"
        />
        {canManageSetup ? <SecurityQmsSettingsButton /> : null}
      </Space>
      {dashboard ? (
        <span className="security-qms-dashboard-muted">
          {formatIncidentDate(dashboard.dateFrom)} to {formatIncidentDate(dashboard.dateTo)}
        </span>
      ) : null}
    </div>
  );

  if (loading && !dashboard) {
    return (
      <div className="security-qms-dashboard">
        {toolbar}
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      </div>
    );
  }
  if (!dashboard) {
    return (
      <div className="security-qms-dashboard">
        {toolbar}
        <Empty description="The figures could not be loaded." style={{ padding: '80px 0' }} />
      </div>
    );
  }

  const { incidents, risks, inspections } = dashboard;
  const alerts = (dashboard.alerts ?? []).filter(alert => alert?.key);
  const eventQuery = eventId ? `&eventId=${eventId}` : '';
  const owners = (dashboard.actionsByOwner ?? []).filter((row): row is OwnerRow => !!row);
  const people = (dashboard.repeatPeople ?? []).filter((row): row is PersonRow => !!row?.personId);
  const rowsOf = (rows?: Array<CountRow | null> | null) => (rows ?? []).filter((row): row is CountRow => !!row);

  const incidentTiles: Tile[] = incidents
    ? [
        { label: 'Incidents', value: incidents.total, to: `${paths.incidentsPath}?status=all${eventQuery}` },
        { label: 'Open', value: incidents.open, to: `${paths.incidentsPath}?status=open-all${eventQuery}` },
        { label: 'Closed', value: incidents.closed },
        { label: 'Cancelled', value: incidents.cancelled },
        {
          label: 'Mean time to take up',
          value: formatHours(incidents.meanHoursToAcknowledge),
          detail: 'Reported to investigation or actions',
        },
        {
          label: 'Mean time to close',
          value: formatHours(incidents.meanHoursToClose),
          detail: 'Reported to closed',
        },
      ]
    : [];
  const qmsTiles: Tile[] = [
    ...(risks
      ? [
          { label: 'Active risks', value: risks.active, to: paths.risksPath },
          {
            label: 'Risks overdue for review',
            value: risks.reviewOverdue,
            to: `${paths.risksPath}?reviewOverdue=true`,
          },
          ...rowsOf(risks.byLevel)
            .filter(row => row.key === 'high' || row.key === 'critical')
            .map(row => ({ label: `${row.label} risks`, value: row.count, to: `${paths.risksPath}?level=${row.key}` })),
        ]
      : []),
    ...(inspections
      ? [
          { label: 'Inspections completed', value: inspections.completed, to: paths.inspectionsPath },
          {
            label: 'With failed findings',
            value: inspections.withFailures,
            to: `${paths.inspectionsPath}?status=all&failed=true`,
          },
          { label: 'Drills held', value: inspections.drills, to: paths.drillsPath },
        ]
      : []),
  ];

  return (
    <div className="security-qms-dashboard">
      {toolbar}
      <div className="security-qms-dashboard-content">
        <section className="security-qms-dashboard-section">
          <h3 className="security-qms-dashboard-heading">Needs attention</h3>
          {alerts.length ? (
            <ul className="security-qms-dashboard-alerts">
              {alerts.map(alert => {
                const link = ALERT_LINKS[alert?.key as string];
                return (
                  <li key={alert?.key}>
                    <WarningOutlined className="security-qms-dashboard-alert-icon" aria-label="Warning" />
                    <span>{alert?.message}</span>
                    {link ? <Link to={link}>View</Link> : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="security-qms-dashboard-all-clear">
              <CheckCircleOutlined className="security-qms-dashboard-ok-icon" aria-label="All clear" />
              Nothing needs attention.
            </div>
          )}
        </section>

        {incidents ? (
          <>
            <section className="security-qms-dashboard-section">
              <h3 className="security-qms-dashboard-heading">Incidents</h3>
              <div className="security-qms-dashboard-tiles">
                {incidentTiles.map(tile => (
                  <StatTile key={tile.label} tile={tile} />
                ))}
              </div>
            </section>

            <section className="security-qms-dashboard-section security-qms-dashboard-grid">
              <MonthlyTrend months={(incidents.monthly ?? []).filter(Boolean) as NonNullable<Figures['monthly']>} />
              <HeatMap cells={(incidents.heatmap ?? []).filter(Boolean) as NonNullable<Figures['heatmap']>} />
            </section>

            <section className="security-qms-dashboard-section security-qms-dashboard-grid">
              <CountCard title="By category" rows={rowsOf(incidents.byCategory)} />
              <CountCard title="By severity" rows={rowsOf(incidents.bySeverity)} />
              <CountCard title="By area" rows={rowsOf(incidents.byArea)} />
              <CountCard title="By booth" rows={rowsOf(incidents.byBooth)} />
            </section>

            <section className="security-qms-dashboard-section security-qms-dashboard-grid">
              <Card size="small" title="Corrective actions by owner" className="security-qms-dashboard-card">
                <Table
                  rowKey={(row: OwnerRow) => row.personId ?? 'none'}
                  size="small"
                  pagination={false}
                  dataSource={owners}
                  locale={{ emptyText: 'No open actions.' }}
                  columns={[
                    { title: 'Owner', key: 'name', render: (_t: unknown, row: OwnerRow) => row.name },
                    {
                      title: 'Open',
                      key: 'open',
                      width: 70,
                      align: 'right' as const,
                      className: 'security-qms-dashboard-number',
                      render: (_t: unknown, row: OwnerRow) => row.open,
                    },
                    {
                      title: 'Overdue',
                      key: 'overdue',
                      width: 80,
                      align: 'right' as const,
                      className: 'security-qms-dashboard-number',
                      render: (_t: unknown, row: OwnerRow) => row.overdue,
                    },
                  ]}
                />
              </Card>
              <Card size="small" title="People in more than one incident" className="security-qms-dashboard-card">
                <Table
                  rowKey="personId"
                  size="small"
                  pagination={false}
                  dataSource={people}
                  locale={{ emptyText: 'Nobody is named in more than one incident.' }}
                  columns={[
                    {
                      title: 'Person',
                      key: 'name',
                      render: (_t: unknown, row: PersonRow) => (
                        <Link to={`${paths.incidentsPath}?status=all&personId=${row.personId}`}>{row.name}</Link>
                      ),
                    },
                    {
                      title: 'Incidents',
                      key: 'count',
                      width: 90,
                      align: 'right' as const,
                      className: 'security-qms-dashboard-number',
                      render: (_t: unknown, row: PersonRow) => row.count,
                    },
                  ]}
                />
              </Card>
            </section>
          </>
        ) : null}

        {qmsTiles.length ? (
          <section className="security-qms-dashboard-section">
            <h3 className="security-qms-dashboard-heading">Risks, inspections and drills</h3>
            <div className="security-qms-dashboard-tiles">
              {qmsTiles.map(tile => (
                <StatTile key={tile.label} tile={tile} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
};

export default SecurityQmsDashboard;
