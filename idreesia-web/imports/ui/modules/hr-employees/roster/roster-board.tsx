import React from 'react';
import dayjs from 'dayjs';
import { Button, Dropdown, Spin, Tooltip } from 'antd';
import { CheckOutlined, CloseOutlined, SettingOutlined } from '@ant-design/icons';

import type { JobRosterDaysQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  AttendanceMark,
  asStatus,
} from '/imports/ui/modules/hr-karkuns/duty-planning/attendance-board';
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
  onAddEmployee?: (date: string) => void;
  onChangeOverride?: (
    date: string,
    addedEmployeeIds: string[],
    absentEmployeeIds: string[]
  ) => void;
}

const idsOf = (ids: Array<string | null> | null | undefined) =>
  (ids ?? []).filter((id): id is string => !!id);

/** A short note after the name: moved to another job, on leave, or added for the day. */
const noteOf = (employee: RosterEmployee) => {
  if (employee.movedToJobName) {
    return { text: `→ ${employee.movedToJobName}`, title: `Working as ${employee.movedToJobName} this day` };
  }
  if (employee.leave === 'full') return { text: 'Leave', title: 'On approved leave' };
  if (employee.leave === 'half') {
    return { text: '½ Leave', title: 'On approved half day leave' };
  }
  if (employee.addedForDay) return { text: 'Added', title: 'Added for this day' };
  return null;
};

const ActionButton = ({
  name,
  restore,
  onClick,
}: {
  name: string;
  restore: boolean;
  onClick?: () => void;
}) => {
  if (!onClick) return <span className="duty-roster-person-remove" />;
  return (
    <Button
      type="text"
      size="small"
      className={`duty-roster-person-remove${restore ? ' is-restore' : ''}`}
      icon={restore ? <CheckOutlined /> : <CloseOutlined />}
      aria-label={restore ? `Add ${name} back` : `Remove ${name}`}
      onClick={onClick}
    />
  );
};

/**
 * A job's roster over a few days: one column per day listing who is on it.
 * Future days can be changed; today and earlier are locked and show the
 * attendance the kiosk recorded.
 */
const RosterBoard = ({
  columns,
  showImages,
  loading,
  days,
  onAddEmployee,
  onChangeOverride,
}: Props) => {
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
          const added = idsOf(day.addedEmployeeIds);
          const absent = idsOf(day.absentEmployeeIds);
          const employees = (day.employees ?? []).filter(
            (employee): employee is RosterEmployee & { employeeId: string } =>
              !!employee?.employeeId
          );
          const editable = !locked && !!onChangeOverride;

          const actionFor = (employee: RosterEmployee & { employeeId: string }) => {
            if (!editable || employee.movedToJobName) return undefined;
            const id = employee.employeeId;
            if (employee.off) {
              return () => onChangeOverride?.(day.date, added, absent.filter(item => item !== id));
            }
            if (employee.addedForDay) {
              return () => onChangeOverride?.(day.date, added.filter(item => item !== id), absent);
            }
            return () => onChangeOverride?.(day.date, added, [...absent, id]);
          };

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
                <div className="duty-roster-calendar-shift-name">
                  <span>Employees</span>
                  {editable && onAddEmployee ? (
                    <Dropdown
                      trigger={['click']}
                      menu={{
                        items: [{ key: 'add', label: 'Add employee for this day' }],
                        onClick: () => onAddEmployee(day.date),
                      }}
                    >
                      <Button
                        type="text"
                        size="small"
                        className="duty-roster-shift-actions"
                        icon={<SettingOutlined />}
                        aria-label="Day actions"
                      />
                    </Dropdown>
                  ) : null}
                </div>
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
                      {!locked ? (
                        <ActionButton
                          name={name}
                          restore={!!employee.off}
                          onClick={actionFor(employee)}
                        />
                      ) : null}
                      {/* On full day leave, attendance doesn't apply: the Leave note says it all. */}
                      {locked && !employee.off && employee.leave !== 'full' ? (
                        <AttendanceMark
                          status={asStatus(employee.attendance)}
                          editable={false}
                        />
                      ) : null}
                      {locked && (employee.off || employee.leave === 'full') ? (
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
