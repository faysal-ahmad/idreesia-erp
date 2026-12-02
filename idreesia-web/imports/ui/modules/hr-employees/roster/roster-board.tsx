import React from 'react';
import dayjs from 'dayjs';
import { Spin, Tooltip } from 'antd';

import type { JobRosterDaysQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  AttendanceMark,
  asStatus,
} from '/imports/ui/modules/hr-karkuns/duty-planning/attendance-mark';
import { todayInKarachi } from '/imports/ui/modules/hr-karkuns/duty-planning/dates';
import RosterPersonName from '/imports/ui/modules/hr-karkuns/duty-planning/roster-person-name';

type DaysResult = NonNullable<JobRosterDaysQuery['jobRosterDays']>;
export type RosterDayCard = NonNullable<NonNullable<DaysResult['days']>[number]> & {
  date: string;
};
type RosterEmployee = NonNullable<NonNullable<RosterDayCard['employees']>[number]>;

interface Props {
  columns: number;
  showImages: boolean;
  loading: boolean;
  days: RosterDayCard[];
}

/** A short note after the name when on leave. */
const noteOf = (employee: RosterEmployee) => {
  if (employee.leave === 'full') return { text: 'Leave', title: 'On approved leave' };
  if (employee.leave === 'half') {
    return { text: '½ Leave', title: 'On approved half day leave' };
  }
  return null;
};

/**
 * A job's roster over a few days: one column per day listing who is on it.
 * It can't be changed here: approved full day leave shows an employee as off.
 * Today and earlier are locked and show the attendance the kiosk recorded.
 */
const RosterBoard = ({ columns, showImages, loading, days }: Props) => {
  const today = todayInKarachi();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '24px 0' }}>
        <Spin />
      </div>
    );
  }

  return (
    <div className="duty-roster-day">
      <div
        className="duty-roster-days-board"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(160px, 1fr))` }}
      >
        {days.map(day => {
          const locked = !!day.locked;
          const employees = (day.employees ?? []).filter(
            (employee): employee is RosterEmployee & { employeeId: string } =>
              !!employee?.employeeId
          );

          return (
            <div
              key={day.date}
              className={`duty-roster-days-column${day.date === today ? ' is-today' : ''}`}
            >
              <div className="duty-roster-days-date">
                {day.dayOfWeek}
                <span className="duty-roster-days-weekday">
                  {dayjs(day.date).format('DD MMM')}
                </span>
              </div>
              <div className="duty-roster-calendar-shift">
                {employees.map(employee => {
                  const name = employee.name ?? '';
                  const note = noteOf(employee);
                  return (
                    <div
                      key={employee.employeeId}
                      className={`duty-roster-calendar-person duty-roster-calendar-team-member${
                        employee.off ? ' is-off' : ''
                      }${showImages ? ' has-photo' : ''}`}
                    >
                      <RosterPersonName
                        karkunId={employee.employeeId}
                        name={name}
                        imageUrl={employee.imageUrl}
                        imageThumbnailUrl={employee.imageThumbnailUrl}
                        showImage={showImages}
                        showOffMark={!!employee.off}
                      />
                      {note ? (
                        <Tooltip title={note.title}>
                          <span className="employee-roster-note">{note.text}</span>
                        </Tooltip>
                      ) : null}
                      {/* On full day leave (off), attendance doesn't apply: the Leave note says it all. */}
                      {locked && !employee.off ? (
                        <AttendanceMark status={asStatus(employee.attendance)} />
                      ) : null}
                      {locked && employee.off ? (
                        <span className="duty-attendance-mark-button" />
                      ) : null}
                    </div>
                  );
                })}
                {employees.length === 0 ? (
                  <div className="duty-roster-muted">None</div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RosterBoard;
