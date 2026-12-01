import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeDayAttendances,
  EmployeeDayOverrides,
  Jobs,
  LeaveRequests,
} from 'meteor/idreesia-common/server/collections/hr';
import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';

import {
  createTodayEmployeeDayAttendances,
  getJobRosterDays,
  setEmployeeDayOverride,
} from './employee-roster';
import { setEmployeeInfo } from './employee-info';
import { changeEmployeeJob, exitEmployee } from './employment-lifecycle';
import { removeJob } from './jobs';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

// 2024-01-10 is a Wednesday (Karachi time: 15:00).
const TODAY = '2024-01-10';
const user = { _id: 'u1' };

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-01-10T10:00:00Z'));

  await Jobs.insertAsync({ _id: 'j1', name: 'Cook' } as any);
  await Jobs.insertAsync({ _id: 'j2', name: 'Driver' } as any);
  await Jobs.insertAsync({ _id: 'j3', name: 'Guard' } as any);
  await addEmployee('e1', 'Zaid', { jobId: 'j1' });
  await addEmployee('e2', 'Ali', { jobId: 'j1', workingDays: ['Mon', 'Thu'] });
  await addEmployee('e3', 'Bilal', { jobId: 'j2' });
  // Left after tomorrow.
  await addEmployee(
    'e4',
    'Danish',
    {
      jobId: 'j1',
      employmentStatus: 'exited',
      employmentEndDate: new Date('2024-01-10T19:00:00Z'),
    },
    false
  );
  // Starts on Friday.
  await addEmployee('e5', 'Ehsan', {
    jobId: 'j1',
    employmentStatus: 'probation',
    employmentStartDate: new Date('2024-01-11T19:00:00Z'),
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function addEmployee(
  _id: string,
  name: string,
  employeeData: Record<string, unknown>,
  isEmployee = true
) {
  await People.insertAsync({
    _id,
    isKarkun: true,
    isEmployee,
    sharedData: { name },
    employeeData: {
      employmentStatus: 'confirmed',
      employmentStartDate: new Date('2022-12-31T19:00:00Z'),
      ...employeeData,
    },
  } as any);
}

const rosterOn = async (jobId: string, date: string) => {
  const { days } = await getJobRosterDays(jobId, date, 1);
  return days[0];
};

const namesOn = async (jobId: string, date: string) =>
  (await rosterOn(jobId, date)).employees
    .filter(employee => !employee.off)
    .map(employee => employee.name);

describe('getJobRosterDays', () => {
  it('rosters employees on their working days while employed', async () => {
    const { days } = await getJobRosterDays('j1', TODAY, 4);
    expect(days.map(day => [day.date, day.dayOfWeek, day.locked])).toEqual([
      ['2024-01-10', 'Wed', true],
      ['2024-01-11', 'Thu', false],
      ['2024-01-12', 'Fri', false],
      ['2024-01-13', 'Sat', false],
    ]);
    expect(days.map(day => day.employees.map(employee => employee.name))).toEqual([
      ['Danish', 'Zaid'],
      ['Ali', 'Danish', 'Zaid'],
      ['Ehsan', 'Zaid'],
      ['Ehsan', 'Zaid'],
    ]);
  });

  it('locks today and earlier, but not future days', async () => {
    await getJobRosterDays('j1', '2024-01-09', 3);
    const locked = await EmployeeDayAttendances.find({ jobId: 'j1' }).fetchAsync();
    expect(locked.map(record => record.date).sort()).toEqual(['2024-01-09', TODAY]);
  });

  it('shows approved full and half day leave on past, current and future days', async () => {
    const leave = (fromDate: string, toDate: string, halfDay: boolean, status = 'approved') =>
      LeaveRequests.insertAsync({
        personId: 'e1',
        leaveTypeId: 'lt1',
        fromDate,
        toDate,
        halfDay,
        days: 1,
        status,
      } as any);
    await leave('2024-01-09', TODAY, false);
    await leave('2024-01-12', '2024-01-12', true);
    await leave('2024-01-13', '2024-01-13', false, 'requested');
    const { days } = await getJobRosterDays('j1', '2024-01-09', 5);
    const zaid = days.map(
      day => day.employees.find(row => row.employeeId === 'e1')?.leave
    );
    expect(zaid).toEqual(['full', 'full', null, 'half', null]);
  });

  it('shows the attendance recorded on a locked day', async () => {
    await getJobRosterDays('j1', TODAY, 1);
    await EmployeeDayAttendances.updateAsync(
      { jobId: 'j1', date: TODAY, 'employees.employeeId': 'e1' },
      { $set: { 'employees.$.attendance': 'late' } }
    );
    const day = await rosterOn('j1', TODAY);
    expect(day.employees.map(row => [row.name, row.attendance])).toEqual([
      ['Danish', null],
      ['Zaid', 'late'],
    ]);
  });

});

describe('setEmployeeDayOverride', () => {
  it('changes future days only', async () => {
    await expect(
      setEmployeeDayOverride({ jobId: 'j1', date: TODAY, absentEmployeeIds: ['e1'], user })
    ).rejects.toThrow('Only future days');
  });

  it('gives the day off and adds employees from other jobs, moving them', async () => {
    await setEmployeeDayOverride({
      jobId: 'j1',
      date: '2024-01-11',
      addedEmployeeIds: ['e3'],
      absentEmployeeIds: ['e1'],
      user,
    });

    const cooks = await rosterOn('j1', '2024-01-11');
    expect(
      cooks.employees.map(row => [row.name, row.addedForDay, row.off])
    ).toEqual([
      ['Ali', false, false],
      ['Bilal', true, false],
      ['Danish', false, false],
      ['Zaid', false, true],
    ]);
    expect(cooks.addedEmployeeIds).toEqual(['e3']);
    expect(cooks.absentEmployeeIds).toEqual(['e1']);

    const drivers = await rosterOn('j2', '2024-01-11');
    expect(drivers.employees).toMatchObject([
      { name: 'Bilal', off: true, movedToJobName: 'Cook' },
    ]);
    expect(await namesOn('j2', '2024-01-12')).toEqual(['Bilal']);

    const logs = await AuditLogs.find({ entityType: 'hr-employee-day-override' }).fetchAsync();
    expect(logs).toHaveLength(1);
  });

  it('refuses an employee already added to another job that day', async () => {
    await setEmployeeDayOverride({
      jobId: 'j1',
      date: '2024-01-11',
      addedEmployeeIds: ['e3'],
      user,
    });
    await expect(
      setEmployeeDayOverride({
        jobId: 'j3',
        date: '2024-01-11',
        addedEmployeeIds: ['e3'],
        user,
      })
    ).rejects.toThrow('Bilal is already added to Cook on that day.');
  });

  it('refuses people not employed that day', async () => {
    await expect(
      setEmployeeDayOverride({
        jobId: 'j3',
        date: '2024-01-12',
        addedEmployeeIds: ['e4'],
        user,
      })
    ).rejects.toThrow('Danish is not employed on that day.');
  });

  it('removes the change when nothing is left', async () => {
    await setEmployeeDayOverride({
      jobId: 'j1',
      date: '2024-01-11',
      absentEmployeeIds: ['e1'],
      user,
    });
    await setEmployeeDayOverride({ jobId: 'j1', date: '2024-01-11', user });
    expect(await EmployeeDayOverrides.find({}).countAsync()).toBe(0);
    expect(await namesOn('j1', '2024-01-11')).toContain('Zaid');
  });

  it('locks the changed day once it comes', async () => {
    await setEmployeeDayOverride({
      jobId: 'j1',
      date: '2024-01-11',
      absentEmployeeIds: ['e1'],
      user,
    });
    vi.setSystemTime(new Date('2024-01-11T10:00:00Z'));
    await createTodayEmployeeDayAttendances();
    const record = (await EmployeeDayAttendances.findOneAsync({
      jobId: 'j1',
      date: '2024-01-11',
    })) as any;
    expect(record.employees.map((row: any) => row.employeeId)).toEqual(['e2', 'e4']);
  });
});

describe('roster changes take effect tomorrow', () => {
  it('keeps today when an employee changes job', async () => {
    await changeEmployeeJob(
      { personId: 'e1', jobId: 'j2', effectiveDate: '2024-01-10' },
      user
    );
    expect(await namesOn('j1', TODAY)).toEqual(['Danish', 'Zaid']);
    expect(await namesOn('j2', TODAY)).toEqual(['Bilal']);
    expect(await namesOn('j1', '2024-01-11')).toEqual(['Ali', 'Danish']);
    expect(await namesOn('j2', '2024-01-11')).toEqual(['Bilal', 'Zaid']);
  });

  it('keeps today when working days change', async () => {
    await setEmployeeInfo({ _id: 'e2', workingDays: ['Wed'] }, user);
    expect(await namesOn('j1', TODAY)).toEqual(['Danish', 'Zaid']);
    expect(await namesOn('j1', '2024-01-11')).toEqual(['Danish', 'Zaid']);
    expect(await namesOn('j1', '2024-01-17')).toEqual(['Ali', 'Ehsan', 'Zaid']);
  });

  it('keeps today when an employee leaves', async () => {
    await exitEmployee(
      { personId: 'e1', endDate: '2024-01-09T19:00:00Z', exitReason: 'resigned' },
      user
    );
    expect(await namesOn('j1', TODAY)).toEqual(['Danish', 'Zaid']);
    expect(await namesOn('j1', '2024-01-11')).toEqual(['Ali', 'Danish']);
  });
});

describe('createTodayEmployeeDayAttendances', () => {
  it("locks today's roster of every job with anyone on it", async () => {
    await createTodayEmployeeDayAttendances();
    const records = await EmployeeDayAttendances.find({ date: TODAY }).fetchAsync();
    expect(records.map(record => record.jobId).sort()).toEqual(['j1', 'j2']);
  });
});

describe('removeJob', () => {
  it('refuses a job with roster history', async () => {
    await EmployeeDayAttendances.insertAsync({
      jobId: 'j3',
      date: '2024-01-01',
      employees: [{ employeeId: 'e3', name: 'Bilal', addedForDay: true }],
    } as any);
    await expect(removeJob('j3')).rejects.toThrow('roster and attendance history');
  });

  it('removes a job and its empty roster days', async () => {
    await EmployeeDayAttendances.insertAsync({
      jobId: 'j3',
      date: '2024-01-01',
      employees: [],
    } as any);
    await removeJob('j3');
    expect(await Jobs.findOneAsync('j3')).toBeUndefined();
    expect(await EmployeeDayAttendances.find({ jobId: 'j3' }).countAsync()).toBe(0);
  });
});
