import { describe, expect, it } from 'vitest';

import { Permissions as P } from 'meteor/idreesia-common/constants';
import {
  SECURITY_DRILL_OUTCOMES,
  SECURITY_DRILL_TYPES,
  SECURITY_INCIDENT_ACTION_TYPES,
  SECURITY_INCIDENT_PERSON_ROLES,
  SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES,
  SECURITY_INCIDENT_SEVERITIES,
  SECURITY_INCIDENT_SOURCES,
  SECURITY_INCIDENT_STATUSES,
  SECURITY_INSPECTION_RESULTS,
  SECURITY_INSPECTION_STATUSES,
  SECURITY_LOST_FOUND_KINDS,
  SECURITY_LOST_FOUND_STATUSES,
  SECURITY_RESTRICTION_SCOPES,
  SECURITY_RESTRICTION_STATUSES,
  SECURITY_RESTRICTION_TYPES,
  SecurityBoothTypes,
  SecurityRiskStatus,
  StayReasons,
  VehicleTypes,
  VisitorCardStatus,
  VisitorCardTypes,
} from 'meteor/idreesia-common/constants/security';

import {
  type AiUser,
  COLLECTION_POLICIES,
  describeAiAccess,
  hiddenFields,
  readableCollections,
  resolveAiAccess,
  securePipeline,
  stripHiddenFields,
} from './access-policy';
import { DATA_DICTIONARY, dataDictionaryFor } from './data-dictionary';

const access = (...permissions: string[]) => resolveAiAccess({ permissions });
const everything = resolveAiAccess({ isSuperAdmin: true } as AiUser);
const incidents = access(P.SECURITY_VIEW_INCIDENTS);
const visitors = access(P.SECURITY_VIEW_VISITORS);

const codeOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
  throw new Error('expected an error');
};

const personJoin = {
  $lookup: { from: 'common-people', localField: 'investigatorPersonId', foreignField: '_id', as: 'p' },
};

describe('what can be read', () => {
  it('is nothing with only Use AI Assistant, or for a locked user', () => {
    expect(readableCollections(access(P.SECURITY_USE_AI_ASSISTANT))).toEqual([]);
    expect(readableCollections(resolveAiAccess({ isSuperAdmin: true, locked: true }))).toEqual([]);
    expect(readableCollections(access(P.HR_VIEW_KARKUNS, P.CORRESPONDENCE_VIEW_CONVERSATIONS))).toEqual([]);
    // It marks incidents, but doesn't include seeing them.
    expect(readableCollections(access(P.SECURITY_VIEW_RESTRICTED_INCIDENTS))).toEqual([]);
  });

  it('follows the permission of each part of the module, where Manage includes View', () => {
    const own: Array<[string[], string[]]> = [
      [[P.SECURITY_VIEW_VISITORS, P.SECURITY_CREATE_VISITORS, P.SECURITY_EDIT_VISITORS], ['security-visitor-stays', 'security-visitor-cards']],
      [[P.SECURITY_REPORT_INCIDENTS, P.SECURITY_VIEW_INCIDENTS, P.SECURITY_MANAGE_INCIDENTS], ['security-incidents', 'security-event-reviews']],
      [[P.SECURITY_VIEW_RESTRICTIONS, P.SECURITY_MANAGE_RESTRICTIONS], ['security-restrictions']],
      [[P.SECURITY_MANAGE_LOST_FOUND], ['security-lost-found-items']],
      [[P.SECURITY_MANAGE_RISKS], ['security-risks']],
      [[P.SECURITY_MANAGE_INSPECTIONS], ['security-inspections', 'security-inspection-checklists', 'security-drills']],
      [[P.SECURITY_VIEW_EVENTS, P.SECURITY_MANAGE_EVENTS], ['security-event-karkuns']],
      [
        [P.SECURITY_VIEW_SECURITY_SERVER_DATA, P.SECURITY_MANAGE_SECURITY_SERVER_DATA],
        [
          'security-server-alerts',
          'security-server-profiles',
          'security-server-channels',
          'security-server-usage-server-stats',
          'security-server-usage-channel-stats',
        ],
      ],
    ];
    const all = own.flatMap(([, collections]) => collections);
    own.forEach(([permissions, collections]) =>
      permissions.forEach(permission => {
        const readable = readableCollections(access(permission));
        expect(all.filter(c => readable.includes(c)).sort(), permission).toEqual([...collections].sort());
      })
    );
  });

  it("never includes the assistant's own records, users, files or other modules", () => {
    [
      'security-ai-chats',
      'security-ai-query-results',
      'security-files',
      'users',
      'hr-duties',
      'correspondence-people',
      'ai-usage-logs',
    ].forEach(collection => {
      expect(readableCollections(everything)).not.toContain(collection);
      expect(codeOf(() => securePipeline(everything, collection, [], 10))).toBe('FORBIDDEN');
    });
  });
});

describe('the pipeline that is run', () => {
  it('leaves restricted incidents out, also from a join, without the permission for them', () => {
    const match = { $match: { isRestricted: { $ne: true } } };
    expect(securePipeline(incidents, 'security-incidents', [], 10)).toEqual([match, { $limit: 10 }]);
    const [lookup] = securePipeline(
      access(P.SECURITY_VIEW_INCIDENTS, P.SECURITY_VIEW_RESTRICTIONS),
      'security-restrictions',
      [{ $lookup: { from: 'security-incidents', localField: 'incidentIds', foreignField: '_id', as: 'i' } }],
      10
    ) as Array<{ $lookup: { pipeline: unknown[] } }>;
    expect(lookup.$lookup.pipeline).toEqual([match]);
    expect(
      securePipeline(
        access(P.SECURITY_VIEW_INCIDENTS, P.SECURITY_VIEW_RESTRICTED_INCIDENTS),
        'security-incidents',
        [],
        10
      )
    ).toEqual([{ $limit: 10 }]);
  });

  it('gives those with a card report the outstanding cards of its type only', () => {
    expect(securePipeline(access(P.SECURITY_VIEW_PARKING_REPORT), 'security-visitor-cards', [], 10)[0]).toEqual({
      $match: { cardType: { $in: ['parking'] }, status: 'issued' },
    });
    [P.SECURITY_VIEW_VISITOR_REPORT, P.SECURITY_VIEW_VISITORS].forEach(permission =>
      expect(
        securePipeline(access(P.SECURITY_VIEW_PARKING_REPORT, permission), 'security-visitor-cards', [], 10)
      ).toEqual([{ $limit: 10 }])
    );
  });

  it('lists people only for those who see visitors, and only visitors', () => {
    expect(securePipeline(visitors, 'common-people', [], 10)[0]).toEqual({
      $match: { isVisitor: true, deletedAt: { $exists: false } },
    });
    expect(codeOf(() => securePipeline(incidents, 'common-people', [], 10))).toBe('FORBIDDEN');
    const listings = [
      { $unionWith: 'common-people' },
      { $lookup: { from: 'common-people', pipeline: [], as: 'p' } },
      { $lookup: { from: 'common-people', localField: 'people.name', foreignField: 'sharedData.name', as: 'p' } },
      {
        $graphLookup: {
          from: 'common-people',
          startWith: '$investigatorPersonId',
          connectFromField: 'x',
          connectToField: '_id',
          as: 'p',
        },
      },
      { $facet: { a: [{ $unionWith: { coll: 'common-people' } }] } },
    ];
    listings.forEach(stage =>
      expect(codeOf(() => securePipeline(incidents, 'security-incidents', [stage], 10)), JSON.stringify(stage)).toBe(
        'FORBIDDEN'
      )
    );
  });

  it('joins people by _id with their name only, before anything the model adds', () => {
    const [, lookup] = securePipeline(
      incidents,
      'security-incidents',
      [{ $lookup: { ...personJoin.$lookup, pipeline: [{ $match: { isKarkun: true } }] } }],
      10
    ) as Array<{ $lookup: { pipeline: unknown[] } }>;
    expect(lookup.$lookup.pipeline).toEqual([
      { $match: { deletedAt: { $exists: false } } },
      { $project: { 'sharedData.name': 1 } },
      { $match: { isKarkun: true } },
    ]);
  });

  it('refuses any mention of a hidden field', () => {
    const attempts: Array<[string, unknown[]]> = [
      ['common-people', [{ $match: { 'sharedData.cnicNumber': '35202-1234567-1' } }]],
      ['common-people', [{ $project: { s: '$employeeData.salary' } }]],
      ['common-people', [{ $match: { 'visitorData.criminalRecord': { $ne: null } } }]],
      ['security-incidents', [{ $project: { n: '$people.phoneNumber' } }]],
      ['security-restrictions', [{ $group: { _id: '$cnicDigits' } }]],
      ['security-lost-found-items', [{ $match: { returnedToPhone: '0300' } }]],
      ['security-server-channels', [{ $project: { p: '$connection.password' } }]],
      ['security-server-alerts', [{ $project: { k: { $ifNull: ['$imageKey', ''] } } }]],
      ['security-event-karkuns', [{ $project: { dutyCardBarcodeId: 1 } }]],
    ];
    attempts.forEach(([collection, pipeline]) =>
      expect(codeOf(() => securePipeline(everything, collection, pipeline, 10)), JSON.stringify(pipeline)).toBe(
        'FORBIDDEN'
      )
    );
  });

  it('refuses writes, JavaScript and reading field names as data', () => {
    const attempts = [
      [{ $out: 'x' }],
      [{ $merge: { into: 'x' } }],
      [{ $match: { $where: 'true' } }],
      [{ $project: { kv: { $objectToArray: '$$ROOT' } } }],
      [{ $project: { text: { $toString: '$$ROOT' } } }],
      [{ $project: { text: { $convert: { input: '$$ROOT', to: 'string' } } } }],
      [{ $project: { text: { $serializeEJSON: { input: '$$ROOT' } } } }],
      [{ $project: { hash: { $toHashedIndexKey: '$$ROOT' } } }],
      [{ $project: { v: { $getField: { $concat: ['cnic', 'Number'] } } } }],
      [{ $match: { $jsonSchema: { patternProperties: { '^cnicN': { pattern: '^35' } } } } }],
      [{ $facet: { a: [{ $out: 'x' }] } }],
    ];
    attempts.forEach(pipeline =>
      expect(codeOf(() => securePipeline(everything, 'common-people', pipeline, 10)), JSON.stringify(pipeline)).toBe(
        'BAD_USER_INPUT'
      )
    );
  });

  it('removes hidden fields from results at any depth', () => {
    const rows = [{ name: 'Gate 1', connection: { password: 'x' }, people: [{ name: 'B', cnicNumber: '2' }] }];
    expect(stripHiddenFields(rows, hiddenFields())).toEqual([{ name: 'Gate 1', people: [{ name: 'B' }] }]);
  });
});

describe('the prompt', () => {
  it('describes the access that is limited', () => {
    expect(describeAiAccess(incidents)).toContain('- Incidents: yes, except restricted ones');
    expect(describeAiAccess(everything)).toContain('- Incidents: yes\n');
    expect(describeAiAccess(access(P.SECURITY_VIEW_BAGGAGE_REPORT))).toContain('only outstanding ones (baggage)');
    expect(describeAiAccess(access(P.SECURITY_USE_AI_ASSISTANT))).toContain('- Baggage and parking cards: no');
  });

  it('has an entry for every collection in the policy, and gives each user only theirs', () => {
    expect(Object.keys(DATA_DICTIONARY).sort()).toEqual(Object.keys(COLLECTION_POLICIES).sort());
    expect(dataDictionaryFor(incidents)).toContain('## security-incidents');
    expect(dataDictionaryFor(incidents)).not.toContain('## security-restrictions');
  });

  it('names every status and type', () => {
    const named: Record<string, string[]> = {
      'security-visitor-stays': StayReasons.map(reason => reason._id),
      'security-visitor-cards': [
        ...Object.values(VisitorCardTypes),
        ...Object.values(VisitorCardStatus),
        ...Object.values(VehicleTypes),
      ],
      'security-booths': Object.values(SecurityBoothTypes),
      'security-incidents': [
        ...SECURITY_INCIDENT_STATUSES,
        ...SECURITY_INCIDENT_SEVERITIES,
        ...SECURITY_INCIDENT_SOURCES,
        ...SECURITY_INCIDENT_PERSON_ROLES,
        ...SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES,
        ...SECURITY_INCIDENT_ACTION_TYPES,
      ],
      'security-restrictions': [
        ...SECURITY_RESTRICTION_TYPES,
        ...SECURITY_RESTRICTION_SCOPES,
        ...SECURITY_RESTRICTION_STATUSES,
      ],
      'security-lost-found-items': [...SECURITY_LOST_FOUND_KINDS, ...SECURITY_LOST_FOUND_STATUSES],
      'security-risks': Object.values(SecurityRiskStatus).map(status => `${status}`),
      'security-inspections': [...SECURITY_INSPECTION_STATUSES, ...SECURITY_INSPECTION_RESULTS],
      'security-drills': [...SECURITY_DRILL_TYPES, ...SECURITY_DRILL_OUTCOMES],
    };
    Object.entries(named).forEach(([collection, values]) =>
      expect(values.filter(value => !DATA_DICTIONARY[collection].includes(value)), collection).toEqual([])
    );
  });
});
