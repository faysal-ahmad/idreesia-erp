import { type FieldDefinitionNode, type ObjectTypeExtensionNode, valueFromASTUntyped } from 'graphql';
import { describe, expect, it } from 'vitest';

import { Permissions } from 'meteor/idreesia-common/constants';
import { CorrespondencePermissionCatalog } from 'meteor/idreesia-common/constants/correspondence';

import conversation from './conversation/conversation';
import peghamToken from './pegham-token/pegham-token';
import person from './person/person';
import issueCategory from './issue-category/issue-category';
import questionnaire from './questionnaire/questionnaire';

const permissionsOf = (field: FieldDefinitionNode) => {
  const names = field.directives
    ?.find(directive => directive.name.value === 'checkPermissions')
    ?.arguments?.find(argument => argument.name.value === 'permissions');
  return ((names ? valueFromASTUntyped(names.value) : []) as string[]).map(
    name => (Permissions as Record<string, string>)[name]
  );
};

describe('reading conversations', () => {
  it('is allowed by every permission for conversations', () => {
    const expected = CorrespondencePermissionCatalog.find(
      group => group.featureKey === 'conversations'
    )!.permissions.map(permission => permission.key);
    const reads = [conversation, peghamToken, person, issueCategory, questionnaire]
      .flatMap(document => document.definitions)
      .filter(
        (definition): definition is ObjectTypeExtensionNode =>
          definition.kind === 'ObjectTypeExtension' && definition.name.value === 'Query'
      )
      .flatMap(definition => definition.fields ?? [])
      .filter(field => permissionsOf(field).includes(Permissions.CORRESPONDENCE_VIEW_CONVERSATIONS));

    expect(reads).toHaveLength(13);
    for (const field of reads) {
      expect(permissionsOf(field).sort(), field.name.value).toEqual([...expected].sort());
    }
  });
});
