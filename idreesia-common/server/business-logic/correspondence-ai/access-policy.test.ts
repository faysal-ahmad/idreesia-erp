import { describe, expect, it } from 'vitest';

import { Permissions as P } from 'meteor/idreesia-common/constants';
import {
  CONVERSATION_STATES,
  ConversationActionType,
  CorrespondencePermissionCatalog,
  PERSON_RELATIONSHIPS,
  QUESTION_TYPES,
} from 'meteor/idreesia-common/constants/correspondence';

import {
  type AiUser,
  COLLECTION_POLICIES,
  hiddenFields,
  readableCollections,
  resolveAiAccess,
  securePipeline,
  stripHiddenFields,
} from './access-policy';
import { DATA_DICTIONARY, dataDictionaryFor } from './data-dictionary';

const access = (...permissions: string[]) => resolveAiAccess({ permissions });
const viewer = access(P.CORRESPONDENCE_VIEW_CONVERSATIONS);
const everything = resolveAiAccess({ isSuperAdmin: true } as AiUser);

const codeOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
  throw new Error('expected an error');
};

describe('what can be read', () => {
  it('is nothing with only Use AI Assistant, or for a locked user', () => {
    expect(readableCollections(access(P.CORRESPONDENCE_USE_AI_ASSISTANT))).toEqual([]);
    expect(readableCollections(resolveAiAccess({ isSuperAdmin: true, locked: true }))).toEqual([]);
    expect(readableCollections(access(P.HR_VIEW_KARKUNS, P.HR_VIEW_EMPLOYEES))).toEqual([]);
  });

  it('includes conversations for each of their permissions, but not the setup', () => {
    const permissions = CorrespondencePermissionCatalog.find(
      group => group.featureKey === 'conversations'
    )!.permissions;
    expect(permissions.length).toBeGreaterThan(1);
    permissions.forEach(({ key }) => {
      const readable = readableCollections(access(key));
      expect(readable, key).toEqual(
        expect.arrayContaining(['correspondence-conversations', 'correspondence-entries', 'correspondence-people'])
      );
      expect(readable, key).not.toContain('correspondence-questionnaires');
    });
  });

  it('includes the setup but not conversations for the setup permissions', () => {
    [P.CORRESPONDENCE_VIEW_SETUP_DATA, P.CORRESPONDENCE_MANAGE_SETUP_DATA].forEach(permission =>
      expect(readableCollections(access(permission)).sort()).toEqual([
        'correspondence-issue-categories',
        'correspondence-library-responses',
        'correspondence-questionnaires',
      ])
    );
  });

  it('includes only the Pegham tokens for their permissions, and not for conversations', () => {
    [P.CORRESPONDENCE_VIEW_PEGHAM_TOKENS, P.CORRESPONDENCE_MANAGE_PEGHAM_TOKENS].forEach(permission =>
      expect(readableCollections(access(permission))).toEqual(['correspondence-pegham-tokens'])
    );
    expect(readableCollections(viewer)).not.toContain('correspondence-pegham-tokens');
  });

  it('never includes the assistant\'s own records, users or other modules', () => {
    const readable = readableCollections(everything);
    ['correspondence-ai-chats', 'correspondence-ai-query-results', 'users', 'common-people', 'ai-usage-logs'].forEach(
      collection => {
        expect(readable).not.toContain(collection);
        expect(codeOf(() => securePipeline(everything, collection, [], 10))).toBe('FORBIDDEN');
      }
    );
  });
});

describe('securePipeline', () => {
  it('refuses joins into what the user may not read', () => {
    const joins = [
      [{ $lookup: { from: 'users', localField: 'createdBy', foreignField: '_id', as: 'u' } }],
      [{ $unionWith: 'correspondence-questionnaires' }],
      [{ $facet: { a: [{ $lookup: { from: 'common-people', pipeline: [], as: 'p' } }] } }],
      [{ $graphLookup: { from: 'users', startWith: '$createdBy', connectFromField: '_id', connectToField: '_id', as: 'u' } }],
    ];
    joins.forEach(pipeline =>
      expect(codeOf(() => securePipeline(viewer, 'correspondence-conversations', pipeline, 10))).toBe('FORBIDDEN')
    );
  });

  it('gives those who respond only the active library responses, also inside a $lookup', () => {
    const responder = access(P.CORRESPONDENCE_RESPOND_TO_CONVERSATIONS);
    expect(securePipeline(responder, 'correspondence-library-responses', [], 10)).toEqual([
      { $match: { isActive: true } },
      { $limit: 10 },
    ]);
    const [lookup] = securePipeline(
      responder,
      'correspondence-issue-categories',
      [{ $lookup: { from: 'correspondence-library-responses', localField: '_id', foreignField: 'issueCategoryId', as: 'r' } }],
      10
    ) as Array<{ $lookup: { pipeline: unknown[] } }>;
    expect(lookup.$lookup.pipeline).toEqual([{ $match: { isActive: true } }]);
    expect(securePipeline(everything, 'correspondence-library-responses', [], 10)).toEqual([{ $limit: 10 }]);
    expect(codeOf(() => securePipeline(viewer, 'correspondence-library-responses', [], 10))).toBe('FORBIDDEN');
  });

  it('refuses any mention of a hidden field', () => {
    const attempts = [
      [{ $match: { mobileNumber: '+923001234567' } }],
      [{ $project: { n: '$landlineNumber' } }],
      [{ $group: { _id: '$cnicNumber' } }],
      [{ $project: { n: { $ifNull: ['$landlineDigits', ''] } } }],
      [{ $lookup: { from: 'correspondence-people', localField: 'x', foreignField: 'cnicNumber', as: 'p' } }],
    ];
    attempts.forEach(pipeline =>
      expect(
        codeOf(() => securePipeline(everything, 'correspondence-people', pipeline, 10)),
        JSON.stringify(pipeline)
      ).toBe('FORBIDDEN')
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
      expect(codeOf(() => securePipeline(everything, 'correspondence-people', pipeline, 10)), JSON.stringify(pipeline)).toBe(
        'BAD_USER_INPUT'
      )
    );
  });

  it('removes hidden fields from results at any depth', () => {
    const rows = [{ name: 'A', mobileNumber: '1', people: [{ name: 'B', cnicNumber: '2', landlineDigits: '3' }] }];
    expect(stripHiddenFields(rows, hiddenFields())).toEqual([{ name: 'A', people: [{ name: 'B' }] }]);
  });
});

describe('the data dictionary', () => {
  it('has an entry for every collection in the policy, and gives each user only theirs', () => {
    expect(Object.keys(DATA_DICTIONARY).sort()).toEqual(Object.keys(COLLECTION_POLICIES).sort());
    expect(dataDictionaryFor(viewer)).toContain('## correspondence-entries');
    expect(dataDictionaryFor(viewer)).not.toContain('## correspondence-questionnaires');
  });

  it('names every state, action, relationship and question type', () => {
    const missing = (collection: string, values: string[]) =>
      values.filter(value => !DATA_DICTIONARY[collection].includes(value));
    expect(missing('correspondence-conversations', CONVERSATION_STATES)).toEqual([]);
    expect(missing('correspondence-entries', Object.values(ConversationActionType))).toEqual([]);
    expect(missing('correspondence-relationships', PERSON_RELATIONSHIPS)).toEqual([]);
    expect(missing('correspondence-questionnaires', QUESTION_TYPES)).toEqual([]);
  });
});
