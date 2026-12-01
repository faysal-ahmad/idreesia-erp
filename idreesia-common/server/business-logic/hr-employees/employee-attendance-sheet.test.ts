import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeDayAttendances,
  Jobs,
  LeaveRequests,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  getEmployeeAttendanceSheet,
  getEmployeesMonthlyAttendance,
} from './employee-attendance-sheet';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

// 2024-01-10 is a Wednesday (Karachi time: 15:00).
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-01-10T10:00:00Z'));

  await Jobs.insertAsync({ _id: 'j1', name: 'Cook' } as any);
  await Jobs.insertAsync({ _id: 'j2', name: 'Driver' } as any);
  const employee = (_id: string, name: string, jobId: string) =>
    People.insertAsync({
      _id,
      isKarkun: true,
      isEmployee: true,
      sharedData: { name, cnicNumber: `cnic-${_id}`, contactNumber1: `phone-${_id}` },
      employeeData: {
        jobId,
        employmentStatus: 'confirmed',
        // From 2024-01-06 (Karachi).
        employmentStartDate: new Date('2024-01-05T19:00:00Z'),
      },
    } as any);
  await employee('e1', 'Zaid', 'j1');
  await employee('e2', 'Ali', 'j2');
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const mark = (jobId: string, date: string, employeeId: string, attendance: string) =>
  EmployeeDayAttendances.updateAsync(
    { jobId, date, 'employees.employeeId': employeeId },
    { $set: { 'employees.$.attendance': attendance } }
  );

describe('getEmployeeAttendanceSheet', () => {
  it("totals each employee's locked days in the month", async () => {
    // Locks 2024-01-06 .. 2024-01-10: five days each.
    await getEmployeeAttendanceSheet({ month: '01-2024' });
    await mark('j1', '2024-01-06', 'e1', 'present');
    await mark('j1', '2024-01-07', 'e1', 'late');
    await mark('j1', '2024-01-08', 'e1', 'absent');
    await LeaveRequests.insertAsync({
      personId: 'e1',
      leaveTypeId: 'lt1',
      fromDate: '2024-01-09',
      toDate: '2024-01-09',
      halfDay: false,
      days: 1,
      status: 'approved',
    } as any);
    await LeaveRequests.insertAsync({
      personId: 'e1',
      leaveTypeId: 'lt1',
      fromDate: '2024-01-10',
      toDate: '2024-01-10',
      halfDay: true,
      days: 0.5,
      status: 'approved',
    } as any);

    const rows = await getEmployeeAttendanceSheet({ month: '01-2024' });
    expect(rows.map(row => row.name)).toEqual(['Ali', 'Zaid']);
    expect(rows[1]).toMatchObject({
      employeeId: 'e1',
      jobName: 'Cook',
      cnicNumber: 'cnic-e1',
      contactNumber: 'phone-e1',
      daysOnRoster: 5,
      presentCount: 1,
      lateCount: 1,
      absentCount: 1,
      // The half day leave day is still expected at work.
      unmarkedCount: 1,
      leaveDays: 1.5,
      // 2 of the 4 days not on full leave.
      percentage: 50,
    });
  });

  it("covers one job's employees when a job is given", async () => {
    const rows = await getEmployeeAttendanceSheet({ month: '01-2024', jobId: 'j2' });
    expect(rows.map(row => [row.name, row.jobName, row.daysOnRoster])).toEqual([
      ['Ali', 'Driver', 5],
    ]);
  });

  it('refuses a bad month or job', async () => {
    await expect(getEmployeeAttendanceSheet({ month: '2024-01' })).rejects.toThrow(
      'valid month'
    );
    await expect(
      getEmployeeAttendanceSheet({ month: '01-2024', jobId: 'nope' })
    ).rejects.toThrow('valid job');
  });
});

describe('getEmployeesMonthlyAttendance', () => {
  it("gives only the requested employees' monthly %", async () => {
    await getEmployeeAttendanceSheet({ month: '01-2024' });
    await mark('j1', '2024-01-06', 'e1', 'present');
    await mark('j1', '2024-01-07', 'e1', 'late');

    const result = await getEmployeesMonthlyAttendance({
      month: '01-2024',
      employeeIds: ['e1', 'unknown'],
    });
    // 2 of 5 rostered days.
    expect([...result.entries()]).toEqual([['e1', 40]]);
  });

  it('returns nothing for no employees', async () => {
    const result = await getEmployeesMonthlyAttendance({ month: '01-2024', employeeIds: [] });
    expect(result.size).toBe(0);
  });
});
