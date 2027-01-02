import { describe, expect, it } from 'vitest';

import { Permissions } from 'meteor/idreesia-common/constants';

import {
  COLLECTION_POLICIES,
  hiddenFields,
  readableCollections,
  resolveAiAccess,
  securePipeline,
  stripHiddenFields,
} from './access-policy';
import { DATA_DICTIONARY } from './data-dictionary';

const P = Permissions;
const access = (...permissions: string[]) => resolveAiAccess({ permissions });
const employeesOnly = access(P.HR_VIEW_EMPLOYEES, P.HR_USE_AI_ASSISTANT);
const qmsUser = access(P.HR_VIEW_EMPLOYEES, P.HR_VIEW_QMS);
const everything = resolveAiAccess({ isSuperAdmin: true });

const errorOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return error as Error & { extensions?: { code?: string } };
  }
  throw new Error('expected an error');
};

describe('resolveAiAccess', () => {
  it('keeps only the HR permissions that change what can be read', () => {
    expect([...employeesOnly.permissions]).toEqual([P.HR_VIEW_EMPLOYEES]);
  });

  it('gives a super-admin every data permission, and a locked user none', () => {
    expect(everything.permissions.has(P.HR_VIEW_PAYROLL)).toBe(true);
    expect(everything.permissions.has(P.HR_VIEW_RESTRICTED_CAPA)).toBe(true);
    expect(resolveAiAccess({ isSuperAdmin: true, locked: true }).permissions.size).toBe(0);
    expect(resolveAiAccess({ permissions: [P.HR_VIEW_PAYROLL], locked: true }).permissions.size).toBe(0);
  });

  it('gives each Manage permission its View permission', () => {
    const access = resolveAiAccess({
      permissions: [P.HR_MANAGE_EMPLOYEES, P.HR_MANAGE_EMPLOYEES_SETUP_DATA, P.HR_MANAGE_PAYROLL, P.HR_MANAGE_QMS],
    });
    expect([...access.permissions].sort()).toEqual(
      [P.HR_VIEW_EMPLOYEES, P.HR_VIEW_EMPLOYEES_SETUP_DATA, P.HR_VIEW_PAYROLL, P.HR_VIEW_QMS].sort()
    );
  });
});

describe('readableCollections', () => {
  it('follows the permissions', () => {
    const readable = readableCollections(employeesOnly);
    expect(readable).toContain('common-people');
    expect(readable).toContain('hr-jobs');
    expect(readable).not.toContain('hr-salaries');
    expect(readable).not.toContain('hr-ncrs');
    expect(readable).not.toContain('hr-employee-day-attendances');
    expect(readable).not.toContain('hr-disciplinary-actions');
  });

  it('never includes users, the AI collections or other modules', () => {
    const readable = readableCollections(everything);
    ['users', 'ai-conversations', 'ai-usage-logs', 'system-settings', 'security-visitor-stays', 'hr-karkun-ncrs'].forEach(
      c => expect(readable).not.toContain(c)
    );
  });

  it('has a data dictionary entry for every collection in the policy', () => {
    Object.keys(COLLECTION_POLICIES).forEach(c => expect(DATA_DICTIONARY[c], c).toBeTruthy());
  });
});

describe('securePipeline', () => {
  it('refuses a collection the user may not read', () => {
    const error = errorOf(() => securePipeline(employeesOnly, 'hr-salaries', [], 100));
    expect(error.extensions?.code).toBe('FORBIDDEN');
    expect(errorOf(() => securePipeline(everything, 'users', [], 100)).extensions?.code).toBe('FORBIDDEN');
  });

  it('refuses a $lookup, $unionWith or $graphLookup into a collection the user may not read', () => {
    const lookups = [
      [{ $lookup: { from: 'hr-salaries', localField: '_id', foreignField: 'karkunId', as: 's' } }],
      [{ $unionWith: 'hr-loans' }],
      [{ $unionWith: { coll: 'hr-loans', pipeline: [] } }],
      [{ $graphLookup: { from: 'users', startWith: '$userId', connectFromField: '_id', connectToField: '_id', as: 'u' } }],
      [{ $facet: { a: [{ $lookup: { from: 'hr-bonuses', pipeline: [], as: 'b' } }] } }],
      [{ $lookup: { from: 'hr-jobs', pipeline: [{ $lookup: { from: 'hr-salaries', pipeline: [], as: 's' } }], as: 'j' } }],
    ];
    lookups.forEach(pipeline =>
      expect(errorOf(() => securePipeline(employeesOnly, 'common-people', pipeline, 100)).extensions?.code).toBe('FORBIDDEN')
    );
  });

  it('puts the forced filter first and a row limit last', () => {
    const result = securePipeline(employeesOnly, 'common-people', [{ $count: 'n' }], 50);
    expect(Object.keys(result[0])).toEqual(['$match']);
    expect(JSON.stringify(result[0])).toContain('isEmployee');
    expect(result[1]).toEqual({ $count: 'n' });
    expect(result[result.length - 1]).toEqual({ $limit: 50 });
  });

  it('hides restricted NCRs, including through a $lookup, without View Restricted NCRs', () => {
    const top = securePipeline(qmsUser, 'hr-ncrs', [], 10);
    expect(top[0]).toEqual({ $match: { isRestricted: { $ne: true } } });

    const nested = securePipeline(
      qmsUser,
      'common-people',
      [{ $lookup: { from: 'hr-ncrs', localField: '_id', foreignField: 'personId', as: 'ncrs' } }],
      10
    );
    const lookup = (nested[1] as { $lookup: { pipeline: unknown[] } }).$lookup;
    expect(lookup.pipeline[0]).toEqual({ $match: { isRestricted: { $ne: true } } });

    const union = securePipeline(qmsUser, 'hr-documents', [{ $unionWith: 'hr-ncrs' }], 10);
    expect((union[0] as { $unionWith: { pipeline: unknown[] } }).$unionWith.pipeline[0]).toEqual({
      $match: { isRestricted: { $ne: true } },
    });

    const graph = securePipeline(
      qmsUser,
      'hr-ncrs',
      [{ $graphLookup: { from: 'hr-ncrs', startWith: '$_id', connectFromField: '_id', connectToField: 'sourceRefId', as: 'g', restrictSearchWithMatch: { severity: 'major' } } }],
      10
    );
    const restrict = (graph[1] as { $graphLookup: { restrictSearchWithMatch: unknown } }).$graphLookup.restrictSearchWithMatch;
    expect(restrict).toEqual({ $and: [{ severity: 'major' }, { isRestricted: { $ne: true } }] });
  });

  it('lets a user with View Restricted NCRs see them', () => {
    const result = securePipeline(access(P.HR_VIEW_QMS, P.HR_VIEW_RESTRICTED_CAPA), 'hr-ncrs', [], 10);
    expect(result).toEqual([{ $limit: 10 }]);
  });

  it('hides pay-change events without View Payroll', () => {
    expect(securePipeline(employeesOnly, 'hr-employment-events', [], 10)[0]).toEqual({
      $match: { eventType: { $ne: 'pay-changed' } },
    });
    expect(securePipeline(access(P.HR_VIEW_EMPLOYEES, P.HR_VIEW_PAYROLL), 'hr-employment-events', [], 10)).toEqual([
      { $limit: 10 },
    ]);
  });

  it('refuses any mention of a hidden field', () => {
    const attempts = [
      [{ $project: { cnic: '$sharedData.cnicNumber' } }],
      [{ $match: { 'sharedData.contactNumber1': { $exists: true } } }],
      [{ $group: { _id: null, total: { $sum: '$employeeData.salary' } } }],
      [{ $project: { 'employeeData.bankAccountDetails': 1 } }],
      [{ $lookup: { from: 'hr-jobs', let: { s: '$employeeData.salary' }, pipeline: [], as: 'j' } }],
    ];
    attempts.forEach(pipeline =>
      expect(errorOf(() => securePipeline(employeesOnly, 'common-people', pipeline, 10)).extensions?.code).toBe('FORBIDDEN')
    );
  });

  it('allows pay fields with View Payroll, but never personal identifiers', () => {
    const payroll = access(P.HR_VIEW_EMPLOYEES, P.HR_VIEW_PAYROLL);
    expect(() =>
      securePipeline(payroll, 'common-people', [{ $group: { _id: null, t: { $sum: '$employeeData.salary' } } }], 10)
    ).not.toThrow();
    expect(
      errorOf(() => securePipeline(everything, 'common-people', [{ $project: { c: '$sharedData.cnicNumber' } }], 10))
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
      expect(() => securePipeline(employeesOnly, 'common-people', pipeline, 10), JSON.stringify(pipeline)).toThrow()
    );
  });

  it('refuses malformed pipelines and too many stages', () => {
    expect(() => securePipeline(employeesOnly, 'hr-jobs', { $match: {} }, 10)).toThrow(/array/);
    expect(() => securePipeline(employeesOnly, 'hr-jobs', [{ $match: {}, $limit: 1 }], 10)).toThrow(/one operator/);
    expect(() =>
      securePipeline(employeesOnly, 'hr-jobs', Array.from({ length: 51 }, () => ({ $match: {} })), 10)
    ).toThrow(/50/);
  });
});

describe('stripHiddenFields', () => {
  it('lets a query check whether a person has a photo, but never read face data', () => {
    expect(() =>
      securePipeline(employeesOnly, 'common-people', [{ $match: { 'sharedData.imageKey': { $exists: true } } }], 10)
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
        employeeData: { jobId: 'j', salary: 10, benefits: [] },
        list: [{ bankAccountDetails: 'x', ok: 1 }],
      },
    ];
    expect(stripHiddenFields(rows, hiddenFields(employeesOnly))).toEqual([
      { sharedData: { name: 'A' }, employeeData: { jobId: 'j' }, list: [{ ok: 1 }] },
    ]);
  });
});
