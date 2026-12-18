import React from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs from 'dayjs';
import { useQuery } from '@apollo/client/react';
import {
  CheckCircleOutlined,
  DownloadOutlined,
  SyncOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Button, Card, Empty, Select, Space, Spin, Statistic, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { HrKarkunQmsDashboardQuery } from 'meteor/idreesia-common/types/client-operations';
import { downloadReport } from 'meteor/idreesia-common/utilities';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { useAllMSDuties } from '../common/hooks';
import { formatQmsDate } from '../common/qms/qms-display';
import { HR_KARKUN_QMS_DASHBOARD } from './gql';
import KarkunQmsDashboardHelp from './qms-dashboard-help';

type Dashboard = NonNullable<HrKarkunQmsDashboardQuery['hrKarkunQmsDashboard']>;
type DutyRow = NonNullable<NonNullable<Dashboard['perDuty']>[number]>;

interface Tile {
  label: string;
  value: number | null | undefined;
  // A percentage, shown with one decimal place at most.
  percent?: boolean;
  // What the number is out of, e.g. "of 120 required".
  detail?: string;
  to?: string;
}

interface TileGroup {
  key: string;
  title: string;
  tiles: Tile[];
}

// Where each alert is followed up, narrowed to the duty where the page can be. Overdue
// inductions have no list of their own: they are on each karkun's Quality tab.
const alertLinks = (dutyId: string): Record<string, string> => {
  const expiring = dutyId
    ? `${paths.expiringCompetencesPath}?dutyId=${dutyId}`
    : paths.expiringCompetencesPath;
  return {
    'competences-expired': expiring,
    'competences-expiring': expiring,
    'documents-review-due': `${paths.documentsPath}?reviewDue=true`,
    'ncr-actions-overdue': `${paths.ncrsPath}?overdue=true${dutyId ? `&dutyId=${dutyId}` : ''}`,
    'shifts-without-coordinator': paths.dutyRosterPath,
    'shifts-not-covered': paths.msDutiesPath,
    'sop-findings': paths.sopFindingsPath,
  };
};

const formatPercent = (value?: number | null) =>
  value == null ? '-' : `${Number(value.toFixed(1))}%`;

// The attendance window's dates come as YYYY-MM-DD.
const formatDay = (value?: string | null) => (value ? dayjs(value).format('DD MMM YYYY') : '');

const StatTile = ({ tile }: { tile: Tile }) => {
  const card = (
    <Card size="small" hoverable={!!tile.to} className="karkun-qms-dashboard-tile">
      <Statistic
        title={tile.label}
        value={tile.percent ? formatPercent(tile.value) : tile.value ?? 0}
      />
      {tile.detail ? <div className="karkun-qms-dashboard-tile-detail">{tile.detail}</div> : null}
    </Card>
  );
  return tile.to ? <Link to={tile.to}>{card}</Link> : card;
};

/** Quality → Dashboard: the key karkun quality figures and what needs attention now. */
const KarkunQmsDashboard = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'Dashboard']);
  usePageHelp(<KarkunQmsDashboardHelp />);
  const { allMSDuties } = useAllMSDuties();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['dutyId'],
  });
  const dutyId = String(queryParams.dutyId ?? '');
  const { data, loading, refetch } = useQuery(HR_KARKUN_QMS_DASHBOARD, {
    variables: { dutyId: dutyId || null },
    fetchPolicy: 'cache-and-network',
  });
  const dashboard = data?.hrKarkunQmsDashboard;

  const toolbar = (
    <div className="karkun-qms-dashboard-toolbar">
      <Space size={8}>
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          placeholder="Every duty"
          style={{ width: 260 }}
          value={dutyId || undefined}
          onChange={(value?: string) => setPageParams({ dutyId: value ?? '' })}
          options={(allMSDuties ?? [])
            .filter(duty => duty?._id)
            .map(duty => ({ value: duty?._id as string, label: duty?.name }))}
        />
        <Button
          icon={<DownloadOutlined />}
          onClick={() =>
            downloadReport('HrKarkunQmsDashboard', dutyId).catch(() =>
              message.error('The report could not be downloaded.', 5)
            )
          }
        >
          Excel
        </Button>
        <Button
          icon={<SyncOutlined />}
          onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
          title="Reload Data"
        />
      </Space>
      {dashboard?.asOf ? (
        <span className="karkun-qms-dashboard-as-of">As of {formatQmsDate(dashboard.asOf)}</span>
      ) : null}
    </div>
  );

  if (loading && !dashboard) {
    return (
      <div className="karkun-qms-dashboard">
        {toolbar}
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      </div>
    );
  }
  if (!dashboard) {
    return (
      <div className="karkun-qms-dashboard">
        {toolbar}
        <Empty description="The figures could not be loaded." style={{ padding: '80px 0' }} />
      </div>
    );
  }

  const { competence, training, documents, inductions, capa, attendance } = dashboard;
  const alerts = (dashboard.alerts ?? []).filter(alert => alert?.key);
  const links = alertLinks(dutyId);
  const expiringPath = dutyId
    ? `${paths.expiringCompetencesPath}?dutyId=${dutyId}`
    : paths.expiringCompetencesPath;
  const ncrsPath = (query: string) =>
    `${paths.ncrsPath}?${query}${dutyId ? `&dutyId=${dutyId}` : ''}`;
  const markedDetail = (count?: number | null) =>
    `${count ?? 0} of ${attendance?.marked ?? 0} marked shifts`;

  const groups: TileGroup[] = [
    {
      key: 'competence',
      title: 'Competence',
      tiles: [
        { label: 'Karkuns on teams', value: dashboard.activeKarkuns, to: paths.karkunsPath },
        {
          label: 'Requirements met',
          value: competence?.coveragePercent,
          percent: true,
          detail: `${competence?.met ?? 0} of ${competence?.required ?? 0} required`,
          to: paths.skillsMatrixPath,
        },
        {
          label: 'Requirements missing',
          value: competence?.missing,
          to: paths.skillsMatrixPath,
        },
        { label: 'Expiring soon', value: competence?.expiring, to: expiringPath },
        { label: 'Expired', value: competence?.expired, to: expiringPath },
      ],
    },
    {
      key: 'attendance',
      title: `Attendance, ${formatDay(attendance?.fromDate)} to ${formatDay(attendance?.toDate)}`,
      tiles: [
        {
          label: 'Present',
          value: attendance?.presentPercent,
          percent: true,
          detail: markedDetail(attendance?.present),
        },
        {
          label: 'Late',
          value: attendance?.latePercent,
          percent: true,
          detail: markedDetail(attendance?.late),
        },
        {
          label: 'Absent',
          value: attendance?.absentPercent,
          percent: true,
          detail: markedDetail(attendance?.absent),
        },
        { label: 'Karkuns with no duty', value: attendance?.karkunsWithoutDuty },
      ],
    },
    {
      key: 'training',
      title: 'Training and induction',
      tiles: [
        {
          label: 'Sessions completed this year',
          value: training?.sessionsCompleted,
          to: paths.trainingPath,
        },
        { label: 'Karkuns trained this year', value: training?.karkunsTrained },
        { label: 'Open inductions', value: inductions?.open },
        {
          label: 'Overdue inductions',
          value: inductions?.overdue,
          detail: 'Open more than 30 days',
        },
      ],
    },
    {
      key: 'documents',
      title: 'Documents and corrective actions',
      tiles: [
        {
          label: 'Documents acknowledged',
          value: documents?.acknowledgementPercent,
          percent: true,
          detail: `${documents?.acknowledged ?? 0} of ${documents?.audience ?? 0} needed, across ${
            documents?.active ?? 0
          } documents`,
          to: paths.documentsPath,
        },
        {
          label: 'Documents due for review',
          value: documents?.reviewDue,
          to: `${paths.documentsPath}?reviewDue=true`,
        },
        { label: 'Open NCRs', value: capa?.openNcrs, to: ncrsPath('status=open-all') },
        {
          label: 'Overdue actions',
          value: capa?.overdueActions,
          to: ncrsPath('overdue=true'),
        },
        {
          label: 'NCRs awaiting closure',
          value: capa?.awaitingClosure,
          to: ncrsPath('status=verified'),
        },
      ],
    },
  ];

  const dutyRows = (dashboard.perDuty ?? []).filter((row): row is DutyRow => !!row?.dutyId);
  const numberColumn = (title: string, key: keyof DutyRow, width = 90) => ({
    title,
    key,
    width,
    align: 'right' as const,
    className: 'karkun-qms-dashboard-number',
    render: (_t: unknown, row: DutyRow) => (row[key] as number | null) ?? 0,
  });
  const percentColumn = (title: string, render: (row: DutyRow) => number | null | undefined) => ({
    title,
    key: title,
    width: 90,
    align: 'right' as const,
    className: 'karkun-qms-dashboard-number',
    render: (_t: unknown, row: DutyRow) => formatPercent(render(row)),
  });

  return (
    <div className="karkun-qms-dashboard">
      {toolbar}
      <div className="karkun-qms-dashboard-content">
        <section className="karkun-qms-dashboard-section">
          <h3 className="karkun-qms-dashboard-heading">Needs attention</h3>
          {alerts.length ? (
            <ul className="karkun-qms-dashboard-alerts">
              {alerts.map(alert => {
                const to = links[alert?.key as string];
                return (
                  <li key={alert?.key}>
                    <WarningOutlined className="karkun-qms-dashboard-alert-icon" aria-label="Warning" />
                    <span>{alert?.message}</span>
                    {to ? <Link to={to}>View</Link> : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="karkun-qms-dashboard-all-clear">
              <CheckCircleOutlined className="karkun-qms-dashboard-ok-icon" aria-label="All clear" />
              Nothing needs attention.
            </div>
          )}
        </section>

        {groups.map(group => (
          <section key={group.key} className="karkun-qms-dashboard-section">
            <h3 className="karkun-qms-dashboard-heading">{group.title}</h3>
            <div className="karkun-qms-dashboard-tiles">
              {group.tiles.map(tile => (
                <StatTile key={tile.label} tile={tile} />
              ))}
            </div>
          </section>
        ))}

        <section className="karkun-qms-dashboard-section">
          <h3 className="karkun-qms-dashboard-heading">By duty</h3>
          <Table
            className="list-table"
            rowKey="dutyId"
            size="small"
            bordered
            pagination={false}
            dataSource={dutyRows}
            locale={{ emptyText: 'No duty has karkuns on its teams yet.' }}
            columns={[
              {
                title: 'Duty',
                key: 'duty',
                render: (_t: unknown, row: DutyRow) => row.duty?.name ?? row.dutyId,
              },
              numberColumn('Karkuns', 'karkuns'),
              numberColumn('Required', 'required'),
              numberColumn('Met', 'met'),
              percentColumn('Met %', row => row.coveragePercent),
              numberColumn('Missing', 'missing'),
              numberColumn('Expiring', 'expiring'),
              numberColumn('Expired', 'expired'),
              percentColumn('Present %', row => row.attendance?.presentPercent),
              percentColumn('Late %', row => row.attendance?.latePercent),
              percentColumn('Absent %', row => row.attendance?.absentPercent),
            ]}
          />
        </section>
      </div>
    </div>
  );
};

export default KarkunQmsDashboard;
