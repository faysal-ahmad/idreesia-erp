import { Mongo } from 'meteor/mongo';
import { Committees } from 'meteor/idreesia-common/server/collections/admin';
import { DutyDayAttendances, Salaries, Teams } from 'meteor/idreesia-common/server/collections/hr';
import { SecurityEventKarkuns, VisitorStays, VisitorCards } from 'meteor/idreesia-common/server/collections/security';
import {
  IssuanceForms,
  PurchaseForms,
  StockAdjustments,
} from 'meteor/idreesia-common/server/collections/inventory';
import {
  MehfilCoordinationTeamMembers,
  MehfilCoordinationVisitActionItems,
  MehfilCoordinationVisitLocations,
  MehfilCoordinationVisits,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';

export interface PersonRelationCount {
  name: string;
  count: number;
}

export interface PersonRelationCounts {
  counts: PersonRelationCount[];
  total: number;
}

// Relations that are not owned by the person - a person can only be hard
// deleted once none of these have a non-zero count. User Account blocks
// deletion too: createdBy/updatedBy/deletedBy fields across the app store
// the linked Users._id (not the person's own _id), so a hard delete has no
// way to find and clean up every place that id is referenced. Removing the
// person while they still have a user account would leave those orphaned.
export const NOT_OWNED_RELATION_NAMES = new Set([
  'Salary Records',
  'Issuance Forms',
  'Purchase Forms',
  'Stock Adjustments',
  'Mehfil Coordination Visits',
  'Mehfil Coordination Visit Locations',
  'Mehfil Coordination Visit Action Items',
  'User Account',
]);

export function hasNonOwnedRelations(counts: PersonRelationCount[]): boolean {
  return counts.some(
    category => NOT_OWNED_RELATION_NAMES.has(category.name) && category.count > 0
  );
}

function emptyCountsById(personIds: string[]): Record<string, number> {
  const result: Record<string, number> = {};
  personIds.forEach(personId => {
    result[personId] = 0;
  });
  return result;
}

async function countBySingleField(
  collection: Mongo.Collection<any>,
  field: string,
  personIds: string[]
): Promise<Record<string, number>> {
  const counts = emptyCountsById(personIds);
  const rows = await collection
    .find({ [field]: { $in: personIds } }, { fields: { [field]: 1 } })
    .fetchAsync();

  rows.forEach((row: Record<string, unknown>) => {
    const value = row[field] as string | undefined;
    if (value && value in counts) {
      counts[value] += 1;
    }
  });

  return counts;
}

async function countByAnyField(
  collection: Mongo.Collection<any>,
  fields: string[],
  personIds: string[]
): Promise<Record<string, number>> {
  const counts = emptyCountsById(personIds);
  const rows = await collection
    .find(
      { $or: fields.map(field => ({ [field]: { $in: personIds } })) },
      { fields: Object.fromEntries(fields.map(field => [field, 1])) }
    )
    .fetchAsync();

  rows.forEach((row: Record<string, unknown>) => {
    const matchedIds = new Set<string>();
    fields.forEach(field => {
      const value = row[field];
      if (Array.isArray(value)) {
        value.forEach(v => {
          if (typeof v === 'string' && v in counts) matchedIds.add(v);
        });
      } else if (typeof value === 'string' && value in counts) {
        matchedIds.add(value);
      }
    });

    matchedIds.forEach(personId => {
      counts[personId] += 1;
    });
  });

  return counts;
}

// Counts documents holding an array of objects where one of the objects
// refers to the person, e.g. Teams.members[].karkunId.
async function countByArrayField(
  collection: Mongo.Collection<any>,
  arrayField: string,
  keyField: string,
  personIds: string[]
): Promise<Record<string, number>> {
  const counts = emptyCountsById(personIds);
  const path = `${arrayField}.${keyField}`;
  const rows = await collection
    .find({ [path]: { $in: personIds } }, { fields: { [path]: 1 } })
    .fetchAsync();

  rows.forEach((row: Record<string, unknown>) => {
    const items = row[arrayField];
    if (!Array.isArray(items)) return;
    const matchedIds = new Set<string>();
    items.forEach(item => {
      const value = (item as Record<string, unknown> | null)?.[keyField];
      if (typeof value === 'string' && value in counts) matchedIds.add(value);
    });
    matchedIds.forEach(personId => {
      counts[personId] += 1;
    });
  });

  return counts;
}

export async function getPersonRelationCounts(
  personIds: string[]
): Promise<Record<string, PersonRelationCounts>> {
  const [
    salaryCounts,
    committeeMembershipCounts,
    teamMembershipCounts,
    dutyDayAttendanceCounts,
    visitorStayCounts,
    visitorCardCounts,
    eventKarkunCounts,
    issuanceFormCounts,
    purchaseFormCounts,
    stockAdjustmentCounts,
    visitCounts,
    visitLocationCounts,
    visitActionItemCounts,
    teamMemberCounts,
    userAccountCounts,
    auditLogCounts,
  ] = await Promise.all([
    countBySingleField(Salaries, 'karkunId', personIds),
    countByArrayField(Committees, 'members', 'karkunId', personIds),
    countByArrayField(Teams, 'members', 'karkunId', personIds),
    countByArrayField(DutyDayAttendances, 'karkuns', 'karkunId', personIds),
    countBySingleField(VisitorStays, 'visitorId', personIds),
    countBySingleField(VisitorCards, 'visitorId', personIds),
    countBySingleField(SecurityEventKarkuns, 'karkunId', personIds),
    countByAnyField(IssuanceForms, ['issuedBy', 'issuedTo'], personIds),
    countByAnyField(PurchaseForms, ['receivedBy', 'purchasedBy'], personIds),
    countBySingleField(StockAdjustments, 'adjustedBy', personIds),
    countByArrayField(MehfilCoordinationVisits, 'travellers', 'personId', personIds),
    countByArrayField(MehfilCoordinationVisitLocations, 'people', 'personId', personIds),
    countBySingleField(MehfilCoordinationVisitActionItems, 'assigneeId', personIds),
    countBySingleField(MehfilCoordinationTeamMembers, 'personId', personIds),
    countBySingleField(Users, 'personId', personIds),
    countBySingleField(AuditLogs, 'entityId', personIds),
  ]);

  const categories: { name: string; countsById: Record<string, number> }[] = [
    { name: 'Salary Records', countsById: salaryCounts },
    { name: 'Committee Memberships', countsById: committeeMembershipCounts },
    { name: 'Team Memberships', countsById: teamMembershipCounts },
    { name: 'Duty Day Attendances', countsById: dutyDayAttendanceCounts },
    { name: 'Stay History', countsById: visitorStayCounts },
    { name: 'Baggage and Parking Cards', countsById: visitorCardCounts },
    { name: 'Event Assignments', countsById: eventKarkunCounts },
    { name: 'Issuance Forms', countsById: issuanceFormCounts },
    { name: 'Purchase Forms', countsById: purchaseFormCounts },
    { name: 'Stock Adjustments', countsById: stockAdjustmentCounts },
    { name: 'Mehfil Coordination Visits', countsById: visitCounts },
    { name: 'Mehfil Coordination Visit Locations', countsById: visitLocationCounts },
    { name: 'Mehfil Coordination Visit Action Items', countsById: visitActionItemCounts },
    { name: 'Mehfil Coordination Team Membership', countsById: teamMemberCounts },
    { name: 'User Account', countsById: userAccountCounts },
    { name: 'Audit Logs', countsById: auditLogCounts },
  ];

  const result: Record<string, PersonRelationCounts> = {};
  personIds.forEach(personId => {
    const counts = categories.map(category => ({
      name: category.name,
      count: category.countsById[personId] ?? 0,
    }));

    result[personId] = {
      counts,
      total: counts.reduce((sum, category) => sum + category.count, 0),
    };
  });

  return result;
}
