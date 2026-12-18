import React from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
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
import type { QmsDashboardQuery } from 'meteor/idreesia-common/types/client-operations';
import { downloadReport } from 'meteor/idreesia-common/utilities';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { useAllJobs } from '../common/hooks';
import { formatQmsDate } from '../common/qms/qms-display';
import { QMS_DASHBOARD } from './gql';
import QmsDashboardHelp from './qms-dashboard-help';

type Dashboard = NonNullable<QmsDashboardQuery['qmsDashboard']>;
type JobRow = NonNullable<NonNullable<Dashboard['perJob']>[number]>;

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

// Where each alert is followed up.
const ALERT_LINKS: Record<string, string> = {
  'competences-expired': paths.expiringCompetencesPath,
  'competences-expiring': paths.expiringCompetencesPath,
  'documents-review-due': `${paths.hrDocumentsPath}?reviewDue=true`,
  'ncr-actions-overdue': `${paths.ncrsPath}?overdue=true`,
  'training-effectiveness-due': `${paths.trainingPath}?effectivenessDue=true`,
  'probation-without-appraisal': `${paths.employeesPath}?status=probation-ending-without-appraisal`,
  'sop-findings': paths.sopFindingsPath,
};

const formatPercent = (value?: number | null) =>
  value == null ? '-' : `${Number(value.toFixed(1))}%`;

const StatTile = ({ tile }: { tile: Tile }) => {
  const card = (
    <Card size="small" hoverable={!!tile.to} className="qms-dashboard-tile">
      <Statistic
        title={tile.label}
        value={tile.percent ? formatPercent(tile.value) : tile.value ?? 0}
      />
      {tile.detail ? <div className="qms-dashboard-tile-detail">{tile.detail}</div> : null}
    </Card>
  );
  return tile.to ? <Link to={tile.to}>{card}</Link> : card;
};

/**
 * Quality → Dashboard: the key quality figures and what needs attention now.
 * The alerts are the same ones the daily job sends to the alerts committee.
 */
const QmsDashboard = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Employees', 'Quality', 'Dashboard']);
  usePageHelp(<QmsDashboardHelp />);
  const { allJobs } = useAllJobs();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['jobId'],
  });
  const jobId = String(queryParams.jobId ?? '');
  const { data, loading, refetch } = useQuery(QMS_DASHBOARD, {
    variables: { jobId: jobId || null },
    fetchPolicy: 'cache-and-network',
  });
  const dashboard = data?.qmsDashboard;

  const toolbar = (
    <div className="qms-dashboard-toolbar">
      <Space size={8}>
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          placeholder="Every job"
          style={{ width: 260 }}
          value={jobId || undefined}
          onChange={(value?: string) => setPageParams({ jobId: value ?? '' })}
          options={(allJobs ?? [])
            .filter(job => job?._id)
            .map(job => ({ value: job?._id as string, label: job?.name }))}
        />
        <Button
          icon={<DownloadOutlined />}
          onClick={() =>
            downloadReport('HrQmsDashboard', jobId).catch(() =>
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
        <span className="qms-dashboard-as-of">As of {formatQmsDate(dashboard.asOf)}</span>
      ) : null}
    </div>
  );

  if (loading && !dashboard) {
    return (
      <div className="qms-dashboard">
        {toolbar}
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      </div>
    );
  }
  if (!dashboard) {
    return (
      <div className="qms-dashboard">
        {toolbar}
        <Empty description="The figures could not be loaded." style={{ padding: '80px 0' }} />
      </div>
    );
  }

  const { competence, training, appraisals, documents, capa, people } = dashboard;
  const alerts = (dashboard.alerts ?? []).filter(alert => alert?.key);

  const groups: TileGroup[] = [
    {
      key: 'competence',
      title: 'Competence',
      tiles: [
        { label: 'Employees', value: dashboard.headcount, to: paths.employeesPath },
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
        {
          label: 'Expiring soon',
          value: competence?.expiring,
          to: paths.expiringCompetencesPath,
        },
        { label: 'Expired', value: competence?.expired, to: paths.expiringCompetencesPath },
      ],
    },
    {
      key: 'training',
      title: 'Training and appraisals',
      tiles: [
        {
          label: 'Sessions completed this year',
          value: training?.sessionsCompleted,
          to: paths.trainingPath,
        },
        { label: 'People trained this year', value: training?.peopleTrained },
        {
          label: 'Effectiveness checks due',
          value: training?.effectivenessDue,
          to: `${paths.trainingPath}?effectivenessDue=true`,
        },
        {
          label: 'Appraised in the last 12 months',
          value: appraisals?.coveragePercent,
          percent: true,
          detail: `${appraisals?.appraised ?? 0} employees`,
          to: paths.appraisalsPath,
        },
        {
          label: 'Probation ending, no appraisal',
          value: appraisals?.probationWithoutAppraisal,
          to: `${paths.employeesPath}?status=probation-ending-without-appraisal`,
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
          to: paths.hrDocumentsPath,
        },
        {
          label: 'Documents due for review',
          value: documents?.reviewDue,
          to: `${paths.hrDocumentsPath}?reviewDue=true`,
        },
        { label: 'Open NCRs', value: capa?.openNcrs, to: paths.ncrsPath },
        {
          label: 'Overdue actions',
          value: capa?.overdueActions,
          to: `${paths.ncrsPath}?overdue=true`,
        },
        {
          label: 'NCRs awaiting closure',
          value: capa?.awaitingClosure,
          to: `${paths.ncrsPath}?status=verified`,
        },
      ],
    },
    {
      key: 'people',
      title: 'People, last 12 months',
      tiles: [
        { label: 'Exits', value: people?.exits },
        { label: 'Turnover', value: people?.turnoverPercent, percent: true },
        {
          label: 'Probation pass rate',
          value: people?.probationPassPercent,
          percent: true,
          detail: `${people?.probationConfirmed ?? 0} confirmed, ${people?.probationExited ?? 0} left`,
        },
      ],
    },
  ];

  const jobRows = (dashboard.perJob ?? []).filter((row): row is JobRow => !!row?.jobId);
  const numberColumn = (title: string, key: keyof JobRow, width = 110) => ({
    title,
    key,
    width,
    align: 'right' as const,
    className: 'qms-dashboard-number',
    render: (_t: unknown, row: JobRow) => (row[key] as number | null) ?? 0,
  });

  return (
    <div className="qms-dashboard">
      {toolbar}
      <div className="qms-dashboard-content">
        <section className="qms-dashboard-section">
          <h3 className="qms-dashboard-heading">Needs attention</h3>
          {alerts.length ? (
            <ul className="qms-dashboard-alerts">
              {alerts.map(alert => {
                const to = ALERT_LINKS[alert?.key as string];
                return (
                  <li key={alert?.key}>
                    <WarningOutlined className="qms-dashboard-alert-icon" aria-label="Warning" />
                    <span>{alert?.message}</span>
                    {to ? <Link to={to}>View</Link> : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="qms-dashboard-all-clear">
              <CheckCircleOutlined className="qms-dashboard-ok-icon" aria-label="All clear" />
              Nothing needs attention.
            </div>
          )}
        </section>

        {groups.map(group => (
          <section key={group.key} className="qms-dashboard-section">
            <h3 className="qms-dashboard-heading">{group.title}</h3>
            <div className="qms-dashboard-tiles">
              {group.tiles.map(tile => (
                <StatTile key={tile.label} tile={tile} />
              ))}
            </div>
          </section>
        ))}

        <section className="qms-dashboard-section">
          <h3 className="qms-dashboard-heading">Competence by job</h3>
          <Table
            className="list-table"
            rowKey="jobId"
            size="small"
            bordered
            pagination={false}
            dataSource={jobRows}
            locale={{ emptyText: 'No job has competence requirements yet.' }}
            columns={[
              {
                title: 'Job',
                key: 'job',
                render: (_t: unknown, row: JobRow) => row.job?.name ?? row.jobId,
              },
              numberColumn('Employees', 'employees'),
              numberColumn('Required', 'required'),
              numberColumn('Met', 'met'),
              {
                title: 'Met %',
                key: 'coveragePercent',
                width: 110,
                align: 'right' as const,
                className: 'qms-dashboard-number',
                render: (_t: unknown, row: JobRow) => formatPercent(row.coveragePercent),
              },
              numberColumn('Missing', 'missing'),
              numberColumn('Expired', 'expired'),
            ]}
          />
        </section>
      </div>
    </div>
  );
};

export default QmsDashboard;
