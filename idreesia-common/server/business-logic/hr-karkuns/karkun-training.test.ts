import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunCompetences,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { createKarkunCompetency, setDutyRequirements } from './karkun-competencies';
import { recordKarkunCompetence } from './karkun-competences';
import {
  addKarkunTrainingAttendees,
  cancelKarkunTrainingSession,
  completeKarkunTrainingSession,
  createKarkunTrainingCourse,
  createKarkunTrainingSession,
  getKarkunTrainingNeeds,
  removeKarkunTrainingAttendee,
  removeKarkunTrainingCourse,
  searchKarkunTrainingSessions,
  updateKarkunTrainingSession,
} from './karkun-training';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

let firstAid: string;
let courseId: string;

const karkun = (id: string, isKarkun = true) =>
  People.insertAsync({ _id: id, isKarkun, sharedData: { name: id } } as any);

const newSession = (values: Record<string, unknown> = {}) =>
  createKarkunTrainingSession(
    {
      courseId,
      scheduledOn: day('2024-06-10'),
      attendeePersonIds: ['ali', 'bilal'],
      ...values,
    } as any,
    user
  );

const current = (personId: string, competencyId: string) =>
  KarkunCompetences.findOneAsync({ personId, competencyId, isCurrent: true });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  firstAid = (await createKarkunCompetency(
    { name: 'First Aid', category: 'certification', validityMonths: 24, isActive: true },
    user
  ))!._id;
  await Duties.insertAsync({ _id: 'medical', name: 'Medical', isMehfilDuty: false } as any);
  await setDutyRequirements(
    'medical',
    [{ competencyId: firstAid, requiredLevel: 2, isMandatory: true }],
    user
  );
  await karkun('ali');
  await karkun('bilal');
  await karkun('chand');
  await karkun('visitor', false);
  await Teams.insertAsync({
    _id: 'medics',
    name: 'Medics',
    dutyId: 'medical',
    members: [{ karkunId: 'ali' }, { karkunId: 'bilal' }],
  } as any);
  courseId = (await createKarkunTrainingCourse(
    {
      title: 'First Aid Basics',
      competencies: [{ competencyId: firstAid, level: 2 }],
      deliveryType: 'external',
      durationHours: 6,
      isActive: true,
    },
    user
  ))!._id;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('courses', () => {
  it('blocks removing a course with sessions', async () => {
    await newSession();
    await expect(removeKarkunTrainingCourse(courseId, user)).rejects.toThrow(/Mark it inactive/);
  });
});

describe('sessions', () => {
  it('takes the course title and only karkuns', async () => {
    const session = await newSession();
    expect(session!.title).toBe('First Aid Basics');
    await expect(newSession({ attendeePersonIds: ['visitor'] })).rejects.toThrow(/Only karkuns/);
  });

  it('adds and removes attendees only while planned', async () => {
    const session = await newSession();
    const added = await addKarkunTrainingAttendees(session!._id, ['bilal', 'chand'], user);
    expect(added!.attendees.map(a => a.personId)).toEqual(['ali', 'bilal', 'chand']);
    const removed = await removeKarkunTrainingAttendee(session!._id, 'bilal', user);
    expect(removed!.attendees.map(a => a.personId)).toEqual(['ali', 'chand']);
    await cancelKarkunTrainingSession(session!._id, 'Trainer unwell', user);
    await expect(addKarkunTrainingAttendees(session!._id, ['bilal'], user)).rejects.toThrow(/planned/);
  });

  it('refuses a stale edit', async () => {
    const session = await newSession();
    await updateKarkunTrainingSession(session!._id, 1, { scheduledOn: day('2024-06-11') }, user);
    await expect(
      updateKarkunTrainingSession(session!._id, 1, { scheduledOn: day('2024-06-12') }, user)
    ).rejects.toThrow(/changed by someone else/);
  });

  it('filters by status, attendee and dates', async () => {
    await newSession();
    await newSession({ scheduledOn: day('2024-05-01'), attendeePersonIds: ['chand'] });
    expect((await searchKarkunTrainingSessions({ personId: 'chand' })).totalResults).toBe(1);
    expect((await searchKarkunTrainingSessions({ fromDate: '2024-06-01' })).totalResults).toBe(1);
    expect((await searchKarkunTrainingSessions({ statuses: ['planned'] })).totalResults).toBe(2);
  });
});

describe('completing a session', () => {
  it('gives the competencies to karkuns who attended and passed', async () => {
    const session = await newSession({ endsOn: day('2024-06-11') });
    const completed = await completeKarkunTrainingSession(
      session!._id,
      1,
      [
        { personId: 'ali', attendance: 'present', result: 'pass' },
        { personId: 'bilal', attendance: 'present', result: 'fail' },
      ],
      user
    );
    expect(completed!.status).toBe('completed');
    expect(await current('ali', firstAid)).toMatchObject({
      level: 2,
      source: 'training',
      trainingSessionId: session!._id,
      achievedOn: day('2024-06-11'),
      expiresOn: day('2026-06-11'),
    });
    expect(await current('bilal', firstAid)).toBeUndefined();
  });

  it('refuses a stale completion and missing attendees', async () => {
    const session = await newSession();
    await expect(
      completeKarkunTrainingSession(
        session!._id,
        1,
        [{ personId: 'ali', attendance: 'present', result: 'pass' }],
        user
      )
    ).rejects.toThrow(/every attendee/);
    await expect(
      completeKarkunTrainingSession(session!._id, 5, [], user)
    ).rejects.toThrow(/changed by someone else/);
  });
});

describe('training needs', () => {
  it("lists karkuns with gaps against their duties' requirements", async () => {
    await recordKarkunCompetence(
      { personId: 'bilal', competencyId: firstAid, level: 2, achievedOn: day('2024-01-01') },
      user
    );
    const needs = await getKarkunTrainingNeeds({ dutyId: 'medical' });
    expect(needs).toHaveLength(1);
    expect(needs[0].courseId).toBe(courseId);
    expect(needs[0].people).toEqual([{ personId: 'ali', competencyIds: [firstAid] }]);
  });
});
