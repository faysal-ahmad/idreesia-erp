import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeDayAttendances,
  Jobs,
  LeaveRequests,
} from 'meteor/idreesia-common/server/collections/hr';

import { markEmployeeAbsences } from './employee-absences';

const user = { _id: 'system' };
const YESTERDAY = '2024-01-09';

const statuses = async (jobId: string) => {
  const record = (await EmployeeDayAttendances.findOneAsync({
    jobId,
    date: YESTERDAY,
  })) as any;
  return Object.fromEntries(
    record.employees.map((entry: any) => [entry.employeeId, entry.attendance ?? null])
  );
};

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  // 2024-01-10, 15:00 in Karachi.
  vi.setSystemTime(new Date('2024-01-10T10:00:00Z'));

  // Starts at 09:00 Karachi.
  await Jobs.insertAsync({ _id: 'j1', name: 'Cook', startTime: '2024-01-01T04:00:00Z' } as any);
  await Jobs.insertAsync({ _id: 'j2', name: 'Driver' } as any);
  await EmployeeDayAttendances.insertAsync({
    jobId: 'j1',
    date: YESTERDAY,
    employees: [
      { employeeId: 'missing', name: 'A' },
      {
        employeeId: 'present',
        name: 'B',
        attendance: 'present',
        attendanceUpdatedBy: 'kiosk',
      },
      { employeeId: 'full-leave', name: 'C' },
      { employeeId: 'half-leave', name: 'D' },
      {
        employeeId: 'checked-in',
        name: 'E',
        checkInAt: new Date('2024-01-09T04:10:00Z'),
      },
      {
        employeeId: 'checked-in-late',
        name: 'F',
        checkInAt: new Date('2024-01-09T04:20:00Z'),
      },
    ],
  } as any);
  const leave = (personId: string, halfDay: boolean) =>
    LeaveRequests.insertAsync({
      personId,
      leaveTypeId: 'lt1',
      fromDate: YESTERDAY,
      toDate: YESTERDAY,
      halfDay,
      days: 1,
      status: 'approved',
    } as any);
  await leave('full-leave', false);
  await leave('half-leave', true);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('markEmployeeAbsences', () => {
  it("marks yesterday's unmarked employees from their check-in, except absent on full day leave", async () => {
    expect(await markEmployeeAbsences(user)).toBe(4);
    expect(await statuses('j1')).toEqual({
      missing: 'absent',
      present: 'present',
      'full-leave': null,
      'half-leave': 'absent',
      'checked-in': 'present',
      'checked-in-late': 'late',
    });
    const record = (await EmployeeDayAttendances.findOneAsync({ jobId: 'j1' })) as any;
    expect(record.employees[0].attendanceUpdatedBy).toBe('system');
    expect(record.employees[1].attendanceUpdatedBy).toBe('kiosk');
  });

  it('is safe to run again', async () => {
    await markEmployeeAbsences(user);
    expect(await markEmployeeAbsences(user)).toBe(0);
  });

  it("locks a day's roster that the daily job missed", async () => {
    await People.insertAsync({
      _id: 'e1',
      isEmployee: true,
      sharedData: { name: 'Zaid' },
      employeeData: {
        jobId: 'j2',
        employmentStatus: 'confirmed',
        employmentStartDate: new Date('2022-12-31T19:00:00Z'),
      },
    } as any);
    await markEmployeeAbsences(user);
    expect(await statuses('j2')).toEqual({ e1: 'absent' });
  });

  it('marks a check-in present on a job with no start time', async () => {
    await EmployeeDayAttendances.insertAsync({
      jobId: 'j2',
      date: YESTERDAY,
      employees: [
        {
          employeeId: 'e2',
          name: 'G',
          checkInAt: new Date('2024-01-09T10:00:00Z'),
        },
      ],
    } as any);
    await markEmployeeAbsences(user);
    expect(await statuses('j2')).toEqual({ e2: 'present' });
  });
});
