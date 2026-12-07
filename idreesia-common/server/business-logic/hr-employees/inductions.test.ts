import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import { Inductions, Jobs } from 'meteor/idreesia-common/server/collections/hr';

import { exitEmployee, hireEmployee, rejoinEmployee } from './employment-lifecycle';
import {
  completeInductionItem,
  createInductionTemplate,
  getEmployeeInduction,
  removeInductionTemplate,
  reopenInductionItem,
  startInduction,
  updateInductionTemplate,
} from './inductions';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const template = (name: string, jobIds: string[], titles = ['Read the code of conduct', 'Safety briefing']) =>
  createInductionTemplate(
    { name, jobIds, items: titles.map(title => ({ title })), isActive: true },
    user
  );

const hire = (personId: string, jobId: string) =>
  hireEmployee(
    { personId, jobId, startDate: '2024-06-01T00:00:00.000Z', onProbation: true },
    user
  );

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  await Jobs.insertAsync({ _id: 'guard', name: 'Guard' } as any);
  await People.insertAsync({ _id: 'ali', isKarkun: true, sharedData: { name: 'Ali' } } as any);
  await People.insertAsync({ _id: 'omar', isKarkun: true, sharedData: { name: 'Omar' } } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('templates', () => {
  it('allows one default and one active template per job', async () => {
    await template('General', []);
    await template('Kitchen', ['cook']);
    await expect(template('Other default', [])).rejects.toThrow(/already the default/);
    await expect(template('Kitchen 2', ['cook', 'guard'])).rejects.toThrow(/already the active template/);
    await expect(
      createInductionTemplate({ name: 'Empty', jobIds: ['guard'], items: [], isActive: true }, user)
    ).rejects.toThrow(/at least one item/);
  });

  it('can only remove an unused template', async () => {
    const kitchen = await template('Kitchen', ['cook']);
    await hire('ali', 'cook');
    await expect(removeInductionTemplate(kitchen!._id, user)).rejects.toThrow(/Mark it inactive/);
  });
});

describe('inductions', () => {
  it("starts on hiring from the job's template, else the default, else not at all", async () => {
    await hire('ali', 'cook');
    expect(await getEmployeeInduction('ali')).toBeUndefined();

    await template('General', [], ['Meet HR']);
    await template('Kitchen', ['cook']);
    await People.updateAsync('ali', { $unset: { isEmployee: '', employeeData: '' } });
    await hire('ali', 'cook');
    await hire('omar', 'guard');
    expect((await getEmployeeInduction('ali'))!.templateName).toBe('Kitchen');
    expect((await getEmployeeInduction('omar'))).toMatchObject({
      templateName: 'General',
      startedOn: day('2024-06-01'),
      status: 'open',
    });
  });

  it('copies the items, so later template changes leave it alone', async () => {
    const kitchen = await template('Kitchen', ['cook']);
    await hire('ali', 'cook');
    await updateInductionTemplate(
      kitchen!._id,
      { name: 'Kitchen', jobIds: ['cook'], items: [{ title: 'Something new' }], isActive: true },
      user
    );
    expect((await getEmployeeInduction('ali'))!.items.map(item => item.title)).toEqual([
      'Read the code of conduct',
      'Safety briefing',
    ]);
  });

  it('completes when every item is done, and an item can be unticked while open', async () => {
    await template('Kitchen', ['cook']);
    await hire('ali', 'cook');
    const induction = await getEmployeeInduction('ali');
    const [first, second] = induction!.items;
    await expect(
      completeInductionItem(induction!._id, first._id, day('2024-05-01'), null, user)
    ).rejects.toThrow(/before the induction started/);
    await completeInductionItem(induction!._id, first._id, day('2024-06-02'), null, user);
    await expect(
      completeInductionItem(induction!._id, first._id, null, null, user)
    ).rejects.toThrow(/already done/);
    await reopenInductionItem(induction!._id, first._id, user);
    await completeInductionItem(induction!._id, first._id, null, null, user);
    const done = await completeInductionItem(induction!._id, second._id, null, 'With the supervisor', user);
    expect(done!.status).toBe('completed');
    await expect(reopenInductionItem(induction!._id, first._id, user)).rejects.toThrow(/no longer open/);
  });

  it('replaces an unfinished induction when the employee rejoins', async () => {
    await template('Kitchen', ['cook']);
    await hire('ali', 'cook');
    const first = await getEmployeeInduction('ali');
    await exitEmployee(
      { personId: 'ali', endDate: '2024-06-05T00:00:00.000Z', exitReason: 'resigned' } as any,
      user
    );
    await rejoinEmployee(
      { personId: 'ali', jobId: 'cook', startDate: '2024-06-10T00:00:00.000Z', onProbation: false },
      user
    );
    expect((await Inductions.findOneAsync(first!._id))!.status).toBe('cancelled');
    expect((await getEmployeeInduction('ali'))!.startedOn).toEqual(day('2024-06-10'));
  });

  it('can be started for an existing employee without one under way', async () => {
    await hire('ali', 'cook');
    await expect(startInduction('ali', null, null, user)).rejects.toThrow(/no active induction template/);
    await template('Kitchen', ['cook']);
    const started = await startInduction('ali', null, day('2024-06-12'), user);
    expect(started!.templateName).toBe('Kitchen');
    await expect(startInduction('ali', null, null, user)).rejects.toThrow(/already has an induction/);
    await expect(startInduction('omar', null, null, user)).rejects.toThrow(/current employees/);
  });
});
