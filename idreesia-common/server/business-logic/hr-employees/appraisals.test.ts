import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import { Appraisals, AppraisalTemplates } from 'meteor/idreesia-common/server/collections/hr';

import {
  cancelAppraisal,
  closeAppraisal,
  computeOverallRating,
  createAppraisal,
  createAppraisalTemplate,
  filterWithoutProbationAppraisal,
  getProbationAppraisal,
  recordAppraisalAcknowledgement,
  removeAppraisalTemplate,
  returnAppraisal,
  reviewAppraisal,
  searchAppraisals,
  seedProbationReviewTemplate,
  submitAppraisal,
  updateAppraisal,
  updateAppraisalTemplate,
} from './appraisals';
import { createTrainingCourse } from './training';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const person = (id: string, employeeData: Record<string, unknown>, isEmployee = true) =>
  People.insertAsync({ _id: id, isEmployee, sharedData: { name: id }, employeeData } as any);

const criteria = [
  { title: 'Quality of work', weight: 2 },
  { title: 'Punctuality' },
];

const template = (values: Record<string, unknown> = {}) =>
  createAppraisalTemplate(
    { name: 'Probation review', type: 'probation', criteria, isActive: true, ...values } as any,
    user
  );

let templateId: string;

const draft = (personId = 'ali', values: Record<string, unknown> = {}) =>
  createAppraisal(
    {
      personId,
      templateId,
      periodFrom: day('2024-03-01'),
      periodTo: day('2024-05-31'),
      ...values,
    },
    user
  );

const rateAll = async (_id: string, version: number, ratings = [4, 3]) => {
  const appraisal = await Appraisals.findOneAsync(_id);
  return updateAppraisal(
    _id,
    version,
    {
      periodFrom: appraisal!.periodFrom,
      periodTo: appraisal!.periodTo,
      reviewerPersonId: appraisal!.reviewerPersonId,
      ratings: appraisal!.ratings.map((item, index) => ({
        criterionId: item.criterionId,
        rating: ratings[index],
      })),
    },
    user
  );
};

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await person('boss', { jobId: 'cook' });
  await person('ali', {
    jobId: 'cook',
    employmentStatus: 'probation',
    employmentStartDate: day('2024-03-01'),
    reportsToPersonId: 'boss',
  });
  await person('bilal', {
    jobId: 'guard',
    employmentStatus: 'probation',
    employmentStartDate: day('2024-04-01'),
  });
  await person('gone', { jobId: 'cook' }, false);
  templateId = (await template())!._id;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('templates', () => {
  it('fills in the default rating labels and needs criteria', async () => {
    const saved = await AppraisalTemplates.findOneAsync(templateId);
    expect(saved!.ratingLabels).toHaveLength(5);
    expect(saved!.criteria.map(item => item.title)).toEqual(['Quality of work', 'Punctuality']);
    await expect(template({ criteria: [] })).rejects.toThrow(/at least one criterion/);
    await expect(template({ ratingLabels: ['Bad', 'Good'] })).rejects.toThrow(/each rating from 1 to 5/);
    await expect(template({ criteria: [{ title: 'X', weight: 0 }] })).rejects.toThrow(/more than 0/);
  });

  it('can only remove an unused template, and appraisals keep their copy', async () => {
    const created = await draft();
    await expect(removeAppraisalTemplate(templateId, user)).rejects.toThrow(/Mark it inactive/);
    await updateAppraisalTemplate(
      templateId,
      { name: 'Renamed', type: 'probation', criteria: [{ title: 'New' }], isActive: false },
      user
    );
    const appraisal = await Appraisals.findOneAsync(created!._id);
    expect(appraisal!.templateName).toBe('Probation review');
    expect(appraisal!.ratings.map(item => item.title)).toEqual(['Quality of work', 'Punctuality']);
    await expect(draft('bilal')).rejects.toThrow(/inactive/);
  });
});

describe('appraisals', () => {
  it('starts as a draft for a current employee, reviewed by their manager', async () => {
    const created = await draft();
    expect(created).toMatchObject({
      personId: 'ali',
      type: 'probation',
      reviewerPersonId: 'boss',
      status: 'draft',
      version: 1,
    });
    expect(created!.ratings).toHaveLength(2);
    await expect(draft('gone')).rejects.toThrow(/current employees/);
    await expect(
      draft('ali', { periodFrom: day('2024-06-01'), periodTo: day('2024-05-01') })
    ).rejects.toThrow(/can not end before/);
  });

  it('saves ratings only in range and with a fresh version', async () => {
    const created = await draft();
    const [first] = created!.ratings;
    await expect(
      updateAppraisal(
        created!._id,
        1,
        { ...created!, ratings: [{ criterionId: first.criterionId, rating: 6 }] } as any,
        user
      )
    ).rejects.toThrow(/from 1 to 5/);
    await rateAll(created!._id, 1);
    await expect(rateAll(created!._id, 1)).rejects.toThrow(/changed by someone else/);
  });

  it('refuses a recommended course that does not exist', async () => {
    const created = await draft();
    await expect(
      updateAppraisal(created!._id, 1, { ...created!, recommendedCourseIds: ['nope'] } as any, user)
    ).rejects.toThrow(/courses was not found/);
    const course = await createTrainingCourse(
      { title: 'Customer care', competencies: [], deliveryType: 'internal', isActive: true },
      user
    );
    const saved = await updateAppraisal(
      created!._id,
      1,
      { ...created!, recommendedCourseIds: [course!._id, course!._id] } as any,
      user
    );
    expect(saved!.recommendedCourseIds).toEqual([course!._id]);
  });

  it('goes through submit, return, review, acknowledgement and close', async () => {
    const created = await draft();
    await expect(submitAppraisal(created!._id, user)).rejects.toThrow(/Rate every criterion/);
    await rateAll(created!._id, 1, [4, 1]);
    const submitted = await submitAppraisal(created!._id, user);
    // (4 * 2 + 1 * 1) / 3
    expect(submitted).toMatchObject({ status: 'submitted', overallRating: 3 });

    await expect(returnAppraisal(created!._id, '', user)).rejects.toThrow(/reason/);
    const returned = await returnAppraisal(created!._id, 'Punctuality looks wrong', user);
    expect(returned).toMatchObject({ status: 'draft', returnReason: 'Punctuality looks wrong' });
    await rateAll(created!._id, returned!.version, [4, 4]);
    await submitAppraisal(created!._id, user);

    await expect(recordAppraisalAcknowledgement(created!._id, null, null, user)).rejects.toThrow();
    const reviewed = await reviewAppraisal(created!._id, 'Agreed', user);
    expect(reviewed).toMatchObject({ status: 'reviewed', reviewerComments: 'Agreed', overallRating: 4 });

    await expect(
      recordAppraisalAcknowledgement(created!._id, day('2024-07-01'), null, user)
    ).rejects.toThrow(/future/);
    const acknowledged = await recordAppraisalAcknowledgement(
      created!._id,
      day('2024-06-14'),
      'Thank you',
      user
    );
    expect(acknowledged).toMatchObject({
      status: 'acknowledged',
      acknowledgedAt: day('2024-06-14'),
      ackMethod: 'hr-recorded',
      employeeComments: 'Thank you',
    });
    const closed = await closeAppraisal(created!._id, user);
    expect(closed!.status).toBe('closed');
    await expect(cancelAppraisal(created!._id, null, user)).rejects.toThrow();
    await expect(updateAppraisal(created!._id, closed!.version, created! as any, user)).rejects.toThrow(
      /Only a draft/
    );
  });

  it('can be cancelled before it is closed', async () => {
    const created = await draft();
    const cancelled = await cancelAppraisal(created!._id, 'Wrong template', user);
    expect(cancelled).toMatchObject({ status: 'cancelled', cancellationReason: 'Wrong template' });
  });

  it('is searched by status, type, person and job', async () => {
    await draft('ali');
    const bilal = await draft('bilal');
    await cancelAppraisal(bilal!._id, null, user);
    expect((await searchAppraisals({ statuses: ['draft'] })).data.map(a => a.personId)).toEqual(['ali']);
    expect((await searchAppraisals({ jobId: 'guard' })).totalResults).toBe(1);
    expect((await searchAppraisals({ type: 'annual' })).totalResults).toBe(0);
  });
});

describe('probation', () => {
  it('finds the latest probation appraisal of the current employment', async () => {
    expect(await getProbationAppraisal('ali')).toBeUndefined();
    const created = await draft();
    expect((await getProbationAppraisal('ali'))!._id).toBe(created!._id);
    await cancelAppraisal(created!._id, null, user);
    expect(await getProbationAppraisal('ali')).toBeUndefined();

    // One from an earlier employment doesn't count.
    await draft('bilal', { periodFrom: day('2023-01-01'), periodTo: day('2023-03-31') });
    expect(await getProbationAppraisal('bilal')).toBeUndefined();
    expect(await filterWithoutProbationAppraisal(['ali', 'bilal'])).toEqual(['ali', 'bilal']);
    await draft('ali');
    expect(await filterWithoutProbationAppraisal(['ali', 'bilal'])).toEqual(['bilal']);
  });
});

describe('overall rating', () => {
  it('is the weighted average, weighting 1 when none is set', () => {
    expect(computeOverallRating([{ rating: 5, weight: 3 }, { rating: 2 }])).toBe(4.25);
    expect(computeOverallRating([{ rating: 3 }, { rating: 4 }, { rating: 4 }])).toBe(3.67);
    expect(computeOverallRating([])).toBeNull();
  });
});

describe('seeding', () => {
  it('adds an inactive probation review template once', async () => {
    await AppraisalTemplates.removeAsync({});
    await seedProbationReviewTemplate();
    await seedProbationReviewTemplate();
    const seeded = await AppraisalTemplates.find({}).fetchAsync();
    expect(seeded).toHaveLength(1);
    expect(seeded[0]).toMatchObject({ name: 'Probation review', type: 'probation', isActive: false });
    expect(seeded[0].criteria).toHaveLength(5);
  });
});
