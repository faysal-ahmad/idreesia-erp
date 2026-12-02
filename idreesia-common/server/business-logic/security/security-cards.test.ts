import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyDayAttendances,
  DutyShifts,
  DutyTeamAssignments,
  Jobs,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  generateSecurityCards,
  getSecurityCards,
  meetingCardBarcodeId,
  nextMeetingDate,
  searchSecurityCardPeople,
} from './security-cards';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };

const codeOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'ok';
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
};

const person = (id: string) => People.findOneAsync(id) as Promise<any>;

beforeEach(async () => {
  // 2024-01-10, Karachi.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-01-10T10:00:00Z'));

  await OrgLocations.insertAsync({
    _id: 'pk',
    name: 'Pakistan',
    type: OrgLocationTypes.COUNTRY,
    allParentIds: [],
  } as any);
  await OrgLocations.insertAsync({
    _id: 'mul',
    name: 'Multan',
    type: OrgLocationTypes.CITY,
    allParentIds: ['pk'],
  } as any);
  await Jobs.insertAsync({ _id: 'j1', name: 'Cook' } as any);
  await Duties.insertAsync({ _id: 'd1', name: 'Gate', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'd2', name: 'Bag Room', isMehfilDuty: false } as any);
  await DutyShifts.insertAsync({ _id: 'sh1', dutyId: 'd1', name: 'Morning' } as any);

  await People.insertAsync({
    _id: 'k1',
    isKarkun: true,
    sharedData: { name: 'Zaid', bloodGroup: 'B+' },
    karkunData: { cityLocationId: 'mul' },
  } as any);
  await People.insertAsync({
    _id: 'k2',
    isKarkun: true,
    sharedData: { name: 'Ali' },
    karkunData: { cityLocationId: 'mul', cardBarcodeId: 'old-k2' },
  } as any);
  await People.insertAsync({
    _id: 'e1',
    isKarkun: true,
    isEmployee: true,
    sharedData: { name: 'Bilal' },
    karkunData: { cityLocationId: 'mul', cardBarcodeId: 'karkun-e1' },
    employeeData: { jobId: 'j1', employmentStatus: 'confirmed' },
  } as any);
  await Teams.insertAsync({
    _id: 't1',
    name: 'Team A',
    dutyId: 'd1',
    members: [{ karkunId: 'k1' }, { karkunId: 'e1' }],
  } as any);
  await Teams.insertAsync({
    _id: 't2',
    name: 'Team B',
    dutyId: 'd2',
    members: [{ karkunId: 'k1' }],
  } as any);
  await DutyTeamAssignments.insertAsync({
    dutyId: 'd1',
    locationId: 'l1',
    shiftId: 'sh1',
    teamId: 't1',
    startDate: '2024-02-01',
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('searchSecurityCardPeople', () => {
  // k3 is rostered on Bag Room through t3. k1 is rostered on Gate through t1;
  // its Bag Room team t2 has no shift. k2 is on no team, e1 is an employee.
  beforeEach(async () => {
    await People.insertAsync({
      _id: 'k3',
      isKarkun: true,
      sharedData: { name: 'Hamza' },
      karkunData: { cityLocationId: 'mul', cardBarcodeId: 'card-k3' },
    } as any);
    await DutyShifts.insertAsync({ _id: 'sh2', dutyId: 'd2', name: 'Evening' } as any);
    await Teams.insertAsync({
      _id: 't3',
      name: 'Team C',
      dutyId: 'd2',
      members: [{ karkunId: 'k3' }],
    } as any);
    await DutyTeamAssignments.insertAsync({
      dutyId: 'd2',
      locationId: 'l1',
      shiftId: 'sh2',
      teamId: 't3',
      startDate: '2024-01-01',
    } as any);
  });

  it('lists only rostered karkuns who are not employees, with their duties and card', async () => {
    const result = await searchSecurityCardPeople('karkun');
    expect(result.data.map(row => row._id)).toEqual(['k3', 'k1']);
    expect(result.totalResults).toBe(2);
    const zaid = result.data.find(row => row._id === 'k1')!;
    // t2 has no shift, so Bag Room isn't one of k1's duties.
    expect(zaid.dutyNames).toEqual(['Gate']);
    expect(result.data.find(row => row._id === 'k3')!.cardBarcodeId).toBe('card-k3');
  });

  it('filters karkuns by rostered duty and shift, and by card', async () => {
    const byDuty = await searchSecurityCardPeople('karkun', { dutyId: 'd2' });
    expect(byDuty.data.map(row => row._id)).toEqual(['k3']);
    const byShift = await searchSecurityCardPeople('karkun', {
      dutyId: 'd1',
      dutyShiftId: 'sh1',
    });
    expect(byShift.data.map(row => row._id)).toEqual(['k1']);

    const withCard = await searchSecurityCardPeople('karkun', { card: 'with' });
    expect(withCard.data.map(row => row._id)).toEqual(['k3']);
    const withoutCard = await searchSecurityCardPeople('karkun', { card: 'without' });
    expect(withoutCard.data.map(row => row._id)).toEqual(['k1']);
  });

  it('lists current employees with their job and employee card', async () => {
    const result = await searchSecurityCardPeople('employee', { jobId: 'j1' });
    expect(result.data).toHaveLength(1);
    expect(result.data[0]).toMatchObject({ _id: 'e1', jobName: 'Cook', cardBarcodeId: null });
  });

  it('refuses an unknown kind', async () => {
    expect(await codeOf(searchSecurityCardPeople('visitor' as any))).toBe('BAD_USER_INPUT');
  });
});

describe('generateSecurityCards', () => {
  it('replaces the stored barcode of the kind only', async () => {
    await generateSecurityCards('karkun', ['k2'], user);
    const k2 = await person('k2');
    expect(k2.karkunData.cardBarcodeId).toBeTruthy();
    expect(k2.karkunData.cardBarcodeId).not.toBe('old-k2');
    expect(k2.karkunData.cardBarcodeGeneratedAt).toBeInstanceOf(Date);

    const [row] = await generateSecurityCards('employee', ['e1'], user);
    const e1 = await person('e1');
    expect(row.cardBarcodeId).toBe(e1.employeeData.cardBarcodeId);
    expect(e1.karkunData.cardBarcodeId).toBe('karkun-e1');
    expect(e1.employeeData.jobId).toBe('j1');
  });

  it('gives a different barcode each time', async () => {
    const [first] = await generateSecurityCards('karkun', ['k1'], user);
    const [second] = await generateSecurityCards('karkun', ['k1'], user);
    expect(first.cardBarcodeId).not.toBe(second.cardBarcodeId);
  });

  it('refuses people of the other kind and empty selections', async () => {
    expect(await codeOf(generateSecurityCards('employee', ['k1'], user))).toBe('NOT_FOUND');
    expect(await codeOf(generateSecurityCards('karkun', [], user))).toBe('BAD_USER_INPUT');
  });
});

describe('meeting dates and barcodes', () => {
  it('is always the coming 1st', () => {
    expect(nextMeetingDate('2024-01-10')).toBe('2024-02-01');
    expect(nextMeetingDate('2024-01-01')).toBe('2024-02-01');
    expect(nextMeetingDate('2024-12-31')).toBe('2025-01-01');
  });

  it('joins the person and the meeting month', () => {
    expect(meetingCardBarcodeId('k1', '2024-02-01')).toBe('k1-022024');
  });
});

describe('getSecurityCards', () => {
  const day = (date: string, dutyId: string, karkuns: Array<Record<string, unknown>>) =>
    DutyDayAttendances.insertAsync({
      dutyId,
      locationId: 'l1',
      shiftId: dutyId === 'd1' ? 'sh1' : 'sh9',
      shiftName: 'Morning',
      date,
      karkuns,
    } as any);

  it('prints identity cards with the stored barcode, leaving out people without one', async () => {
    const result = await getSecurityCards({
      kind: 'karkun',
      cardType: 'identity',
      personIds: ['k1', 'k2', 'e1'],
    });
    expect(result.meetingDate).toBeNull();
    expect(result.cards.map(card => [card._id, card.barcodeId])).toEqual([
      ['k2', 'old-k2'],
      ['e1', 'karkun-e1'],
    ]);
    expect(result.cards[1]).toMatchObject({ roleName: 'Gate', shiftNames: ['Morning'] });
  });

  it("prints employee cards with the employee barcode and job", async () => {
    await People.updateAsync('e1', { $set: { 'employeeData.cardBarcodeId': 'emp-e1' } });
    const result = await getSecurityCards({
      kind: 'employee',
      cardType: 'identity',
      personIds: ['e1'],
    });
    expect(result.cards).toEqual([
      expect.objectContaining({ barcodeId: 'emp-e1', roleName: 'Cook', percentage: null }),
    ]);
  });

  it("prints the job's Urdu name on employee cards when it has one", async () => {
    await People.updateAsync('e1', { $set: { 'employeeData.cardBarcodeId': 'emp-e1' } });
    await Jobs.updateAsync('j1', { $set: { urduName: 'باورچی' } });
    const result = await getSecurityCards({
      kind: 'employee',
      cardType: 'identity',
      personIds: ['e1'],
    });
    expect(result.cards[0]).toMatchObject({ roleName: 'باورچی' });
  });

  it('prints meeting cards for everyone with the month barcode and last month attendance', async () => {
    await day('2024-01-02', 'd1', [{ karkunId: 'k1', name: 'Zaid', attendance: 'present' }]);
    await day('2024-01-03', 'd2', [{ karkunId: 'k1', name: 'Zaid', attendance: 'absent' }]);

    const result = await getSecurityCards({
      kind: 'karkun',
      cardType: 'meeting',
      personIds: ['k1', 'k2'],
    });
    expect(result.meetingDate).toBe('2024-02-01');
    expect(result.cards.map(card => [card._id, card.barcodeId, card.percentage])).toEqual([
      ['k2', 'k2-022024', 0],
      ['k1', 'k1-022024', 50],
    ]);
    expect(result.cards[1]).toMatchObject({ roleName: 'Gate', bloodGroup: 'B+' });

    const oneDuty = await getSecurityCards({
      kind: 'karkun',
      cardType: 'meeting',
      personIds: ['k1'],
      dutyId: 'd1',
    });
    expect(oneDuty.cards[0]).toMatchObject({ roleName: 'Gate', percentage: 100 });
  });

  it('refuses a bad card type', async () => {
    expect(
      await codeOf(
        getSecurityCards({ kind: 'karkun', cardType: 'other' as any, personIds: ['k1'] })
      )
    ).toBe('BAD_USER_INPUT');
  });
});
