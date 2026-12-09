import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Appraisals,
  Competencies,
  EmployeeCompetences,
  Jobs,
  TrainingCourses,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  acknowledgeMyAppraisal,
  getMyAppraisal,
  listMyAppraisals,
  listMyCompetences,
  listMyTrainingSessions,
} from './self-service-development';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const me = { _id: 'u-e1', personId: 'e1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await Jobs.insertAsync({
    _id: 'j1',
    name: 'Cook',
    requirements: [
      { competencyId: 'hygiene', requiredLevel: 2, isMandatory: true },
      { competencyId: 'fire', requiredLevel: 1, isMandatory: false },
    ],
  } as any);
  await Competencies.insertAsync({ _id: 'hygiene', name: 'Food hygiene', isActive: true } as any);
  await Competencies.insertAsync({ _id: 'fire', name: 'Fire safety', isActive: true } as any);
  await Competencies.insertAsync({ _id: 'driving', name: 'Driving', isActive: true } as any);
  for (const _id of ['e1', 'e2']) {
    await People.insertAsync({ _id, isEmployee: true, sharedData: { name: _id }, employeeData: { jobId: 'j1' } } as any);
  }
  await People.insertAsync({ _id: 'boss', sharedData: { name: 'Boss' } } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('listMyCompetences', () => {
  it("shows where I stand against my job's requirements, then others I hold", async () => {
    const record = (personId: string, competencyId: string, level: number) =>
      EmployeeCompetences.insertAsync({
        personId,
        competencyId,
        level,
        achievedOn: day('2024-01-01'),
        source: 'manual',
        isCurrent: true,
      } as any);
    await record('e1', 'hygiene', 3);
    await record('e1', 'driving', 2);
    await record('e2', 'fire', 1);

    expect(
      (await listMyCompetences(me)).map(item => [item.competencyName, item.isRequired, item.level, item.status])
    ).toEqual([
      ['Food hygiene', true, 3, 'met'],
      ['Fire safety', true, null, 'missing'],
      ['Driving', false, 2, 'met'],
    ]);
  });
});

describe('listMyTrainingSessions', () => {
  it('lists the sessions I was on, without cancelled ones', async () => {
    await TrainingCourses.insertAsync({ _id: 'c1', title: 'Hygiene basics', isActive: true } as any);
    const session = (_id: string, status: string, scheduledOn: string, attendees: unknown[]) =>
      TrainingSessions.insertAsync({ _id, courseId: 'c1', status, scheduledOn: day(scheduledOn), trainerPersonId: 'boss', attendees } as any);
    await session('t1', 'completed', '2024-02-01', [{ personId: 'e1', attendance: 'present', result: 'pass', score: 80 }]);
    await session('t2', 'planned', '2024-07-01', [{ personId: 'e1' }, { personId: 'e2' }]);
    await session('t3', 'cancelled', '2024-03-01', [{ personId: 'e1' }]);
    await session('t4', 'completed', '2024-03-01', [{ personId: 'e2', attendance: 'absent' }]);

    const sessions = await listMyTrainingSessions(me);
    expect(sessions.map(item => item._id)).toEqual(['t2', 't1']);
    expect(sessions[1]).toMatchObject({
      title: 'Hygiene basics',
      trainerName: 'Boss',
      attendance: 'present',
      result: 'pass',
      score: 80,
    });
  });
});

describe('my appraisals', () => {
  const appraisal = (_id: string, personId: string, status: string) =>
    Appraisals.insertAsync({
      _id,
      personId,
      templateId: 'tpl',
      templateName: 'Annual review',
      type: 'annual',
      periodFrom: day('2023-01-01'),
      periodTo: day('2023-12-31'),
      reviewerPersonId: 'boss',
      ratingLabels: ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'],
      ratings: [{ criterionId: 'c1', title: 'Quality', weight: 1, rating: 4 }],
      overallRating: 4,
      status,
      version: 1,
    } as any);

  it('shows only my reviewed appraisals', async () => {
    await appraisal('a1', 'e1', 'reviewed');
    await appraisal('a2', 'e1', 'draft');
    await appraisal('a3', 'e1', 'submitted');
    await appraisal('a4', 'e2', 'reviewed');

    expect((await listMyAppraisals(me)).map(item => item._id)).toEqual(['a1']);
    expect(await getMyAppraisal(me, 'a2')).toBeNull();
    expect(await getMyAppraisal(me, 'a4')).toBeNull();
    expect(await getMyAppraisal(me, 'a1')).toMatchObject({
      reviewerName: 'Boss',
      ratings: [expect.objectContaining({ title: 'Quality', rating: 4, ratingLabel: 'Very good' })],
    });
  });

  it('acknowledges a reviewed appraisal as self, with my comments, once', async () => {
    await appraisal('a1', 'e1', 'reviewed');
    await appraisal('a4', 'e2', 'reviewed');

    expect(await acknowledgeMyAppraisal(me, 'a1', 'Thank you')).toMatchObject({
      status: 'acknowledged',
      ackMethod: 'self',
      employeeComments: 'Thank you',
    });
    await expect(acknowledgeMyAppraisal(me, 'a1')).rejects.toThrow('already');
    await expect(acknowledgeMyAppraisal(me, 'a4')).rejects.toThrow('not found');
  });
});
