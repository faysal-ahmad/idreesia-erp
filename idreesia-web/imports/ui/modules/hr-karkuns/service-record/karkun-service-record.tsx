import React from 'react';
import dayjs from 'dayjs';
import { useQuery } from '@apollo/client/react';
import { Descriptions, Empty, Spin, Table, Tag } from 'antd';

import {
  KarkunTrainingAttendanceNames,
  KarkunTrainingResult,
  KarkunTrainingResultNames,
  type KarkunTrainingAttendanceValue,
  type KarkunTrainingResultValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunServiceRecordQuery } from 'meteor/idreesia-common/types/client-operations';

import { formatQmsDate } from '../common/qms/qms-display';
import { HR_KARKUN_SERVICE_RECORD } from './gql';

type ServiceRecord = NonNullable<HrKarkunServiceRecordQuery['hrKarkunServiceRecord']>;
type TeamRow = NonNullable<NonNullable<ServiceRecord['teams']>[number]>;
type SessionRow = NonNullable<
  NonNullable<NonNullable<ServiceRecord['training']>['sessions']>[number]
>;
type AttendanceFigures = NonNullable<ServiceRecord['attendance']>['allTime'];

interface AttendanceRow {
  key: string;
  period: string;
  figures?: AttendanceFigures;
}

interface Props {
  karkunId: string;
}

const formatPercent = (value?: number | null) =>
  value == null ? '-' : `${Number(value.toFixed(1))}%`;

// Duty dates come as YYYY-MM-DD.
const formatDay = (value?: string | null) => (value ? dayjs(value).format('DD MMM YYYY') : '-');

const figureColumn = (title: string, key: keyof NonNullable<AttendanceFigures>) => ({
  title,
  key,
  width: 90,
  align: 'right' as const,
  render: (_t: unknown, row: AttendanceRow) => (row.figures?.[key] as number | null) ?? 0,
});

/**
 * The karkun's service record: the teams they are on, their attendance, the training they
 * attended and a count of their quality records. Read only.
 */
const KarkunServiceRecord = ({ karkunId }: Props) => {
  const { data, loading } = useQuery(HR_KARKUN_SERVICE_RECORD, {
    variables: { personId: karkunId },
  });
  const record = data?.hrKarkunServiceRecord;

  if (loading && !record) {
    return (
      <div style={{ textAlign: 'center', padding: '24px 0' }}>
        <Spin />
      </div>
    );
  }
  if (!record) return <Empty description="The service record could not be loaded." />;

  const teams = (record.teams ?? []).filter((team): team is TeamRow => !!team?.teamId);
  const sessions = (record.training?.sessions ?? []).filter(
    (session): session is SessionRow => !!session?.sessionId
  );
  const attendanceRows: AttendanceRow[] = [
    { key: 'all', period: 'All time', figures: record.attendance?.allTime },
    { key: 'year', period: 'Last 12 months', figures: record.attendance?.lastTwelveMonths },
  ];

  return (
    <>
      <Descriptions
        column={1}
        size="small"
        labelStyle={{ width: 220 }}
        style={{ marginBottom: 16 }}
        items={[
          {
            key: 'firstDuty',
            label: 'First Duty',
            children: formatDay(record.attendance?.firstDutyDate),
          },
          {
            key: 'lastDuty',
            label: 'Last Duty',
            children: formatDay(record.attendance?.lastDutyDate),
          },
          {
            key: 'competences',
            label: 'Current Competences',
            children: record.currentCompetences ?? 0,
          },
          {
            key: 'training',
            label: 'Training Sessions',
            children: `${record.training?.sessionsAttended ?? 0} attended, ${
              record.training?.sessionsPassed ?? 0
            } passed`,
          },
          {
            key: 'inductions',
            label: 'Inductions Completed',
            children: record.inductionsCompleted ?? 0,
          },
          {
            key: 'documents',
            label: 'Documents Acknowledged',
            children: `${record.documents?.acknowledged ?? 0} of ${
              record.documents?.applicable ?? 0
            } applicable`,
          },
        ]}
      />
      <Table
        className="list-table"
        rowKey={(team: TeamRow) => team.teamId as string}
        size="small"
        bordered
        tableLayout="fixed"
        pagination={false}
        dataSource={teams}
        style={{ marginBottom: 16 }}
        locale={{ emptyText: 'Not on any team' }}
        columns={[
          {
            title: 'Team',
            key: 'team',
            render: (_t: unknown, team: TeamRow) => (
              <>
                {team.teamName}
                {team.isCoordinator ? (
                  <Tag color="blue" style={{ marginLeft: 8 }}>
                    Coordinator
                  </Tag>
                ) : null}
              </>
            ),
          },
          {
            title: 'Duty',
            key: 'duty',
            width: 200,
            render: (_t: unknown, team: TeamRow) => team.duty?.name || '-',
          },
          {
            title: 'Location',
            key: 'location',
            width: 180,
            render: (_t: unknown, team: TeamRow) => team.location?.name || '-',
          },
          {
            title: 'Shift',
            key: 'shift',
            width: 160,
            render: (_t: unknown, team: TeamRow) => team.shift?.name || '-',
          },
        ]}
      />
      <Table
        className="list-table"
        rowKey="key"
        size="small"
        bordered
        tableLayout="fixed"
        pagination={false}
        dataSource={attendanceRows}
        style={{ marginBottom: 16 }}
        columns={[
          {
            title: 'Attendance',
            key: 'period',
            render: (_t: unknown, row: AttendanceRow) => row.period,
          },
          figureColumn('Days', 'daysOnDuty'),
          figureColumn('Shifts', 'shifts'),
          figureColumn('Present', 'present'),
          figureColumn('Late', 'late'),
          figureColumn('Absent', 'absent'),
          figureColumn('Unmarked', 'unmarked'),
          {
            title: 'Reliability',
            key: 'reliabilityPercent',
            width: 100,
            align: 'right' as const,
            render: (_t: unknown, row: AttendanceRow) =>
              formatPercent(row.figures?.reliabilityPercent),
          },
        ]}
      />
      <Table
        className="list-table"
        rowKey={(session: SessionRow) => session.sessionId as string}
        size="small"
        bordered
        tableLayout="fixed"
        pagination={false}
        dataSource={sessions}
        locale={{ emptyText: 'No completed training sessions' }}
        columns={[
          {
            title: 'Training Session',
            key: 'title',
            render: (_t: unknown, session: SessionRow) => session.title,
          },
          {
            title: 'Date',
            key: 'scheduledOn',
            width: 130,
            render: (_t: unknown, session: SessionRow) => formatQmsDate(session.scheduledOn),
          },
          {
            title: 'Attendance',
            key: 'attendance',
            width: 110,
            render: (_t: unknown, session: SessionRow) =>
              KarkunTrainingAttendanceNames[session.attendance as KarkunTrainingAttendanceValue] ??
              session.attendance ??
              '',
          },
          {
            title: 'Result',
            key: 'result',
            width: 130,
            render: (_t: unknown, session: SessionRow) => {
              const result = session.result as KarkunTrainingResultValue | null | undefined;
              if (!result) return '';
              let color: string | undefined;
              if (result === KarkunTrainingResult.PASS) color = 'green';
              else if (result === KarkunTrainingResult.FAIL) color = 'red';
              return <Tag color={color}>{KarkunTrainingResultNames[result] ?? result}</Tag>;
            },
          },
        ]}
      />
    </>
  );
};

export default KarkunServiceRecord;
