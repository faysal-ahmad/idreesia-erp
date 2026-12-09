import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeDayAttendances,
  EmploymentEvents,
  Jobs,
  LeaveAdjustments,
  LeaveRequests,
  LeaveTypes,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  applyForMyLeave,
  getCurrentEmployeePerson,
  getMyAttendanceDay,
  getMyEmploymentDetails,
  getMyLeave,
  getMyLeaveRequest,
  isCurrentEmployee,
  listMyEmploymentEvents,
  withdrawMyLeaveRequest,
} from './self-service';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const me = { personId: 'e1' };
const other = { personId: 'e2' };

// 2024-01-10 is a Wednesday (Karachi time: 15:00).
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-01-10T10:00:00Z'));

  await Jobs.insertAsync({
    _id: 'j1',
    name: 'Cook',
    // 09:00 and 17:00 Karachi.
    startTime: '2024-01-01T04:00:00Z',
    endTime: '2024-01-01T12:00:00Z',
  } as any);
  await Jobs.insertAsync({ _id: 'j2', name: 'Driver' } as any);

  const employee = (_id: string, name: string, extra: Record<string, unknown> = {}) =>
    People.insertAsync({
      _id,
      isKarkun: true,
      isEmployee: true,
      sharedData: { name },
      employeeData: {
        jobId: 'j1',
        employmentStatus: 'confirmed',
        // From 2024-01-06 (Karachi).
        employmentStartDate: new Date('2024-01-05T19:00:00Z'),
        confirmationDate: new Date('2024-01-05T19:00:00Z'),
        workingDays: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
        reportsToPersonId: 'boss',
        salary: 50000,
        bankAccountDetails: 'secret',
        cardBarcodeId: 'card',
      },
      ...extra,
    } as any);
  await employee('e1', 'Zaid');
  await employee('e2', 'Ali');
  await People.insertAsync({ _id: 'boss', isKarkun: true, sharedData: { name: 'Boss' } } as any);
  await People.insertAsync({ _id: 'k1', isKarkun: true, sharedData: { name: 'Karkun' } } as any);
  await People.insertAsync({
    _id: 'x1',
    isKarkun: true,
    isEmployee: false,
    sharedData: { name: 'Former' },
    employeeData: { jobId: 'j1', employmentStatus: 'exited' },
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('getCurrentEmployeePerson', () => {
  it('returns the person only for a current employee', async () => {
    expect((await getCurrentEmployeePerson(me))?._id).toBe('e1');
    expect(await isCurrentEmployee(me)).toBe(true);

    for (const user of [null, {}, { personId: 'missing' }, { personId: 'k1' }, { personId: 'x1' }]) {
      expect(await getCurrentEmployeePerson(user)).toBeNull();
      expect(await isCurrentEmployee(user)).toBe(false);
    }
  });

  it('gives a user who is not a current employee nothing', async () => {
    const former = { personId: 'x1' };
    expect(await getMyEmploymentDetails(former)).toBeNull();
    expect(await listMyEmploymentEvents(former)).toEqual([]);
    expect(await getMyAttendanceDay(former, '2024-01-10')).toBeNull();
    expect(await getMyLeave(former, 2024)).toBeNull();
  });
});

describe('getMyEmploymentDetails', () => {
  it('returns the employment without anything sensitive', async () => {
    const details = await getMyEmploymentDetails(me);
    expect(details).toMatchObject({
      personId: 'e1',
      name: 'Zaid',
      employmentStatus: 'confirmed',
      jobName: 'Cook',
      jobStartTime: '09:00 am',
      jobEndTime: '05:00 pm',
      employmentStartDate: '2024-01-06',
      confirmationDate: '2024-01-06',
      reportsToName: 'Boss',
      workingDays: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
    });
    const text = JSON.stringify(details);
    expect(text).not.toContain('50000');
    expect(text).not.toContain('secret');
    expect(text).not.toContain('card');
  });
});

describe('listMyEmploymentEvents', () => {
  it('lists only my events, newest first, without pay changes', async () => {
    const event = (_id: string, personId: string, eventType: string, date: string, details = {}) =>
      EmploymentEvents.insertAsync({
        _id,
        personId,
        eventType,
        effectiveDate: new Date(date),
        details,
        createdAt: new Date(date),
      } as any);
    await event('ev1', 'e1', 'joined', '2023-01-01T00:00:00Z', { jobId: 'j2', salary: 40000 });
    await event('ev2', 'e1', 'job-changed', '2023-06-01T00:00:00Z', { fromJobId: 'j2', toJobId: 'j1' });
    await event('ev3', 'e1', 'pay-changed', '2023-07-01T00:00:00Z', { salary: 50000 });
    await event('ev4', 'e2', 'joined', '2023-01-01T00:00:00Z', { jobId: 'j1' });

    const events = await listMyEmploymentEvents(me);
    expect(events.map(item => item._id)).toEqual(['ev2', 'ev1']);
    expect(events[0]).toMatchObject({ jobName: 'Cook', fromJobName: 'Driver' });
    expect(events[1]).toMatchObject({ jobName: 'Driver', fromJobName: null });
    expect(JSON.stringify(events)).not.toContain('40000');
  });
});

describe('getMyAttendanceDay', () => {
  it('reads a locked day with the kiosk attendance and check-in', async () => {
    const checkInAt = new Date('2024-01-10T04:05:00Z');
    await getMyAttendanceDay(me, '2024-01-10');
    await EmployeeDayAttendances.updateAsync(
      { jobId: 'j1', date: '2024-01-10', 'employees.employeeId': 'e1' },
      { $set: { 'employees.$.attendance': 'late', 'employees.$.checkInAt': checkInAt } }
    );

    const day = await getMyAttendanceDay(me, '2024-01-10');
    expect(day).toMatchObject({
      date: '2024-01-10',
      dayOfWeek: 'Wed',
      locked: true,
      onRoster: true,
      jobName: 'Cook',
      jobStartTime: '09:00 am',
      attendance: 'late',
      leave: null,
    });
    expect(day?.checkInAt?.getTime()).toBe(checkInAt.getTime());
  });

  it('shows an off day, approved leave and a future day', async () => {
    // 2024-01-12 is a Friday, not a working day.
    expect(await getMyAttendanceDay(me, '2024-01-12')).toMatchObject({
      locked: false,
      onRoster: false,
      jobName: null,
    });

    await LeaveRequests.insertAsync({
      personId: 'e1',
      leaveTypeId: 'lt1',
      fromDate: '2024-01-13',
      toDate: '2024-01-13',
      halfDay: true,
      days: 0.5,
      status: 'approved',
    } as any);
    expect(await getMyAttendanceDay(me, '2024-01-13')).toMatchObject({
      locked: false,
      onRoster: true,
      leave: 'half',
      attendance: null,
    });
  });

  it('is off the roster before the employment started', async () => {
    expect(await getMyAttendanceDay(me, '2024-01-01')).toMatchObject({
      locked: true,
      onRoster: false,
    });
  });
});

describe('getMyLeave', () => {
  beforeEach(async () => {
    await LeaveTypes.insertAsync({
      _id: 'casual',
      name: 'Casual',
      annualEntitlementDays: 10,
      isPaid: true,
      allowCarryForward: false,
      isActive: true,
    } as any);
    await Users.insertAsync({ _id: 'u-boss', username: 'boss', personId: 'boss' } as any);
    await Users.insertAsync({ _id: 'u-hr', username: 'hr-user' } as any);
  });

  it("returns the year's balances, my requests with who decided, and adjustments", async () => {
    await LeaveRequests.insertAsync({
      _id: 'r1',
      personId: 'e1',
      leaveTypeId: 'casual',
      fromDate: '2024-01-08',
      toDate: '2024-01-09',
      days: 2,
      status: 'approved',
      approvedBy: 'u-boss',
      approvedAt: new Date('2024-01-07T00:00:00Z'),
    } as any);
    await LeaveRequests.insertAsync({
      _id: 'r2',
      personId: 'e1',
      leaveTypeId: 'casual',
      fromDate: '2024-01-20',
      toDate: '2024-01-20',
      days: 1,
      status: 'rejected',
      rejectedBy: 'u-hr',
      rejectionReason: 'Busy week',
    } as any);
    await LeaveRequests.insertAsync({
      _id: 'r3',
      personId: 'e2',
      leaveTypeId: 'casual',
      fromDate: '2024-01-08',
      toDate: '2024-01-08',
      days: 1,
      status: 'approved',
    } as any);
    await LeaveRequests.insertAsync({
      _id: 'r4',
      personId: 'e1',
      leaveTypeId: 'casual',
      fromDate: '2023-12-20',
      toDate: '2023-12-20',
      days: 1,
      status: 'approved',
    } as any);
    await LeaveAdjustments.insertAsync({
      _id: 'a1',
      personId: 'e1',
      leaveTypeId: 'casual',
      year: 2024,
      days: 1.5,
      reason: 'Overtime',
    } as any);
    await LeaveAdjustments.insertAsync({
      _id: 'a2',
      personId: 'e2',
      leaveTypeId: 'casual',
      year: 2024,
      days: 3,
    } as any);

    const leave = await getMyLeave(me, 2024);
    expect(leave?.requests.map(request => request._id)).toEqual(['r2', 'r1']);
    expect(leave?.requests[0]).toMatchObject({
      leaveTypeName: 'Casual',
      status: 'rejected',
      rejectedByName: 'hr-user',
      rejectionReason: 'Busy week',
    });
    expect(leave?.requests[1]).toMatchObject({ status: 'approved', approvedByName: 'Boss' });
    expect(leave?.adjustments).toEqual([
      expect.objectContaining({ _id: 'a1', leaveTypeName: 'Casual', days: 1.5, reason: 'Overtime' }),
    ]);
    expect(leave?.balances).toEqual([
      expect.objectContaining({ leaveTypeId: 'casual', used: 2, adjustments: 1.5 }),
    ]);
  });

  it("opens only the user's own request", async () => {
    await LeaveRequests.insertAsync({
      _id: 'r3',
      personId: 'e2',
      leaveTypeId: 'casual',
      fromDate: '2024-01-08',
      toDate: '2024-01-08',
      days: 1,
      status: 'approved',
    } as any);
    expect(await getMyLeaveRequest(me, 'r3')).toBeNull();
    expect((await getMyLeaveRequest(other, 'r3'))?._id).toBe('r3');
  });

  it('rejects a bad year', async () => {
    await expect(getMyLeave(me, 1)).rejects.toThrow('valid year');
  });
});

describe('applying for and withdrawing leave', () => {
  const meUser = { _id: 'u-e1', personId: 'e1' };
  const application = {
    leaveTypeId: 'casual',
    // Saturday and Sunday, both working days.
    fromDate: '2024-01-13',
    toDate: '2024-01-14',
    reason: 'Family wedding',
  };

  beforeEach(async () => {
    await LeaveTypes.insertAsync({
      _id: 'casual',
      name: 'Casual',
      annualEntitlementDays: 10,
      isPaid: true,
      allowCarryForward: false,
      isActive: true,
    } as any);
  });

  it('creates a submitted request for my own person', async () => {
    const request = await applyForMyLeave(meUser, application);
    expect(request).toMatchObject({ status: 'submitted', days: 2, reason: 'Family wedding' });
    const saved = await LeaveRequests.findOneAsync(request!._id);
    expect(saved).toMatchObject({ personId: 'e1', createdBy: 'u-e1', status: 'submitted' });
  });

  it('needs a reason, and refuses anyone who is not a current employee', async () => {
    await expect(applyForMyLeave(meUser, { ...application, reason: ' ' })).rejects.toThrow(
      'reason'
    );
    await expect(
      applyForMyLeave({ _id: 'u-x1', personId: 'x1' }, application)
    ).rejects.toThrow('current employees');
    expect(await LeaveRequests.find({}).countAsync()).toBe(0);
  });

  it("withdraws only my own request, and only while it's submitted", async () => {
    const mine = await applyForMyLeave(meUser, application);
    const theirs = await applyForMyLeave({ _id: 'u-e2', personId: 'e2' }, application);

    await expect(withdrawMyLeaveRequest(meUser, theirs!._id)).rejects.toThrow('not found');

    const withdrawn = await withdrawMyLeaveRequest(meUser, mine!._id);
    expect(withdrawn).toMatchObject({ status: 'cancelled' });
    expect((await LeaveRequests.findOneAsync(mine!._id))?.cancelledBy).toBe('u-e1');

    await LeaveRequests.updateAsync(theirs!._id, { $set: { status: 'approved' } });
    await expect(
      withdrawMyLeaveRequest({ _id: 'u-e2', personId: 'e2' }, theirs!._id)
    ).rejects.toThrow('waiting for a decision');
  });
});
