import React from 'react';
import dayjs from 'dayjs';
import { Button, Dropdown, Spin } from 'antd';
import { CheckOutlined, CloseOutlined, SettingOutlined } from '@ant-design/icons';

import type { DutyPlanDaysQuery } from 'meteor/idreesia-common/types/client-operations';

import { AttendanceMark, asStatus } from './attendance-mark';
import { todayInKarachi } from './dates';
import RosterPersonName from './roster-person-name';
import CompetenceWarning, { type CompetenceIssue } from './competence-warning';

type DaysResult = NonNullable<DutyPlanDaysQuery['dutyPlanDays']>;
type DayCard = NonNullable<NonNullable<DaysResult['days']>[number]> & {
  date: string;
};

interface DutyRosterBoardProps {
  columns: number;
  showImages: boolean;
  loading: boolean;
  days: DayCard[];
  /** Unmet mandatory competences of the duty, by karkun. */
  competenceIssues?: Map<string, CompetenceIssue[]>;
  /** Whether the user may change the days still being planned. */
  canChange: boolean;
  onAddKarkun: (shiftId: string, date: string) => void;
  onChangeOverride: (
    shiftId: string,
    date: string,
    addedKarkunIds: string[],
    absentKarkunIds: string[]
  ) => void;
}

const idsOf = (ids: Array<string | null> | null | undefined) =>
  (ids ?? []).filter((id): id is string => !!id);

const PersonAction = ({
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

const PersonRow = ({
  karkunId,
  name,
  imageUrl,
  imageThumbnailUrl,
  member,
  off,
  showImage,
  showAction,
  showAttendance,
  attendance,
  issues,
  onAction,
}: {
  karkunId: string;
  name: string;
  imageUrl?: string | null;
  imageThumbnailUrl?: string | null;
  member: boolean;
  off: boolean;
  showImage: boolean;
  showAction: boolean;
  showAttendance: boolean;
  attendance: ReturnType<typeof asStatus>;
  issues?: CompetenceIssue[];
  onAction?: () => void;
}) => (
  <div
    className={`duty-roster-calendar-person${
      member ? ' duty-roster-calendar-team-member' : ''
    }${off ? ' is-off' : ''}${showImage ? ' has-photo' : ''}`}
  >
    <RosterPersonName
      karkunId={karkunId}
      name={name}
      imageUrl={imageUrl}
      imageThumbnailUrl={imageThumbnailUrl}
      showImage={showImage}
      showOffMark={member && off}
    />
    <CompetenceWarning issues={issues} />
    {showAttendance ? (
      <AttendanceMark status={attendance} />
    ) : (
      showAction && <PersonAction name={name} restore={off} onClick={onAction} />
    )}
  </div>
);

/**
 * A duty location's roster over a few days: one column per day, one block per
 * shift. Future days can be changed; today and earlier are locked and show the
 * attendance the kiosk recorded.
 */
const DutyRosterBoard = ({
  columns,
  showImages,
  loading,
  days,
  competenceIssues,
  canChange,
  onAddKarkun,
  onChangeOverride,
}: DutyRosterBoardProps) => {
  const today = todayInKarachi();

  return (
    <div className="duty-roster-day">
      {loading ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <Spin />
        </div>
      ) : (
        <div
          className="duty-roster-days-board"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(140px, 1fr))` }}
        >
          {days.map(day => (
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
              {(day.slots ?? []).map(slot => {
                if (!slot?.shiftId) return null;
                const teamKarkuns = (slot.teamKarkuns ?? []).flatMap(karkun =>
                  karkun?.karkunId
                    ? [
                        {
                          karkunId: karkun.karkunId,
                          name: karkun.name,
                          off: !!karkun.off,
                          imageUrl: karkun.imageUrl,
                          imageThumbnailUrl: karkun.imageThumbnailUrl,
                          attendance: asStatus(karkun.attendance),
                        },
                      ]
                    : []
                );
                const addedKarkuns = (slot.addedKarkuns ?? []).flatMap(karkun =>
                  karkun?.karkunId
                    ? [
                        {
                          karkunId: karkun.karkunId,
                          name: karkun.name,
                          imageUrl: karkun.imageUrl,
                          imageThumbnailUrl: karkun.imageThumbnailUrl,
                          attendance: asStatus(karkun.attendance),
                        },
                      ]
                    : []
                );
                // Today and earlier are locked: only attendance can change.
                const locked = !!day.locked;
                const editable = !locked && canChange;
                const addedKarkunIds = idsOf(slot.addedKarkunIds);
                const absentKarkunIds = idsOf(slot.absentKarkunIds);
                return (
                  <div key={slot.shiftId} className="duty-roster-calendar-shift">
                    <div className="duty-roster-calendar-shift-name">
                      <span>{slot.shiftName}</span>
                      {editable ? (
                        <Dropdown
                          trigger={['click']}
                          menu={{
                            items: [
                              { key: 'karkun', label: 'Add karkun for this day' },
                            ],
                            onClick: ({ key }) => {
                              if (key === 'karkun') {
                                onAddKarkun(slot.shiftId as string, day.date);
                              }
                            },
                          }}
                        >
                          <Button
                            type="text"
                            size="small"
                            className="duty-roster-shift-actions"
                            icon={<SettingOutlined />}
                            aria-label="Shift actions"
                          />
                        </Dropdown>
                      ) : null}
                    </div>
                    {slot.teamName ? (
                      <div className="duty-roster-calendar-team">
                        {slot.teamName}
                      </div>
                    ) : null}
                    {teamKarkuns.map(karkun => (
                      <PersonRow
                        key={karkun.karkunId}
                        karkunId={karkun.karkunId}
                        name={karkun.name ?? ''}
                        imageUrl={karkun.imageUrl}
                        imageThumbnailUrl={karkun.imageThumbnailUrl}
                        member
                        off={karkun.off}
                        showImage={showImages}
                        showAttendance={locked}
                        attendance={karkun.attendance}
                        issues={competenceIssues?.get(karkun.karkunId)}
                        showAction={editable}
                        onAction={
                          editable
                            ? () => {
                                const absent = absentKarkunIds.filter(
                                  id => id !== karkun.karkunId
                                );
                                onChangeOverride(
                                  slot.shiftId as string,
                                  day.date,
                                  addedKarkunIds.filter(id => id !== karkun.karkunId),
                                  karkun.off ? absent : [...absent, karkun.karkunId]
                                );
                              }
                            : undefined
                        }
                      />
                    ))}
                    {addedKarkuns.map(karkun => (
                      <PersonRow
                        key={karkun.karkunId}
                        karkunId={karkun.karkunId}
                        name={karkun.name ?? ''}
                        imageUrl={karkun.imageUrl}
                        imageThumbnailUrl={karkun.imageThumbnailUrl}
                        member={false}
                        off={false}
                        showImage={showImages}
                        showAttendance={locked}
                        attendance={karkun.attendance}
                        issues={competenceIssues?.get(karkun.karkunId)}
                        showAction={editable}
                        onAction={
                          editable
                            ? () =>
                                onChangeOverride(
                                  slot.shiftId as string,
                                  day.date,
                                  addedKarkunIds.filter(id => id !== karkun.karkunId),
                                  absentKarkunIds
                                )
                            : undefined
                        }
                      />
                    ))}
                    {teamKarkuns.length === 0 && addedKarkuns.length === 0 ? (
                      <div className="duty-roster-muted">None</div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DutyRosterBoard;
