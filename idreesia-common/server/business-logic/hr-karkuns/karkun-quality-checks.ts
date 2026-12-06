import { startOfDay, subDays } from 'date-fns';

import {
  KARKUN_INDUCTION_OVERDUE_DAYS,
  KarkunCompetenceStatus,
  KarkunDocumentStatus,
  KarkunInductionStatus,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunDocumentAcknowledgements,
  KarkunDocuments,
  KarkunInductions,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { todayInKarachi } from '../hr-common/duty-planning-dates';
import { CURRENT_KARKUN_SELECTOR, getKarkunSkillsMatrix } from './karkun-competences';
import { getKarkunDocumentAudience } from './karkun-documents';

/*
 * Checks against the karkun quality and duty records, shared by duty
 * readiness audits (automatic checklist items), the karkun quality
 * dashboard and its alerts. Kept apart from the HR - Employees checks.
 *
 * Each is scoped to some duties: the karkuns on the teams of those duties,
 * or the duties' shifts and locations. No duties means every non-mehfil
 * duty.
 */

interface TeamMember {
  karkunId: string;
  isCoordinator?: boolean | null;
}

interface TeamDoc {
  _id: string;
  name: string;
  dutyId: string;
  members?: TeamMember[] | null;
}

interface NamedDoc {
  _id: string;
  name: string;
  dutyId?: string;
}

/** The duties in scope: those given, or every non-mehfil duty. */
export async function getKarkunScopeDutyIds(dutyIds?: string[] | null) {
  const duties = (await Duties.find(
    dutyIds?.length ? { _id: { $in: dutyIds } } : { isMehfilDuty: { $ne: true } },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  return duties.map(duty => duty._id);
}

/**
 * For each duty in scope (every non-mehfil duty when none are given), the
 * current karkuns on its teams.
 */
export async function getKarkunsByDuty(dutyIds?: string[] | null) {
  const byDuty = new Map<string, string[]>();
  const scopeDutyIds = await getKarkunScopeDutyIds(dutyIds);
  if (!scopeDutyIds.length) return byDuty;
  const teams = (await Teams.find(
    { dutyId: { $in: scopeDutyIds } },
    { fields: { dutyId: 1, members: 1 } }
  ).fetchAsync()) as unknown as TeamDoc[];
  const ids = [...new Set(teams.flatMap(team => (team.members ?? []).map(m => m.karkunId)))];
  if (!ids.length) return byDuty;
  const people = (await People.find(
    { ...CURRENT_KARKUN_SELECTOR, _id: { $in: ids } },
    { fields: { _id: 1 }, sort: { 'sharedData.name': 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const current = new Set(people.map(person => person._id));
  teams.forEach(team => {
    const members = byDuty.get(team.dutyId) ?? [];
    (team.members ?? []).forEach(({ karkunId }) => {
      if (current.has(karkunId) && !members.includes(karkunId)) members.push(karkunId);
    });
    byDuty.set(team.dutyId, members);
  });
  return byDuty;
}

/** The current karkuns on the teams of the duties (every non-mehfil duty when none are given). */
export async function getKarkunScopePersonIds(dutyIds?: string[] | null) {
  const byDuty = await getKarkunsByDuty(dutyIds);
  return [...new Set([...byDuty.values()].flat())];
}

/** Karkuns missing a mandatory requirement of their duties, or holding it below the level. */
export async function findKarkunsMissingMandatoryCompetences(dutyIds?: string[] | null) {
  const matrix = await getKarkunSkillsMatrix({ dutyIds: dutyIds?.length ? dutyIds : null });
  return matrix.rows
    .filter(row =>
      row.cells.some(
        cell =>
          cell.isRequired &&
          cell.isMandatory &&
          (cell.status === KarkunCompetenceStatus.MISSING ||
            cell.status === KarkunCompetenceStatus.BELOW_LEVEL)
      )
    )
    .map(row => row.personId);
}

/** Karkuns holding an expired competence their duties require. */
export async function findKarkunsWithExpiredCompetences(dutyIds?: string[] | null) {
  const matrix = await getKarkunSkillsMatrix({ dutyIds: dutyIds?.length ? dutyIds : null });
  return matrix.rows
    .filter(row =>
      row.cells.some(cell => cell.isRequired && cell.status === KarkunCompetenceStatus.EXPIRED)
    )
    .map(row => row.personId);
}

export interface UnacknowledgedKarkunDocument {
  documentId: string;
  documentNo: string;
  personIds: string[];
}

/**
 * For each active document with an approved revision, the karkuns it
 * applies to (among the scope, when given) who haven't acknowledged that
 * revision.
 */
export async function findUnacknowledgedKarkunDocuments(
  scope?: string[] | null
): Promise<UnacknowledgedKarkunDocument[]> {
  const documents = await KarkunDocuments.find(
    { status: KarkunDocumentStatus.ACTIVE, currentRevisionId: { $exists: true, $ne: null } },
    { fields: { _id: 1, documentNo: 1, currentRevisionId: 1 } }
  ).fetchAsync();
  const inScope = scope ? new Set(scope) : null;
  const rows = await Promise.all(
    documents.map(async document => {
      const audience = (await getKarkunDocumentAudience(document._id)).filter(
        personId => !inScope || inScope.has(personId)
      );
      if (!audience.length) return null;
      const acknowledged = await KarkunDocumentAcknowledgements.find(
        { revisionId: document.currentRevisionId as string, personId: { $in: audience } },
        { fields: { personId: 1 } }
      ).fetchAsync();
      const done = new Set(acknowledged.map(item => item.personId));
      const pending = audience.filter(personId => !done.has(personId));
      return pending.length
        ? { documentId: document._id, documentNo: document.documentNo, personIds: pending }
        : null;
    })
  );
  return rows.filter((row): row is UnacknowledgedKarkunDocument => !!row);
}

/**
 * Karkuns (among the scope, when given) whose induction is still open more
 * than KARKUN_INDUCTION_OVERDUE_DAYS after it started.
 */
export async function findKarkunsWithOverdueInductions(scope?: string[] | null) {
  const inductions = await KarkunInductions.find(
    {
      status: KarkunInductionStatus.OPEN,
      startedOn: { $lt: subDays(startOfDay(new Date()), KARKUN_INDUCTION_OVERDUE_DAYS) },
      ...(scope ? { personId: { $in: scope } } : {}),
    },
    { fields: { personId: 1 } }
  ).fetchAsync();
  const ids = [...new Set(inductions.map(item => item.personId))];
  if (!ids.length) return [];
  const current = (await People.find(
    { ...CURRENT_KARKUN_SELECTOR, _id: { $in: ids } },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const kept = new Set(current.map(person => person._id));
  return ids.filter(id => kept.has(id));
}

// ---------------------------------------------------------------------------
// Shift coverage
// ---------------------------------------------------------------------------

export interface KarkunShiftSlot {
  dutyId: string;
  dutyName: string;
  locationId: string;
  locationName: string;
  shiftId: string;
  shiftName: string;
  /** The team assigned to the location and shift, if any. */
  teamId: string | null;
  teamName: string | null;
}

/**
 * Every location and shift of the duties in scope, with the team covering
 * it today. An assignment that only starts later (a team assigned today
 * starts tomorrow, as today is already locked) doesn't cover the shift yet.
 */
export async function getKarkunShiftSlots(dutyIds?: string[] | null): Promise<KarkunShiftSlot[]> {
  const scopeDutyIds = await getKarkunScopeDutyIds(dutyIds);
  if (!scopeDutyIds.length) return [];
  const byDuty = { dutyId: { $in: scopeDutyIds } };
  const [duties, locations, shifts, assignments] = await Promise.all([
    Duties.find({ _id: { $in: scopeDutyIds } }, { fields: { name: 1 }, sort: { name: 1 } }).fetchAsync() as unknown as Promise<
      NamedDoc[]
    >,
    DutyLocations.find(byDuty, { fields: { name: 1, dutyId: 1 }, sort: { name: 1 } }).fetchAsync() as unknown as Promise<
      NamedDoc[]
    >,
    DutyShifts.find(byDuty, { fields: { name: 1, dutyId: 1 }, sort: { name: 1 } }).fetchAsync() as unknown as Promise<
      NamedDoc[]
    >,
    DutyTeamAssignments.find({ ...byDuty, startDate: { $lte: todayInKarachi() } }).fetchAsync() as unknown as Promise<
      Array<{ locationId: string; shiftId: string; teamId: string }>
    >,
  ]);
  const teams = (await Teams.find(
    { _id: { $in: [...new Set(assignments.map(item => item.teamId))] } },
    { fields: { name: 1 } }
  ).fetchAsync()) as unknown as TeamDoc[];
  const teamNames = new Map(teams.map(team => [team._id, team.name]));
  const assigned = new Map(
    assignments.map(item => [`${item.locationId}:${item.shiftId}`, item.teamId])
  );

  const slots: KarkunShiftSlot[] = [];
  duties.forEach(duty => {
    const dutyLocations = locations.filter(location => location.dutyId === duty._id);
    const dutyShifts = shifts.filter(shift => shift.dutyId === duty._id);
    dutyLocations.forEach(location =>
      dutyShifts.forEach(shift => {
        const teamId = assigned.get(`${location._id}:${shift._id}`) ?? null;
        slots.push({
          dutyId: duty._id,
          dutyName: duty.name,
          locationId: location._id,
          locationName: location.name,
          shiftId: shift._id,
          shiftName: shift.name,
          teamId,
          teamName: teamId ? teamNames.get(teamId) ?? null : null,
        });
      })
    );
  });
  return slots;
}

/** Locations and shifts of the duties with no team assigned. */
export async function findKarkunShiftsNotCovered(dutyIds?: string[] | null) {
  return (await getKarkunShiftSlots(dutyIds)).filter(slot => !slot.teamId);
}

/** Locations and shifts covered by a team with no coordinator among its members. */
export async function findKarkunShiftsWithoutCoordinator(dutyIds?: string[] | null) {
  const covered = (await getKarkunShiftSlots(dutyIds)).filter(slot => !!slot.teamId);
  if (!covered.length) return [];
  const teams = (await Teams.find(
    { _id: { $in: [...new Set(covered.map(slot => slot.teamId as string))] } },
    { fields: { members: 1 } }
  ).fetchAsync()) as unknown as TeamDoc[];
  const withCoordinator = new Set(
    teams
      .filter(team => (team.members ?? []).some(member => !!member.isCoordinator))
      .map(team => team._id)
  );
  return covered.filter(slot => !withCoordinator.has(slot.teamId as string));
}

/** "Duty / Location / Shift", for audit notes and alerts. */
export const describeKarkunShiftSlot = (slot: KarkunShiftSlot) =>
  `${slot.dutyName} / ${slot.locationName} / ${slot.shiftName}${slot.teamName ? ` (${slot.teamName})` : ''}`;
