import { beforeEach, describe, expect, it } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  VisitorStays,
  VisitorTokens,
} from 'meteor/idreesia-common/server/collections/security';

import { getVisitorReport } from './visitor-report';

// Dates are given as DD-MM-YYYY in the query string, records as local dates.
const day = (d: string) => new Date(`${d}T12:00:00`);

const addVisitor = (_id: string, name: string, city: string, visitorData = {}) =>
  (People.rawCollection() as any).insertOne({
    _id,
    sharedData: { name },
    visitorData: { city, ...visitorData },
  });

const addStay = (
  _id: string,
  visitorId: string,
  fromDate: string,
  toDate: string,
  extra: Record<string, unknown> = {}
) =>
  (VisitorStays.rawCollection() as any).insertOne({
    _id,
    visitorId,
    fromDate: day(fromDate),
    toDate: day(toDate),
    ...extra,
  });

const addToken = (
  _id: string,
  visitorId: string,
  tokenType: 'bag' | 'parking',
  issuedAt: string,
  returnedAt?: string
) =>
  (VisitorTokens.rawCollection() as any).insertOne({
    _id,
    visitorId,
    tokenType,
    tokenNumber: _id.toUpperCase(),
    status: returnedAt ? 'returned' : 'issued',
    issuedAt: day(issuedAt),
    issuedBy: 'u1',
    ...(returnedAt ? { returnedAt: day(returnedAt) } : {}),
  });

const visitorIds = async (query: string) =>
  (await getVisitorReport(query)).data.map(row => row._id);

beforeEach(async () => {
  await addVisitor('v1', 'Ali Khan', 'Lahore', { otherNotes: 'allergic' });
  await addVisitor('v2', 'Sara Bibi', 'Karachi');
  await addVisitor('v3', 'Omar Farooq', 'Lahore');

  // v1: a stay, a bag and a parking token, all in mid-January.
  await addStay('s1', 'v1', '2024-01-10', '2024-01-11', { stayReason: 'team-visit' });
  await addToken('b1', 'v1', 'bag', '2024-01-10');
  await addToken('p1', 'v1', 'parking', '2024-01-10', '2024-01-11');
  // v2: only a bag token, issued earlier and still out.
  await addToken('b2', 'v2', 'bag', '2024-01-01');
  // v3: a cancelled stay and a parking token returned before the range.
  await addStay('s3', 'v3', '2024-01-10', '2024-01-10', { cancelledDate: day('2024-01-09') });
  await addToken('p3', 'v3', 'parking', '2024-01-01', '2024-01-02');
});

describe('getVisitorReport', () => {
  it('puts each visitor on one row with their stays and tokens', async () => {
    const { data, totalResults } = await getVisitorReport(
      'startDate=10-01-2024&endDate=11-01-2024'
    );

    expect(totalResults).toBe(2);
    const v1 = data.find(row => row._id === 'v1');
    expect(v1?.stays.map((stay: any) => stay._id)).toEqual(['s1']);
    expect(v1?.bagTokens.map((token: any) => token._id)).toEqual(['b1']);
    expect(v1?.parkingTokens.map((token: any) => token._id)).toEqual(['p1']);
    expect((v1?.visitor as any).sharedData.name).toBe('Ali Khan');
  });

  it('counts tokens that were out during the range, and leaves cancelled stays out', async () => {
    // v2's token was issued before the range and is still out; v3's stay is
    // cancelled and its token came back before the range.
    expect(await visitorIds('startDate=10-01-2024&endDate=11-01-2024')).toEqual(
      expect.arrayContaining(['v1', 'v2'])
    );
    expect(await visitorIds('startDate=10-01-2024&endDate=11-01-2024')).not.toContain('v3');
  });

  it('filters by activity', async () => {
    expect(await visitorIds('activities=parking')).toEqual(['v1', 'v3']);
    expect(await visitorIds('activities=stay')).toEqual(['v1']);
    expect((await visitorIds('activities=bag,stay')).sort()).toEqual(['v1', 'v2']);
  });

  it('requires a matching stay when filtering by stay reason', async () => {
    expect(await visitorIds('stayReason=team-visit')).toEqual(['v1']);
    expect(await visitorIds('stayReason=security-duty')).toEqual([]);
  });

  it('filters by city and additional info', async () => {
    expect((await visitorIds('city=Lahore')).sort()).toEqual(['v1', 'v3']);
    expect(await visitorIds('additionalInfo=has-notes')).toEqual(['v1']);
  });

  it('sorts by latest activity and pages', async () => {
    // Latest activity: v1 (10 Jan) after v2 and v3 (1 Jan); ties break on _id.
    expect(await visitorIds('')).toEqual(['v1', 'v2', 'v3']);
    expect(await visitorIds('sortBy=name&sortOrder=asc')).toEqual(['v1', 'v3', 'v2']);

    const page = await getVisitorReport('sortBy=name&sortOrder=asc&pageIndex=1&pageSize=2');
    expect(page.totalResults).toBe(3);
    expect(page.data.map(row => row._id)).toEqual(['v2']);
  });
});
