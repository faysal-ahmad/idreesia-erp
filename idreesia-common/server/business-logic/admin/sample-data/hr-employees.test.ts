import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Appraisals,
  AppraisalTemplates,
  AuditChecklists,
  BenefitTypes,
  BonusRuns,
  BonusTypes,
  Competencies,
  EmployeeDayAttendances,
  EmploymentEvents,
  HrAudits,
  HrDocumentRevisions,
  HrDocuments,
  Inductions,
  InductionTemplates,
  Jobs,
  LeaveRequests,
  LeaveTypes,
  Loans,
  LoanWriteOffs,
  Ncrs,
  Salaries,
  SopRules,
  TrainingCourses,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

import { addCalendarDays, monthsInRange, todayInKarachi } from './common';
import { HR_EMPLOYEES_BASE_OPTIONS, addHrEmployeesBaseData } from './hr-employees-base';
import {
  HR_EMPLOYEES_TRANSACTIONAL_OPTIONS,
  addHrEmployeesTransactionalData,
} from './hr-employees-transactional';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

// Face recognition needs native OpenCV, which the people mutations pull in.
vi.mock('meteor/idreesia-common/server/business-logic/common/compute-image-vector-data', () => ({
  computeVectorFromImageBuffer: vi.fn(),
}));

// Photos: sharp is only installed for the web app, and the stock photos are
// Meteor assets; both are faked, so a photo just passes through.
vi.mock('sharp', () => {
  const sharp = () => {
    const pipeline = {
      rotate: () => pipeline,
      resize: () => pipeline,
      jpeg: () => pipeline,
      toBuffer: async () => Buffer.from('jpeg'),
    };
    return pipeline;
  };
  return { default: sharp };
});
vi.mock('./sample-image-assets', () => ({
  loadSampleImageAssets: async () => ({
    faces: ['ZmFjZS0x', 'ZmFjZS0y'],
    items: { 'basmati rice': 'cmljZQ==', 'a4 paper': 'cGFwZXI=' },
  }),
}));

const user = { _id: 'sa1' };
const SEED = 20261201;

// The range ends a little before the real today, since the roster locks
// days up to the real today only. Employees are hired relative to the real
// today too, so the range stays relative to it.
const today = addCalendarDays(todayInKarachi(), -2);
const fromDate = addCalendarDays(today, -30);
const toDate = addCalendarDays(today, -1);

const seedLocations = async () => {
  const raw = OrgLocations.rawCollection();
  await raw.insertOne({ _id: 'pakistan', name: 'Pakistan', type: 'country' });
  await raw.insertOne({
    _id: 'multan',
    name: 'Multan',
    type: 'city',
    parentId: 'pakistan',
    allParentIds: ['pakistan'],
  });
  await raw.insertOne({ _id: 'm1', name: 'Mehfil 1', type: 'mehfil', parentId: 'multan' });
};

const count = (summary: { label: string; count: number }[], label: string) =>
  summary.find(item => item.label === label)?.count ?? 0;

const addBase = (employeeCount = 12) =>
  addHrEmployeesBaseData(
    { include: [...HR_EMPLOYEES_BASE_OPTIONS], employeeCount },
    user,
    { seed: SEED }
  );

const addTransactional = (include = [...HR_EMPLOYEES_TRANSACTIONAL_OPTIONS], seed = SEED) =>
  addHrEmployeesTransactionalData({ fromDate, toDate, include }, user, { seed, today });

const errorCode = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
  return 'resolved';
};

const markedEntries = async () => {
  const records = (await EmployeeDayAttendances.find({}).fetchAsync()) as Array<{
    employees: Array<{ attendance?: string }>;
  }>;
  return records.flatMap(record => record.employees).filter(entry => entry.attendance).length;
};

beforeEach(async () => {
  await seedLocations();
});

afterEach(() => {
  delete process.env.ENVIRONMENT;
  vi.restoreAllMocks();
});

describe('production guard', () => {
  it('refuses both generators in production', async () => {
    process.env.ENVIRONMENT = 'production';
    expect(await errorCode(addBase())).toBe('FORBIDDEN');
    expect(await errorCode(addTransactional())).toBe('FORBIDDEN');
    expect(await Jobs.find({}).countAsync()).toBe(0);
  });

  it('refuses a range that ends after today', async () => {
    expect(
      await errorCode(
        addHrEmployeesTransactionalData(
          { fromDate, toDate: addCalendarDays(today, 1), include: ['LEAVES'] },
          user,
          { today }
        )
      )
    ).toBe('BAD_USER_INPUT');
  });
});

describe('addHrEmployeesBaseData', () => {
  it('makes the setup, employees in mixed states, the quality setup, documents and SOP rules', async () => {
    const result = await addBase();
    expect(result.messages).toEqual([]);

    expect(await Jobs.find({}).countAsync()).toBe(10);
    expect(await LeaveTypes.find({}).countAsync()).toBe(4);
    expect(await BonusTypes.find({}).countAsync()).toBe(3);
    expect(await BenefitTypes.find({}).countAsync()).toBe(3);

    const people = (await People.find({}).fetchAsync()) as any[];
    expect(people).toHaveLength(12);
    expect(people.every(person => person.sharedData?.imageKey)).toBe(true);
    expect(people.every(person => person.isKarkun && person.karkunData.cityLocationId === 'multan')).toBe(true);
    const statuses = people.map(person => person.employeeData?.employmentStatus);
    expect(statuses).toContain('probation');
    expect(statuses).toContain('confirmed');
    expect(statuses).toContain('exited');
    expect(people.some(person => person.employeeData?.reportsToPersonId)).toBe(true);
    expect(await EmploymentEvents.find({ eventType: 'joined' }).countAsync()).toBe(12);
    // Events carry their business dates, not the run's.
    const joined = (await EmploymentEvents.find({ eventType: 'joined' }).fetchAsync()) as any[];
    expect(joined.every(event => event.createdAt.getTime() === event.effectiveDate.getTime())).toBe(true);
    expect(count(result.summary, 'Employees hired')).toBe(12);

    expect(await Competencies.find({}).countAsync()).toBe(8);
    expect(await Jobs.find({ 'requirements.0': { $exists: true } }).countAsync()).toBeGreaterThan(0);
    expect(await TrainingCourses.find({}).countAsync()).toBe(5);
    expect(await InductionTemplates.find({ isActive: true }).countAsync()).toBe(2);
    // Hiring started each new employee's induction.
    expect(await Inductions.find({}).countAsync()).toBe(12);
    expect(await AppraisalTemplates.find({ isActive: true }).countAsync()).toBe(2);
    expect(await AuditChecklists.find({}).countAsync()).toBe(2);

    expect(await HrDocuments.find({}).countAsync()).toBe(8);
    expect(await HrDocuments.find({ status: 'obsolete' }).countAsync()).toBe(1);
    const revisionStatuses = new Set(
      ((await HrDocumentRevisions.find({}).fetchAsync()) as any[]).map(revision => revision.status)
    );
    expect([...revisionStatuses].sort()).toEqual(
      ['approved', 'draft', 'submitted', 'superseded', 'withdrawn'].sort()
    );
    expect(await HrDocumentRevisions.find({ returnReason: { $exists: true } }).countAsync()).toBe(1);

    const rules = (await SopRules.find({}).fetchAsync()) as any[];
    expect(rules.map(rule => rule.status).sort()).toEqual(
      ['approved', 'approved', 'approved', 'approved', 'draft', 'retired'].sort()
    );
  }, 120_000);

  it('makes only what is selected', async () => {
    const result = await addHrEmployeesBaseData({ include: ['SETUP'] }, user, { seed: SEED });
    expect(count(result.summary, 'Jobs')).toBe(10);
    expect(await People.find({}).countAsync()).toBe(0);
    expect(await HrDocuments.find({}).countAsync()).toBe(0);
    expect(await Competencies.find({}).countAsync()).toBe(0);
    expect(await SopRules.find({}).countAsync()).toBe(0);
  });

  it('skips setup records that already exist, and employees without jobs', async () => {
    const employees = await addHrEmployeesBaseData({ include: ['EMPLOYEES'] }, user, { seed: SEED });
    expect(employees.messages.join(' ')).toMatch(/no jobs/);
    expect(await People.find({}).countAsync()).toBe(0);

    await addHrEmployeesBaseData({ include: ['SETUP'] }, user, { seed: SEED });
    const again = await addHrEmployeesBaseData({ include: ['SETUP', 'SOP_RULES'] }, user, { seed: SEED });
    expect(count(again.summary, 'Jobs')).toBe(0);
    expect(await Jobs.find({}).countAsync()).toBe(10);
    expect(again.messages.join(' ')).toMatch(/no approved SOP/);
  });
});

describe('addHrEmployeesTransactionalData', () => {
  it('reports missing base data instead of throwing', async () => {
    const result = await addTransactional();
    expect(result.messages.length).toBeGreaterThanOrEqual(HR_EMPLOYEES_TRANSACTIONAL_OPTIONS.length);
    expect(result.messages.every(message => /skipped/.test(message))).toBe(true);
    expect(await LeaveRequests.find({}).countAsync()).toBe(0);
  });

  it('makes a month of data in every state, and re-running attendance and salaries adds nothing', async () => {
    await addBase();
    const result = await addTransactional();
    expect(result.messages).toEqual([]);

    expect(await markedEntries()).toBeGreaterThan(0);
    expect(count(result.summary, 'Attendance marked present')).toBeGreaterThan(0);

    const leaveStatuses = new Set(
      ((await LeaveRequests.find({}).fetchAsync()) as any[]).map(request => request.status)
    );
    expect([...leaveStatuses].sort()).toEqual(['approved', 'cancelled', 'rejected', 'submitted']);

    const months = monthsInRange(fromDate, toDate);
    for (const month of months) {
      expect(await Salaries.find({ month }).countAsync()).toBeGreaterThan(0);
    }

    const loanStatuses = new Set(((await Loans.find({}).fetchAsync()) as any[]).map(loan => loan.status));
    for (const status of ['requested', 'rejected', 'cancelled', 'approved', 'active']) {
      expect(loanStatuses).toContain(status);
    }
    const writeOffStatuses = ((await LoanWriteOffs.find({}).fetchAsync()) as any[]).map(item => item.status);
    expect(writeOffStatuses.sort()).toEqual(['approved', 'rejected', 'requested']);

    const runStatuses = new Set(((await BonusRuns.find({}).fetchAsync()) as any[]).map(item => item.status));
    for (const status of ['draft', 'submitted', 'approved', 'paid', 'cancelled']) {
      expect(runStatuses).toContain(status);
    }
    expect(await BonusRuns.find({ returnReason: { $exists: true } }).countAsync()).toBe(1);

    const sessionStatuses = new Set(
      ((await TrainingSessions.find({}).fetchAsync()) as any[]).map(item => item.status)
    );
    expect([...sessionStatuses].sort()).toEqual(['cancelled', 'completed', 'planned']);

    const appraisalStatuses = new Set(((await Appraisals.find({}).fetchAsync()) as any[]).map(item => item.status));
    for (const status of ['draft', 'submitted', 'reviewed', 'acknowledged', 'closed', 'cancelled']) {
      expect(appraisalStatuses).toContain(status);
    }

    const ncrStatuses = new Set(((await Ncrs.find({}).fetchAsync()) as any[]).map(item => item.status));
    for (const status of ['open', 'investigating', 'action-planned', 'implemented', 'verified', 'closed', 'cancelled']) {
      expect(ncrStatuses).toContain(status);
    }
    expect(await Ncrs.find({ source: 'audit' }).countAsync()).toBe(1);

    const auditStatuses = new Set(((await HrAudits.find({}).fetchAsync()) as any[]).map(item => item.status));
    expect([...auditStatuses].sort()).toEqual(['cancelled', 'completed', 'in-progress', 'planned']);

    expect(count(result.summary, 'Induction items completed')).toBeGreaterThan(0);
    expect(count(result.summary, 'Document acknowledgements')).toBeGreaterThan(0);
    expect(count(result.summary, 'SOP rules checked')).toBe(4);

    // Records carry their business dates.
    const leave = (await LeaveRequests.findOneAsync({ status: 'rejected' })) as any;
    expect(leave.createdAt.getTime()).toBeLessThan(Date.now() - 86400000);

    const marked = await markedEntries();
    const salaryRows = await Salaries.find({}).countAsync();
    const again = await addTransactional(['ATTENDANCE', 'SALARIES'], SEED + 1);
    expect(again.messages).toEqual([]);
    expect(await markedEntries()).toBe(marked);
    expect(await Salaries.find({}).countAsync()).toBe(salaryRows);
    expect(count(again.summary, 'Salary rows')).toBe(0);
    expect(count(again.summary, 'Attendance marked present')).toBe(0);
  }, 300_000);
});
