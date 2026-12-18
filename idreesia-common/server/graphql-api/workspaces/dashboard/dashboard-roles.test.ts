import { describe, expect, it } from 'vitest';
import { getDirective } from '@graphql-tools/utils';
import { makeExecutableSchema } from '@graphql-tools/schema';

import CheckCommitteeAccessSchema from '../../_directives/check-committee-access';
import DashboardSchema from './dashboard';

const schema = makeExecutableSchema({
  typeDefs: [
    CheckCommitteeAccessSchema,
    'type Query { _placeholder: Boolean }',
    DashboardSchema,
  ],
});

describe('dashboard role rules', () => {
  // Every role may open it; what each one gets is decided in
  // getCommitteeDashboard.
  it('workspaceDashboard is open to everyone on the committee', () => {
    const field = schema.getQueryType()!.getFields().workspaceDashboard;
    const directive = getDirective(schema, field, 'checkCommitteeAccess')?.[0];
    expect([...(directive?.roles as string[])].sort()).toEqual([
      'COORDINATOR',
      'GUEST',
      'MEMBER',
      'OBSERVER',
    ]);
  });
});
