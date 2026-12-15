import { parse } from 'query-string';
import { endOfDay, startOfDay } from 'date-fns';

import { get } from 'meteor/idreesia-common/utilities/lodash';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  VisitorStays,
  VisitorCards,
} from 'meteor/idreesia-common/server/collections/security';
import { Formats } from 'meteor/idreesia-common/constants';
import {
  VisitorCardStatus,
  VisitorCardTypes,
} from 'meteor/idreesia-common/constants/security';
import { parseDate } from 'meteor/idreesia-common/utilities/date-fns';
import {
  DEFAULT_PAGE_INDEX,
  DEFAULT_PAGE_SIZE,
} from 'meteor/idreesia-common/constants/list-options';
import {
  VISITOR_REPORT_DEFAULT_SORT_BY,
  VISITOR_REPORT_DEFAULT_SORT_ORDER,
  VISITOR_REPORT_SORT_BY,
  VisitorReportActivities,
} from 'meteor/idreesia-common/constants/security/list-options';

type PipelineStage = Record<string, unknown>;

const sortByColumnMapping: Record<string, string> = {
  [VISITOR_REPORT_SORT_BY.NAME]: 'visitor.sharedData.name',
  [VISITOR_REPORT_SORT_BY.CITY]: 'visitor.visitorData.city',
  [VISITOR_REPORT_SORT_BY.ACTIVITY_DATE]: 'latestActivityDate',
};

const sortOrderMapping: Record<string, number> = {
  asc: 1,
  desc: -1,
};

const HAS_TEXT = { $exists: true, $nin: ['', null] };

const text = (value: unknown) => (typeof value === 'string' ? value : '');

async function getVisitorIdsByNameSearch(name: string) {
  const visitors = await People.aggregate<{ _id: string }>([
    { $match: { $text: { $search: name } } },
    { $sort: { score: { $meta: 'textScore' } } },
    { $limit: 50 },
  ]);
  return visitors.map(({ _id }) => _id);
}

const additionalInfoMatch = (additionalInfo: string): PipelineStage | null => {
  const hasNotes = { 'visitor.visitorData.otherNotes': HAS_TEXT };
  const hasCriminalRecord = { 'visitor.visitorData.criminalRecord': HAS_TEXT };
  if (additionalInfo === 'has-notes') return hasNotes;
  if (additionalInfo === 'has-criminal-record') return hasCriminalRecord;
  if (additionalInfo === 'has-notes-or-criminal-record') {
    return { $or: [hasNotes, hasCriminalRecord] };
  }
  return null;
};

export interface VisitorReportRow {
  _id: string;
  visitor: Record<string, unknown>;
  stays: Record<string, unknown>[];
  baggageCards: Record<string, unknown>[];
  parkingCards: Record<string, unknown>[];
  latestActivityDate: Date;
}

/**
 * The Visitor Report: one row per visitor who had a night stay, a baggage card
 * or a parking card in the date range, with all three listed on the row.
 *
 * Like the stay report before it, a record counts when it overlaps the range:
 * a stay that started earlier but runs into it, or a card issued earlier
 * that was still out during it. Cancelled stays are left out.
 *
 * Query string parameters: startDate, endDate, name, city, stayReason,
 * additionalInfo, activities (comma separated: stay, baggage, parking), sortBy,
 * sortOrder, pageIndex, pageSize.
 */
export async function getVisitorReport(queryString: string) {
  const params = parse(queryString);
  const startDate = text(params.startDate);
  const endDate = text(params.endDate);
  const name = text(params.name);
  const city = text(params.city);
  const stayReason = text(params.stayReason);
  const additionalInfo = text(params.additionalInfo);
  const activities = text(params.activities).split(',').filter(Boolean);
  const sortBy = text(params.sortBy) || VISITOR_REPORT_DEFAULT_SORT_BY;
  const sortOrder = text(params.sortOrder) || VISITOR_REPORT_DEFAULT_SORT_ORDER;

  if (!sortOrderMapping[sortOrder]) throw new Error('Invalid value passed for sortOrder');
  if (!sortByColumnMapping[sortBy]) throw new Error('Invalid column name passed for sortBy');

  const nPageIndex = Number.parseInt(text(params.pageIndex) || DEFAULT_PAGE_INDEX, 10);
  const nPageSize = Number.parseInt(text(params.pageSize) || DEFAULT_PAGE_SIZE, 10);
  if (Number.isNaN(nPageIndex) || Number.isNaN(nPageSize)) {
    throw new Error('Invalid value passed for pageIndex or pageSize');
  }

  const rangeStart = startDate
    ? startOfDay(parseDate(startDate, Formats.DATE_FORMAT))
    : null;
  const rangeEnd = endDate ? endOfDay(parseDate(endDate, Formats.DATE_FORMAT)) : null;

  // Night stays in range.
  const stayMatch: Record<string, unknown> = { cancelledDate: { $exists: false } };
  if (rangeStart) stayMatch.toDate = { $gte: rangeStart };
  if (rangeEnd) stayMatch.fromDate = { $lte: rangeEnd };
  if (stayReason) stayMatch.stayReason = { $eq: stayReason };

  // Cards out at some point in range: issued before it ended, and not
  // returned before it started.
  const cardMatch: Record<string, unknown> = {};
  if (rangeEnd) cardMatch.issuedAt = { $lte: rangeEnd };
  if (rangeStart) {
    cardMatch.$or = [
      { status: VisitorCardStatus.ISSUED },
      { returnedAt: { $gte: rangeStart } },
    ];
  }

  const pipeline: PipelineStage[] = [
    { $match: stayMatch },
    { $project: { visitorId: 1, kind: 'stay', date: '$fromDate', record: '$$ROOT' } },
    {
      $unionWith: {
        coll: VisitorCards._name,
        pipeline: [
          { $match: cardMatch },
          {
            $project: {
              visitorId: 1,
              kind: '$cardType',
              date: '$issuedAt',
              record: '$$ROOT',
            },
          },
        ],
      },
    },
    { $sort: { date: 1 } },
    {
      $group: {
        _id: '$visitorId',
        items: { $push: { kind: '$kind', record: '$record' } },
        latestActivityDate: { $max: '$date' },
      },
    },
  ];

  const recordsOf = (kind: string) => ({
    $map: {
      input: { $filter: { input: '$items', cond: { $eq: ['$$this.kind', kind] } } },
      in: '$$this.record',
    },
  });
  pipeline.push({
    $project: {
      stays: recordsOf('stay'),
      baggageCards: recordsOf(VisitorCardTypes.BAGGAGE),
      parkingCards: recordsOf(VisitorCardTypes.PARKING),
      latestActivityDate: 1,
    },
  });

  // Activities: visitors with any of the chosen ones. A stay reason only
  // makes sense for visitors who stayed, so it requires a stay.
  const activityFields: Record<string, string> = {
    [VisitorReportActivities.NIGHT_STAY]: 'stays.0',
    [VisitorReportActivities.BAGGAGE]: 'baggageCards.0',
    [VisitorReportActivities.PARKING]: 'parkingCards.0',
  };
  const conditions: PipelineStage[] = [];
  const chosen = activities.filter(activity => activityFields[activity]);
  if (chosen.length > 0) {
    conditions.push({
      $or: chosen.map(activity => ({ [activityFields[activity]]: { $exists: true } })),
    });
  }
  if (stayReason) conditions.push({ 'stays.0': { $exists: true } });
  if (conditions.length > 0) pipeline.push({ $match: { $and: conditions } });

  if (name) {
    const visitorIds = await getVisitorIdsByNameSearch(name);
    pipeline.push({ $match: { _id: { $in: visitorIds } } });
  }

  pipeline.push(
    {
      $lookup: {
        from: People._name,
        localField: '_id',
        foreignField: '_id',
        as: 'visitor',
      },
    },
    { $unwind: '$visitor' }
  );

  if (city) pipeline.push({ $match: { 'visitor.visitorData.city': { $eq: city } } });
  const infoMatch = additionalInfoMatch(additionalInfo);
  if (infoMatch) pipeline.push({ $match: infoMatch });

  pipeline.push({
    $facet: {
      data: [
        // _id breaks ties, so rows with the same sort value never shift between pages.
        { $sort: { [sortByColumnMapping[sortBy]]: sortOrderMapping[sortOrder], _id: 1 } },
        { $skip: nPageIndex * nPageSize },
        { $limit: nPageSize },
      ],
      total: [{ $count: 'total' }],
    },
  });

  const [result] = await VisitorStays.aggregate<{
    data: VisitorReportRow[];
    total: { total: number }[];
  }>(pipeline);

  return {
    data: result?.data ?? [],
    totalResults: get(result, ['total', '0', 'total'], 0) as number,
  };
}
