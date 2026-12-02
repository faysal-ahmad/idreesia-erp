import React from 'react';

export type AttendanceStatus = 'present' | 'late' | 'absent';

const STATUS_LABEL: Record<AttendanceStatus, string> = {
  present: 'Present',
  late: 'Late',
  absent: 'Absent',
};

const STATUS_MARK: Record<AttendanceStatus, string> = {
  present: 'P',
  late: 'L',
  absent: 'A',
};

export const asStatus = (value?: string | null): AttendanceStatus | null =>
  value === 'present' || value === 'late' || value === 'absent' ? value : null;

/** The attendance recorded at the kiosk for a person on a roster day. */
export const AttendanceMark = ({ status }: { status: AttendanceStatus | null }) => {
  const label = status ? STATUS_LABEL[status] : 'Not set';
  return (
    <span className="duty-attendance-mark-button" title={label} aria-label={label}>
      <span className={`duty-attendance-mark is-${status ?? 'unset'}`} aria-hidden>
        {status ? STATUS_MARK[status] : '—'}
      </span>
    </span>
  );
};
