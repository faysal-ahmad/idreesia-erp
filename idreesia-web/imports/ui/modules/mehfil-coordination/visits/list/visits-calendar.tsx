import React, { useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { Calendar } from 'antd';

import { VisitPhaseNames, type VisitPhaseValue } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';

import {
  API_DATE_FORMAT,
  formatVisitDates,
  visitCities,
  type VisitSummary,
} from '../visit-display';

interface Props {
  month: Dayjs;
  visits: VisitSummary[];
  onMonthChange(month: string): void;
  onOpenVisit(visitId: string): void;
}

const tooltipOf = (visit: VisitSummary) =>
  [
    visit.title,
    formatVisitDates(visit.startDate, visit.endDate),
    visitCities(visit.locations),
    VisitPhaseNames[visit.phase as VisitPhaseValue],
  ]
    .filter(Boolean)
    .join('\n');

/** A month calendar; a visit is shown on every day it covers. */
const VisitsCalendar = ({ month, visits, onMonthChange, onOpenVisit }: Props) => {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(() => dayjs());

  return (
    <Calendar
      className="visits-calendar"
      value={selectedDate.isSame(month, 'month') ? selectedDate : month}
      onPanelChange={value => onMonthChange(value.format('YYYY-MM'))}
      onSelect={(value, { source }) => {
        setSelectedDate(value);
        if (source === 'date' && !value.isSame(month, 'month')) {
          onMonthChange(value.format('YYYY-MM'));
        }
      }}
      cellRender={(date, cellInfo) => {
        if (cellInfo.type !== 'date') return cellInfo.originNode;
        const day = dayjs(date).format(API_DATE_FORMAT);
        return (
          <ul className="visits-calendar-day">
            {visits
              .filter(visit => visit.startDate <= day && visit.endDate >= day)
              .map(visit => (
                <li key={visit._id}>
                  <button
                    type="button"
                    className={`visits-calendar-item visits-calendar-item-${visit.phase}`}
                    title={tooltipOf(visit)}
                    onClick={event => {
                      event.stopPropagation();
                      onOpenVisit(visit._id);
                    }}
                  >
                    {visit.title}
                  </button>
                </li>
              ))}
          </ul>
        );
      }}
    />
  );
};

export default VisitsCalendar;
