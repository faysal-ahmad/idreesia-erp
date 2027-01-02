import { describe, expect, it } from 'vitest';

import { Permissions } from 'meteor/idreesia-common/constants';

import {
  type AiAccess,
  type AiUser,
  COLLECTION_POLICIES,
  hiddenFields,
  readableCollections,
  resolveAiPermissions,
  securePipeline,
  stripHiddenFields,
} from './access-policy';
import { DATA_DICTIONARY } from './data-dictionary';

const P = Permissions;
const MULTAN = 'multan-location';
const accessOf = (user: AiUser, cityLocationId: string | null = MULTAN): AiAccess => ({
  permissions: resolveAiPermissions(user),
  cityLocationId,
});
const access = (...permissions: string[]) => accessOf({ permissions });
const karkunsOnly = access(P.HR_VIEW_KARKUNS, P.HR_KARKUNS_USE_AI_ASSISTANT);
const qmsUser = access(P.HR_VIEW_KARKUNS, P.HR_KARKUNS_VIEW_QMS);
const everything = accessOf({ isSuperAdmin: true });

const errorOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return error as Error & { extensions?: { code?: string } };
  }
  throw new Error('expected an error');
};

describe('resolveAiPermissions', () => {
  it('keeps only the karkun permissions that change what can be read', () => {
    expect([...karkunsOnly.permissions]).toEqual([P.HR_VIEW_KARKUNS]);
  });

  it('ignores HR - Employees permissions', () => {
    expect(access(P.HR_VIEW_EMPLOYEES, P.HR_VIEW_PAYROLL, P.HR_VIEW_QMS).permissions.size).toBe(0);
  });

  it('gives a super-admin every data permission, and a locked user none', () => {
    expect(everything.permissions.has(P.HR_KARKUNS_VIEW_TIME_ATTENDANCE)).toBe(true);
    expect(everything.permissions.has(P.HR_KARKUNS_VIEW_RESTRICTED_CAPA)).toBe(true);
    expect(accessOf({ isSuperAdmin: true, locked: true }).permissions.size).toBe(0);
    expect(accessOf({ permissions: [P.HR_VIEW_KARKUNS], locked: true }).permissions.size).toBe(0);
  });

  it('gives each Manage permission its View permission', () => {
    const managing = access(P.HR_MANAGE_KARKUNS, P.HR_MANAGE_KARKUNS_SETUP_DATA, P.HR_KARKUNS_MANAGE_QMS);
    expect([...managing.permissions].sort()).toEqual(
      [P.HR_VIEW_KARKUNS, P.HR_VIEW_KARKUNS_SETUP_DATA, P.HR_KARKUNS_VIEW_QMS].sort()
    );
  });
});

describe('readableCollections', () => {
  it('follows the permissions', () => {
    const readable = readableCollections(karkunsOnly);
    expect(readable).toContain('common-people');
    expect(readable).toContain('hr-teams');
    expect(readable).toContain('hr-duties');
    expect(readable).not.toContain('hr-duty-day-attendances');
    expect(readable).not.toContain('hr-karkun-ncrs');
    expect(readable).not.toContain('hr-karkun-competencies');
  });

  it('never includes users, the AI collections, HR - Employees or other modules', () => {
    const readable = readableCollections(everything);
    [
      'users',
      'hr-karkun-ai-conversations',
      'ai-conversations',
      'ai-usage-logs',
      'system-settings',
      'security-visitor-stays',
      'hr-salaries',
      'hr-jobs',
      'hr-ncrs',
      'hr-documents',
      'hr-employee-day-attendances',
      'hr-employment-events',
    ].forEach(c => expect(readable).not.toContain(c));
  });

  it('has a data dictionary entry for every collection in the policy', () => {
    Object.keys(COLLECTION_POLICIES).forEach(c => expect(DATA_DICTIONARY[c], c).toBeTruthy());
  });
});

describe('securePipeline', () => {
  it('refuses a collection the user may not read', () => {
    const error = errorOf(() => securePipeline(karkunsOnly, 'hr-duty-day-attendances', [], 100));
    expect(error.extensions?.code).toBe('FORBIDDEN');
    expect(errorOf(() => securePipeline(everything, 'users', [], 100)).extensions?.code).toBe('FORBIDDEN');
    expect(errorOf(() => securePipeline(everything, 'hr-salaries', [], 100)).extensions?.code).toBe('FORBIDDEN');
  });

  it('refuses a $lookup, $unionWith or $graphLookup into a collection the user may not read', () => {
    const lookups = [
      [{ $lookup: { from: 'hr-salaries', localField: '_id', foreignField: 'karkunId', as: 's' } }],
      [{ $unionWith: 'hr-karkun-ncrs' }],
      [{ $unionWith: { coll: 'hr-loans', pipeline: [] } }],
      [{ $graphLookup: { from: 'users', startWith: '$userId', connectFromField: '_id', connectToField: '_id', as: 'u' } }],
      [{ $facet: { a: [{ $lookup: { from: 'hr-duty-day-attendances', pipeline: [], as: 'b' } }] } }],
      [{ $lookup: { from: 'hr-teams', pipeline: [{ $lookup: { from: 'hr-employee-day-attendances', pipeline: [], as: 's' } }], as: 'j' } }],
    ];
    lookups.forEach(pipeline =>
      expect(errorOf(() => securePipeline(karkunsOnly, 'common-people', pipeline, 100)).extensions?.code).toBe('FORBIDDEN')
    );
  });

  it('puts the Multan karkun filter first and a row limit last', () => {
    const result = securePipeline(karkunsOnly, 'common-people', [{ $count: 'n' }], 50);
    expect(result[0]).toEqual({
      $match: { isKarkun: true, deletedAt: { $exists: false }, 'karkunData.cityLocationId': MULTAN },
    });
    expect(result[1]).toEqual({ $count: 'n' });
    expect(result[result.length - 1]).toEqual({ $limit: 50 });
  });

  it('matches no one when there is no Multan location', () => {
    const result = securePipeline(accessOf({ permissions: [P.HR_VIEW_KARKUNS] }, null), 'common-people', [], 10);
    expect(result[0]).toEqual({ $match: { _id: { $in: [] } } });
  });

  it('filters people inside a $lookup and a $facet', () => {
    const nested = securePipeline(
      karkunsOnly,
      'hr-teams',
      [{ $lookup: { from: 'common-people', localField: 'members.karkunId', foreignField: '_id', as: 'people' } }],
      10
    );
    const lookup = (nested[0] as { $lookup: { pipeline: unknown[] } }).$lookup;
    expect(JSON.stringify(lookup.pipeline[0])).toContain(MULTAN);

    const facet = securePipeline(
      karkunsOnly,
      'hr-teams',
      [{ $facet: { a: [{ $lookup: { from: 'common-people', pipeline: [], as: 'p' } }] } }],
      10
    );
    expect(JSON.stringify(facet[0])).toContain(MULTAN);
  });

  it('leaves out mehfil duties', () => {
    expect(securePipeline(karkunsOnly, 'hr-duties', [], 10)[0]).toEqual({ $match: { isMehfilDuty: { $ne: true } } });
  });

  it('hides restricted NCRs, including through a $lookup, without View Restricted NCRs', () => {
    const top = securePipeline(qmsUser, 'hr-karkun-ncrs', [], 10);
    expect(top[0]).toEqual({ $match: { isRestricted: { $ne: true } } });

    const nested = securePipeline(
      qmsUser,
      'common-people',
      [{ $lookup: { from: 'hr-karkun-ncrs', localField: '_id', foreignField: 'personId', as: 'ncrs' } }],
      10
    );
    const lookup = (nested[1] as { $lookup: { pipeline: unknown[] } }).$lookup;
    expect(lookup.pipeline[0]).toEqual({ $match: { isRestricted: { $ne: true } } });

    const union = securePipeline(qmsUser, 'hr-karkun-documents', [{ $unionWith: 'hr-karkun-ncrs' }], 10);
    expect((union[0] as { $unionWith: { pipeline: unknown[] } }).$unionWith.pipeline[0]).toEqual({
      $match: { isRestricted: { $ne: true } },
    });

    const facet = securePipeline(
      qmsUser,
      'hr-karkun-documents',
      [{ $facet: { a: [{ $lookup: { from: 'hr-karkun-ncrs', pipeline: [], as: 'n' } }] } }],
      10
    );
    expect(JSON.stringify(facet[0])).toContain('isRestricted');
  });

  it('lets a user with View Restricted NCRs see them', () => {
    const result = securePipeline(access(P.HR_KARKUNS_VIEW_QMS, P.HR_KARKUNS_VIEW_RESTRICTED_CAPA), 'hr-karkun-ncrs', [], 10);
    expect(result).toEqual([{ $limit: 10 }]);
  });

  it('refuses any mention of a hidden field, employment data included', () => {
    const attempts = [
      [{ $project: { cnic: '$sharedData.cnicNumber' } }],
      [{ $match: { 'sharedData.contactNumber1': { $exists: true } } }],
      [{ $group: { _id: null, total: { $sum: '$employeeData.salary' } } }],
      [{ $project: { employeeData: 1 } }],
      [{ $project: { card: '$karkunData.cardBarcodeId' } }],
      [{ $lookup: { from: 'hr-teams', let: { s: '$employeeData.jobId' }, pipeline: [], as: 'j' } }],
    ];
    attempts.forEach(pipeline =>
      expect(
        errorOf(() => securePipeline(everything, 'common-people', pipeline, 10)).extensions?.code,
        JSON.stringify(pipeline)
      ).toBe('FORBIDDEN')
    );
    expect(
      errorOf(() => securePipeline(everything, 'hr-karkun-document-revisions', [{ $project: { u: '$urduContent' } }], 10))
        .extensions?.code
    ).toBe('FORBIDDEN');
  });

  it('refuses writes, JavaScript, and operators that read field names as data', () => {
    const attempts = [
      [{ $out: 'x' }],
      [{ $merge: { into: 'x' } }],
      [{ $match: { $where: 'true' } }],
      [{ $match: { $jsonSchema: { properties: { sharedData: { patternProperties: { '^cnicN': { pattern: '^35' } } } } } } }],
      [{ $addFields: { x: { $function: { body: 'function(){}', args: [], lang: 'js' } } } }],
      [{ $project: { kv: { $objectToArray: '$sharedData' } } }],
      [{ $project: { text: { $toString: '$sharedData' } } }],
      [{ $project: { text: { $convert: { input: '$sharedData', to: 'string' } } } }],
      [{ $project: { text: { $serializeEJSON: { input: '$sharedData' } } } }],
      [{ $project: { hash: { $toHashedIndexKey: '$sharedData' } } }],
      [{ $project: { v: { $getField: { field: { $concat: ['cnic', 'Number'] }, input: '$sharedData' } } } }],
      [{ $currentOp: {} }],
      [{ $documents: [{ a: 1 }] }],
      [{ $facet: { a: [{ $out: 'x' }] } }],
    ];
    attempts.forEach(pipeline =>
      expect(() => securePipeline(karkunsOnly, 'common-people', pipeline, 10), JSON.stringify(pipeline)).toThrow()
    );
  });

  it('refuses malformed pipelines and too many stages', () => {
    expect(() => securePipeline(karkunsOnly, 'hr-teams', { $match: {} }, 10)).toThrow(/array/);
    expect(() => securePipeline(karkunsOnly, 'hr-teams', [{ $match: {}, $limit: 1 }], 10)).toThrow(/one operator/);
    expect(() =>
      securePipeline(karkunsOnly, 'hr-teams', Array.from({ length: 51 }, () => ({ $match: {} })), 10)
    ).toThrow(/50/);
  });
});

describe('stripHiddenFields', () => {
  it('lets a query check whether a person has a photo, but never read face data', () => {
    expect(() =>
      securePipeline(karkunsOnly, 'common-people', [{ $match: { 'sharedData.imageKey': { $exists: true } } }], 10)
    ).not.toThrow();
    expect(
      errorOf(() => securePipeline(everything, 'common-people', [{ $project: { v: '$sharedData.imageVectorData' } }], 10))
        .extensions?.code
    ).toBe('FORBIDDEN');
  });

  it('removes hidden fields at any depth', () => {
    const rows = [
      {
        sharedData: { name: 'A', cnicNumber: '1', contactNumber1: '2' },
        karkunData: { cityId: 'c', cardBarcodeId: 'b' },
        employeeData: { jobId: 'j', salary: 10 },
        list: [{ bankAccountDetails: 'x', ok: 1 }],
      },
    ];
    expect(stripHiddenFields(rows, hiddenFields())).toEqual([
      { sharedData: { name: 'A' }, karkunData: { cityId: 'c' }, list: [{ ok: 1 }] },
    ]);
  });
});
