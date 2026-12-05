import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Table, Tag } from 'antd';

import {
  TrainingAttendanceNames,
  TrainingResult,
  TrainingResultNames,
  TrainingSessionStatusColors,
  TrainingSessionStatusNames,
  type TrainingAttendanceValue,
  type TrainingResultValue,
  type TrainingSessionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { TrainingSessionsByPersonIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

import { formatSessionDates } from './sessions-list';
import { TRAINING_SESSIONS_BY_PERSON_ID } from './gql';

type SessionRow = NonNullable<
  NonNullable<TrainingSessionsByPersonIdQuery['trainingSessionsByPersonId']>[number]
> & { _id: string };

interface Props {
  employeeId: string;
}

/** Every training session the employee was on, newest first. */
const EmployeeTraining = ({ employeeId }: Props) => {
  const { data, loading } = useQuery(TRAINING_SESSIONS_BY_PERSON_ID, {
    variables: { personId: employeeId },
  });
  const sessions = (data?.trainingSessionsByPersonId ?? []).filter(
    (row): row is SessionRow => !!row?._id
  );
  const attendeeOf = (session: SessionRow) =>
    (session.attendees ?? []).find(attendee => attendee?.personId === employeeId);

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
        <Tag color={TrainingSessionStatusColors[session.status as TrainingSessionStatusValue]}>
          {TrainingSessionStatusNames[session.status as TrainingSessionStatusValue] ??
            session.status}
        </Tag>
      ),
    },
    {
      title: 'Attendance',
      key: 'attendance',
      width: 110,
      render: (_t: unknown, session: SessionRow) => {
        const attendance = attendeeOf(session)?.attendance as TrainingAttendanceValue | undefined;
        return attendance ? TrainingAttendanceNames[attendance] : '';
      },
    },
    {
      title: 'Result',
      key: 'result',
      width: 120,
      render: (_t: unknown, session: SessionRow) => {
        const attendee = attendeeOf(session);
        const result = attendee?.result as TrainingResultValue | undefined;
        if (!result) return '';
        let color: string | undefined;
        if (result === TrainingResult.PASS) color = 'green';
        else if (result === TrainingResult.FAIL) color = 'red';
        return (
          <Tag color={color}>
            {TrainingResultNames[result]}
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

export default EmployeeTraining;
