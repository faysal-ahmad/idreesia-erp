import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createWorkbookBuffer } from 'meteor/idreesia-common/server/business-logic/common/excel-exporter';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { EmploymentEvents, Jobs } from 'meteor/idreesia-common/server/collections/hr';

import { createCompetency, setJobRequirements } from './competencies';
import { recordCompetence } from './employee-competences';
import { addNcrAction, createNcr } from './ncrs';
import { getQmsAlerts, getQmsDashboard } from './qms-dashboard';
import { exportHrQmsDashboard } from './qms-exporters';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);
// exceljs is installed for the Meteor app only: record the rows instead.
vi.mock('meteor/idreesia-common/server/business-logic/common/excel-exporter', () => ({
  createWorkbookBuffer: vi.fn(async () => Buffer.from('xlsx')),
}));

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const person = (id: string, employeeData: Record<string, unknown>, isEmployee = true) =>
  People.insertAsync({ _id: id, isEmployee, sharedData: { name: id }, employeeData } as any);

const event = (personId: string, eventType: string, effectiveDate: Date) =>
  EmploymentEvents.insertAsync({ personId, eventType, effectiveDate } as any);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  const hygiene = (await createCompetency(
    { name: 'Food Hygiene', category: 'certification', isActive: true },
    user
  ))!._id;
  await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  await setJobRequirements(
    'cook',
    [{ competencyId: hygiene, requiredLevel: 1, isMandatory: true }],
    null,
    user
  );
  await person('ali', { jobId: 'cook', employmentStatus: 'confirmed' });
  await person('bilal', { jobId: 'cook', employmentStatus: 'confirmed' });
  await recordCompetence(
    { personId: 'ali', competencyId: hygiene, level: 1, achievedOn: day('2024-01-01') },
    user
  );
  // Confirmed after probation; one left on probation; one left after confirmation.
  await event('ali', 'joined', day('2023-09-01'));
  await event('ali', 'confirmed', day('2023-12-01'));
  await person('gone', { jobId: 'cook' }, false);
  await event('gone', 'joined', day('2024-01-01'));
  await event('gone', 'exited', day('2024-02-01'));
  await person('left', { jobId: 'cook' }, false);
  await event('left', 'joined', day('2022-01-01'));
  await event('left', 'confirmed', day('2022-04-01'));
  await event('left', 'exited', day('2024-03-01'));
  const ncr = await createNcr(
    { title: 'Late', source: 'other', severity: 'minor', description: 'Late' },
    { canSeeRestricted: true },
    user
  );
  await addNcrAction(ncr!._id, { description: 'Fix', dueDate: day('2024-06-01') }, { canSeeRestricted: true }, user);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the dashboard', () => {
  it('works out the key figures', async () => {
    const dashboard = await getQmsDashboard();
    expect(dashboard.headcount).toBe(2);
    expect(dashboard.competence).toMatchObject({ required: 2, met: 1, coveragePercent: 50, missing: 1 });
    expect(dashboard.perJob).toEqual([
      { jobId: 'cook', employees: 2, required: 2, met: 1, expired: 0, missing: 1, coveragePercent: 50 },
    ]);
    expect(dashboard.capa).toEqual({ openNcrs: 1, awaitingClosure: 0, overdueActions: 1 });
    expect(dashboard.people).toEqual({
      exits: 2,
      turnoverPercent: 100,
      probationConfirmed: 1,
      probationExited: 1,
      probationPassPercent: 50,
    });
  });
});

describe('the export', () => {
  it('has a row per figure, per job, and per alert', async () => {
    await exportHrQmsDashboard('');
    const [rows, sheetName] = vi.mocked(createWorkbookBuffer).mock.calls.at(-1)!;
    expect(sheetName).toBe('Quality Dashboard');
    expect(rows).toContainEqual({ Area: 'Competence', Figure: 'Requirements met %', Value: 50 });
    expect(rows).toContainEqual({
      Area: 'Competence by job: Cook',
      Figure: 'Requirements missing',
      Value: 1,
    });
    expect(rows).toContainEqual({
      Area: 'Needs attention',
      Figure: '1 corrective action is past the due date.',
      Value: 1,
    });
  });
});

describe('alerts', () => {
  it('list only what needs attention', async () => {
    expect((await getQmsAlerts()).map(alert => alert.key)).toEqual(['ncr-actions-overdue']);
  });
});
