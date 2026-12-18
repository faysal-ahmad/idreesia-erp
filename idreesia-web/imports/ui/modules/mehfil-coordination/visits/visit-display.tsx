import React from 'react';
import dayjs from 'dayjs';
import { Tag, Tooltip } from 'antd';

import {
  VisitActionItemStatusNames,
  VisitLocationStatusNames,
  VisitPhaseNames,
  type VisitActionItemStatusValue,
  type VisitLocationStatusValue,
  type VisitPhaseValue,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import type {
  MehfilCoordinationVisitByIdQuery,
  PagedMehfilCoordinationVisitsQuery,
} from 'meteor/idreesia-common/types/client-operations';
import { message } from '/imports/ui/antd-feedback';

export type Visit = NonNullable<MehfilCoordinationVisitByIdQuery['mehfilCoordinationVisitById']>;
export type VisitLocation = Visit['locations'][number];
export type VisitActionItem = Visit['actionItems'][number];
export type VisitSummary = NonNullable<
  NonNullable<
    NonNullable<PagedMehfilCoordinationVisitsQuery['pagedMehfilCoordinationVisits']>['data']
  >[number]
>;

export const VISIT_DATE_FORMAT = 'DD MMM YYYY';
/** Calendar dates and times as the API takes them. */
export const API_DATE_FORMAT = 'YYYY-MM-DD';
export const API_TIME_FORMAT = 'HH:mm';

export const formatVisitDate = (date?: string | null) =>
  date ? dayjs(date).format(VISIT_DATE_FORMAT) : '';

/** "10 – 12 Jun 2026", "29 Jun – 02 Jul 2026" or a single date. */
export const formatVisitDates = (startDate: string, endDate: string) => {
  if (startDate === endDate) return formatVisitDate(startDate);
  const [start, end] = [dayjs(startDate), dayjs(endDate)];
  let startFormat = VISIT_DATE_FORMAT;
  if (start.isSame(end, 'month')) startFormat = 'DD';
  else if (start.isSame(end, 'year')) startFormat = 'DD MMM';
  return `${start.format(startFormat)} – ${end.format(VISIT_DATE_FORMAT)}`;
};

export const timeToDayjs = (time?: string | null) =>
  time ? dayjs(`2000-01-01T${time}`) : null;

export const formatVisitTime = (time?: string | null) =>
  timeToDayjs(time)?.format('h:mm A') ?? '';

type Place =
  | { name?: string | null; cityName?: string | null }
  | null
  | undefined;

/** A mehfil with its city, or just the city. */
export const placeName = (place: Place) =>
  [place?.name, place?.cityName].filter(Boolean).join(', ') || 'Unknown location';

/** The cities of a visit, with how many locations are visited in each. */
export const visitCities = (locations: Array<{ location?: Place }>) => {
  const counts = new Map<string, number>();
  locations.forEach(({ location }) => {
    const city = location?.cityName ?? location?.name ?? 'Unknown location';
    counts.set(city, (counts.get(city) ?? 0) + 1);
  });
  return [...counts].map(([city, count]) => (count > 1 ? `${city} (${count})` : city)).join(', ');
};

export const personLabel = (
  person: { sharedData?: { name?: string | null } | null } | null | undefined
) => person?.sharedData?.name ?? 'Unknown person';

/** Runs a mutation and says how it went; true when it worked. */
export const runVisitAction = async (promise: Promise<unknown>, success: string) => {
  try {
    await promise;
    message.success(success, 2);
    return true;
  } catch (error) {
    message.error((error as Error).message, 5);
    return false;
  }
};

const PHASE_COLORS: Record<VisitPhaseValue, string> = {
  upcoming: 'blue',
  'in-progress': 'cyan',
  'to-be-completed': 'orange',
  completed: 'green',
  cancelled: 'default',
};
const LOCATION_STATUS_COLORS: Record<VisitLocationStatusValue, string> = {
  planned: 'blue',
  visited: 'green',
  skipped: 'default',
};
const ACTION_ITEM_STATUS_COLORS: Record<VisitActionItemStatusValue, string> = {
  open: 'blue',
  'in-progress': 'cyan',
  done: 'green',
  cancelled: 'default',
};

export const VisitPhaseTag = ({ phase }: { phase: string }) => (
  <Tag color={PHASE_COLORS[phase as VisitPhaseValue]}>
    {VisitPhaseNames[phase as VisitPhaseValue] ?? phase}
  </Tag>
);

export const VisitLocationStatusTag = ({
  status,
  skipReason,
}: {
  status: string;
  skipReason?: string | null;
}) => (
  <Tooltip title={skipReason}>
    <Tag color={LOCATION_STATUS_COLORS[status as VisitLocationStatusValue]}>
      {VisitLocationStatusNames[status as VisitLocationStatusValue] ?? status}
    </Tag>
  </Tooltip>
);

export const VisitActionItemStatusTag = ({ status }: { status: string }) => (
  <Tag color={ACTION_ITEM_STATUS_COLORS[status as VisitActionItemStatusValue]}>
    {VisitActionItemStatusNames[status as VisitActionItemStatusValue] ?? status}
  </Tag>
);
