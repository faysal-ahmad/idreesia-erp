import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Table, Tag } from 'antd';

import {
  KarkunTrainingAttendanceNames,
  KarkunTrainingResult,
  KarkunTrainingResultNames,
  KarkunTrainingSessionStatusColors,
  KarkunTrainingSessionStatusNames,
  type KarkunTrainingAttendanceValue,
  type KarkunTrainingResultValue,
  type KarkunTrainingSessionStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunTrainingSessionsByPersonIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';

import { formatSessionDates } from './sessions-list';
import { HR_KARKUN_TRAINING_SESSIONS_BY_PERSON_ID } from './gql';

type SessionRow = NonNullable<
  NonNullable<HrKarkunTrainingSessionsByPersonIdQuery['hrKarkunTrainingSessionsByPersonId']>[number]
> & { _id: string };

interface Props {
  karkunId: string;
}

/** Every training session the karkun was on, newest first. */
const KarkunTraining = ({ karkunId }: Props) => {
  const { data, loading } = useQuery(HR_KARKUN_TRAINING_SESSIONS_BY_PERSON_ID, {
    variables: { personId: karkunId },
  });
  const sessions = (data?.hrKarkunTrainingSessionsByPersonId ?? []).filter(
    (row): row is SessionRow => !!row?._id
  );
  const attendeeOf = (session: SessionRow) =>
    (session.attendees ?? []).find(attendee => attendee?.personId === karkunId);

  const columns = [
    {
      title: 'Session',
      key: 'title',
      render: (_t: unknown, session: SessionRow) => (
        <Link to={paths.trainingSessionPath(session._id)}>{session.title}</Link>
      ),
    },
    {
      title: 'Dates',
      key: 'dates',
      width: 220,
      render: (_t: unknown, session: SessionRow) => formatSessionDates(session),
    },
    {
      title: 'Status',
      key: 'status',
      width: 110,
      render: (_t: unknown, session: SessionRow) => (
        <Tag color={KarkunTrainingSessionStatusColors[session.status as KarkunTrainingSessionStatusValue]}>
          {KarkunTrainingSessionStatusNames[session.status as KarkunTrainingSessionStatusValue] ??
            session.status}
        </Tag>
      ),
    },
    {
      title: 'Attendance',
      key: 'attendance',
      width: 110,
      render: (_t: unknown, session: SessionRow) => {
        const attendance = attendeeOf(session)?.attendance as KarkunTrainingAttendanceValue | undefined;
        return attendance ? KarkunTrainingAttendanceNames[attendance] : '';
      },
    },
    {
      title: 'Result',
      key: 'result',
      width: 120,
      render: (_t: unknown, session: SessionRow) => {
        const attendee = attendeeOf(session);
        const result = attendee?.result as KarkunTrainingResultValue | undefined;
        if (!result) return '';
        let color: string | undefined;
        if (result === KarkunTrainingResult.PASS) color = 'green';
        else if (result === KarkunTrainingResult.FAIL) color = 'red';
        return (
          <Tag color={color}>
            {KarkunTrainingResultNames[result]}
            {attendee?.score != null ? ` · ${attendee.score}` : ''}
          </Tag>
        );
      },
    },
  ];

  return (
    <Table
      rowKey="_id"
      size="small"
      bordered
      loading={loading}
      pagination={false}
      dataSource={sessions}
      columns={columns}
      locale={{ emptyText: 'No training sessions' }}
    />
  );
};

export default KarkunTraining;
