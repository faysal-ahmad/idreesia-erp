import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Appraisals,
  EmployeeCompetences,
  Jobs,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

import { createCompetency, setJobRequirements, updateCompetency } from './competencies';
import { recordCompetence } from './employee-competences';
import {
  addTrainingAttendees,
  cancelTrainingSession,
  completeTrainingSession,
  createTrainingCourse,
  createTrainingSession,
  getEffectivenessDueDate,
  getTrainingNeeds,
  recordTrainingEffectiveness,
  removeTrainingAttendee,
  removeTrainingCourse,
  searchTrainingSessions,
  updateTrainingSession,
} from './training';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

let hygiene: string;
let cooking: string;
let courseId: string;

const person = (id: string, employeeData: Record<string, unknown>, isEmployee = true) =>
  People.insertAsync({ _id: id, isEmployee, sharedData: { name: id }, employeeData } as any);

const newSession = (values: Record<string, unknown> = {}) =>
  createTrainingSession(
    { courseId, scheduledOn: day('2024-06-10'), attendeePersonIds: ['ali', 'bilal'], ...values } as any,
    user
  );

const current = (personId: string, competencyId: string) =>
  EmployeeCompetences.findOneAsync({ personId, competencyId, isCurrent: true });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  hygiene = (await createCompetency(
    { name: 'Food Hygiene', category: 'certification', validityMonths: 24, isActive: true },
    user
  ))!._id;
  cooking = (await createCompetency({ name: 'Cooking', category: 'skill', isActive: true }, user))!._id;
  await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  await setJobRequirements(
    'cook',
    [
      { competencyId: hygiene, requiredLevel: 1, isMandatory: true },
      { competencyId: cooking, requiredLevel: 3, isMandatory: true },
    ],
    null,
    user
  );
  await person('ali', { jobId: 'cook' });
  await person('bilal', { jobId: 'cook' });
  await person('chand', { jobId: 'cook' });
  await person('gone', { jobId: 'cook' }, false);
  courseId = (await createTrainingCourse(
    {
      title: 'Food Hygiene Level 1',
      competencies: [{ competencyId: hygiene, level: 2 }],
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
    await expect(removeTrainingCourse(courseId, user)).rejects.toThrow(/Mark it inactive/);
  });

  it('refuses an inactive competency', async () => {
    await updateCompetency(cooking, { name: 'Cooking', category: 'skill', isActive: false }, user);
    await expect(
      createTrainingCourse(
        {
          title: 'Kitchen',
          competencies: [{ competencyId: cooking, level: 3 }],
          deliveryType: 'internal',
          isActive: true,
        },
        user
      )
    ).rejects.toThrow(/inactive/);
  });
});

describe('sessions', () => {
  it('takes the course title and only current employees', async () => {
    const session = await newSession();
    expect(session!.title).toBe('Food Hygiene Level 1');
    expect(session!.attendees.map(a => a.personId)).toEqual(['ali', 'bilal']);
    await expect(newSession({ attendeePersonIds: ['gone'] })).rejects.toThrow(/current employees/);
  });

  it('adds and removes attendees only while planned, skipping people already on it', async () => {
    const session = await newSession();
    const added = await addTrainingAttendees(session!._id, ['bilal', 'chand'], user);
    expect(added!.attendees.map(a => a.personId)).toEqual(['ali', 'bilal', 'chand']);
    const removed = await removeTrainingAttendee(session!._id, 'bilal', user);
    expect(removed!.attendees.map(a => a.personId)).toEqual(['ali', 'chand']);
    await cancelTrainingSession(session!._id, 'Trainer unwell', user);
    await expect(addTrainingAttendees(session!._id, ['bilal'], user)).rejects.toThrow(/planned/);
  });

  it('refuses a stale edit', async () => {
    const session = await newSession();
    await updateTrainingSession(session!._id, 1, { scheduledOn: day('2024-06-11'), venue: 'Hall' }, user);
    await expect(
      updateTrainingSession(session!._id, 1, { scheduledOn: day('2024-06-12') }, user)
    ).rejects.toThrow(/changed by someone else/);
    await expect(
      updateTrainingSession(session!._id, 2, { scheduledOn: day('2024-06-12'), endsOn: day('2024-06-11') }, user)
    ).rejects.toThrow(/end before it starts/);
  });

  it('can only be cancelled while planned', async () => {
    const session = await newSession();
    const cancelled = await cancelTrainingSession(session!._id, null, user);
    expect(cancelled!.status).toBe('cancelled');
    await expect(cancelTrainingSession(session!._id, null, user)).rejects.toThrow(/no longer/);
  });

  it('filters by status, course, attendee and dates', async () => {
    await newSession();
    await newSession({ scheduledOn: day('2024-05-01'), attendeePersonIds: ['chand'] });
    expect((await searchTrainingSessions({ personId: 'chand' })).totalResults).toBe(1);
    expect((await searchTrainingSessions({ fromDate: '2024-06-01' })).totalResults).toBe(1);
    expect((await searchTrainingSessions({ statuses: ['planned'], courseId })).totalResults).toBe(2);
  });
});

describe('completing a session', () => {
  const results = [
    { personId: 'ali', attendance: 'present', result: 'pass', score: 80 },
    { personId: 'bilal', attendance: 'present', result: 'fail' },
  ];

  it('records results and gives the competencies to those who passed', async () => {
    const session = await newSession({ endsOn: day('2024-06-11') });
    const completed = await completeTrainingSession(session!._id, 1, results, user);
    expect(completed!.status).toBe('completed');
    expect(completed!.attendees).toEqual([
      { personId: 'ali', attendance: 'present', result: 'pass', score: 80 },
      { personId: 'bilal', attendance: 'present', result: 'fail' },
    ]);
    const granted = await current('ali', hygiene);
    expect(granted).toMatchObject({
      level: 2,
      source: 'training',
      trainingSessionId: session!._id,
      achievedOn: day('2024-06-11'),
      expiresOn: day('2026-06-11'),
    });
    expect(await current('bilal', hygiene)).toBeUndefined();
  });

  it("marks an absent attendee not assessed, whatever result was sent", async () => {
    const session = await newSession();
    const completed = await completeTrainingSession(
      session!._id,
      1,
      [
        { personId: 'ali', attendance: 'absent', result: 'pass', score: 90 },
        { personId: 'bilal', attendance: 'present', result: 'pass' },
      ],
      user
    );
    expect(completed!.attendees[0]).toEqual({ personId: 'ali', attendance: 'absent', result: 'n/a' });
    expect(await current('ali', hygiene)).toBeUndefined();
    expect(await current('bilal', hygiene)).toBeDefined();
  });

  it('renews a record without lowering the level of one still valid', async () => {
    await recordCompetence(
      { personId: 'ali', competencyId: hygiene, level: 4, achievedOn: day('2023-01-01') },
      user
    );
    const session = await newSession();
    await completeTrainingSession(session!._id, 1, results, user);
    const renewed = await current('ali', hygiene);
    expect(renewed).toMatchObject({ level: 4, achievedOn: day('2024-06-10'), source: 'training' });
    expect(await EmployeeCompetences.find({ personId: 'ali' }).countAsync()).toBe(2);
  });

  it('needs every attendee, a stable version and a session that has started', async () => {
    const session = await newSession();
    await expect(
      completeTrainingSession(session!._id, 1, [results[0]], user)
    ).rejects.toThrow(/every attendee/);
    await expect(completeTrainingSession(session!._id, 7, results, user)).rejects.toThrow(
      /changed by someone else/
    );
    const future = await newSession({ scheduledOn: day('2024-07-01') });
    await expect(completeTrainingSession(future!._id, 1, results, user)).rejects.toThrow(
      /before it takes place/
    );
    const empty = await newSession({ attendeePersonIds: [] });
    await expect(completeTrainingSession(empty!._id, 1, [], user)).rejects.toThrow(/Add the attendees/);
  });

  it('does not give competencies to someone who left before completion', async () => {
    const session = await newSession();
    await People.updateAsync('ali', { $set: { isEmployee: false } });
    await completeTrainingSession(session!._id, 1, results, user);
    expect(await current('ali', hygiene)).toBeUndefined();
    expect((await TrainingSessions.findOneAsync(session!._id))!.status).toBe('completed');
  });

  it('rolls everything back when recording a competence fails', async () => {
    const session = await newSession();
    vi.spyOn(EmployeeCompetences, 'insertAsync').mockRejectedValueOnce(new Error('disk full'));
    await expect(completeTrainingSession(session!._id, 1, results, user)).rejects.toThrow('disk full');
    expect((await TrainingSessions.findOneAsync(session!._id))!.status).toBe('planned');
    expect(await EmployeeCompetences.find({}).countAsync()).toBe(0);
  });
});

describe('training needs', () => {
  it('groups people with gaps under the courses that close them', async () => {
    // ali already holds hygiene; bilal and chand don't.
    await recordCompetence(
      { personId: 'ali', competencyId: hygiene, level: 1, achievedOn: day('2024-01-01') },
      user
    );
    // A course at too low a level doesn't count.
    await createTrainingCourse(
      {
        title: 'Basic Cooking',
        competencies: [{ competencyId: cooking, level: 2 }],
        deliveryType: 'internal',
        isActive: true,
      },
      user
    );
    const needs = await getTrainingNeeds();
    expect(needs).toEqual([
      {
        courseId,
        people: [
          { personId: 'bilal', competencyIds: [hygiene], appraisalId: null },
          { personId: 'chand', competencyIds: [hygiene], appraisalId: null },
        ],
      },
    ]);
  });

  it('adds people a reviewed appraisal recommended the course for, until they pass it', async () => {
    await recordCompetence(
      { personId: 'ali', competencyId: hygiene, level: 1, achievedOn: day('2024-01-01') },
      user
    );
    const appraisal = (base: Record<string, unknown>) =>
      Appraisals.insertAsync({
        templateId: 't',
        templateName: 'Annual',
        type: 'annual',
        periodFrom: day('2023-06-01'),
        periodTo: day('2024-05-31'),
        ratingLabels: ['1', '2', '3', '4', '5'],
        ratings: [],
        recommendedCourseIds: [courseId],
        version: 1,
        ...base,
      } as any);
    const reviewed = await appraisal({ personId: 'ali', status: 'reviewed', reviewedAt: day('2024-06-01') });
    await appraisal({ personId: 'bilal', status: 'draft' });
    await appraisal({ personId: 'gone', status: 'closed', reviewedAt: day('2024-06-01') });

    const needs = await getTrainingNeeds();
    expect(needs[0].people).toEqual([
      { personId: 'bilal', competencyIds: [hygiene], appraisalId: null },
      { personId: 'chand', competencyIds: [hygiene], appraisalId: null },
      { personId: 'ali', competencyIds: [], appraisalId: reviewed },
    ]);

    const session = await newSession({ attendeePersonIds: ['ali'] });
    await completeTrainingSession(
      session!._id,
      1,
      [{ personId: 'ali', attendance: 'present', result: 'pass' }],
      user
    );
    expect((await getTrainingNeeds())[0].people.map(p => p.personId)).toEqual(['bilal', 'chand']);
  });
});

describe('effectiveness', () => {
  const complete = async () => {
    const session = await newSession();
    return completeTrainingSession(
      session!._id,
      1,
      [
        { personId: 'ali', attendance: 'present', result: 'pass' },
        { personId: 'bilal', attendance: 'absent' },
      ],
      user
    );
  };

  it('is recorded only for attendees present at a completed session', async () => {
    const planned = await newSession();
    await expect(
      recordTrainingEffectiveness(planned!._id, 'ali', { rating: 4 }, user)
    ).rejects.toThrow(/only for completed sessions/);
    const session = await complete();
    await expect(
      recordTrainingEffectiveness(session!._id, 'bilal', { rating: 4 }, user)
    ).rejects.toThrow(/people who attended/);
    await expect(
      recordTrainingEffectiveness(session!._id, 'chand', { rating: 4 }, user)
    ).rejects.toThrow(/did not attend/);
    await expect(
      recordTrainingEffectiveness(session!._id, 'ali', { rating: 6 }, user)
    ).rejects.toThrow(/from 1 to 5/);
    await expect(
      recordTrainingEffectiveness(session!._id, 'ali', { rating: 3, evaluatedOn: day('2024-06-01') }, user)
    ).rejects.toThrow(/before the session/);

    const saved = await recordTrainingEffectiveness(
      session!._id,
      'ali',
      { rating: 4, remarks: 'Applies it daily', evaluatedOn: day('2024-06-14') },
      user
    );
    expect(saved!.attendees[0].effectiveness).toEqual({
      rating: 4,
      remarks: 'Applies it daily',
      evaluatedOn: day('2024-06-14'),
      evaluatedBy: 'u1',
    });
  });

  it('falls due the configured number of days after completion', async () => {
    const session = await complete();
    expect(getEffectivenessDueDate(session!, 90)!.getTime()).toBe(
      new Date(2024, 8, 13).getTime()
    );
    expect((await searchTrainingSessions({ effectivenessDue: true })).totalResults).toBe(0);

    vi.setSystemTime(new Date('2024-09-14T10:00:00Z'));
    expect((await searchTrainingSessions({ effectivenessDue: true })).totalResults).toBe(1);
    await recordTrainingEffectiveness(session!._id, 'ali', { rating: 2 }, user);
    expect((await searchTrainingSessions({ effectivenessDue: true })).totalResults).toBe(0);
  });
});
