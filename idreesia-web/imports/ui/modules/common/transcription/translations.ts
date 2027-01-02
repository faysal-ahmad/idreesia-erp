import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';

import { ModuleNames, Permissions } from 'meteor/idreesia-common/constants';
import type {
  TranslateCorrespondenceTextMutation,
  TranslateCorrespondenceTextMutationVariables,
  TranslateHrKarkunTextMutation,
  TranslateHrKarkunTextMutationVariables,
  TranslateHrTextMutation,
  TranslateHrTextMutationVariables,
  TranslateSecurityTextMutation,
  TranslateSecurityTextMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// All answer as `translation`, so that the tool can use any of them.

const TRANSLATE_HR_TEXT: TypedDocumentNode<
  TranslateHrTextMutation,
  TranslateHrTextMutationVariables
> = gql`
  mutation translateHrText($text: String!, $targetLanguage: String!) {
    translation: translateHrText(text: $text, targetLanguage: $targetLanguage)
  }
`;

const TRANSLATE_HR_KARKUN_TEXT: TypedDocumentNode<
  TranslateHrKarkunTextMutation,
  TranslateHrKarkunTextMutationVariables
> = gql`
  mutation translateHrKarkunText($text: String!, $targetLanguage: String!) {
    translation: translateHrKarkunText(text: $text, targetLanguage: $targetLanguage)
  }
`;

const TRANSLATE_CORRESPONDENCE_TEXT: TypedDocumentNode<
  TranslateCorrespondenceTextMutation,
  TranslateCorrespondenceTextMutationVariables
> = gql`
  mutation translateCorrespondenceText($text: String!, $targetLanguage: String!) {
    translation: translateCorrespondenceText(text: $text, targetLanguage: $targetLanguage)
  }
`;

const TRANSLATE_SECURITY_TEXT: TypedDocumentNode<
  TranslateSecurityTextMutation,
  TranslateSecurityTextMutationVariables
> = gql`
  mutation translateSecurityText($text: String!, $targetLanguage: String!) {
    translation: translateSecurityText(text: $text, targetLanguage: $targetLanguage)
  }
`;

/** How each module that has the tool translates, and the permission its server asks for. */
export const moduleTranslations = {
  [ModuleNames.hrEmployees]: {
    mutation: TRANSLATE_HR_TEXT,
    permission: Permissions.HR_USE_AI_ASSISTANT,
  },
  [ModuleNames.hrKarkuns]: {
    mutation: TRANSLATE_HR_KARKUN_TEXT,
    permission: Permissions.HR_KARKUNS_USE_AI_ASSISTANT,
  },
  [ModuleNames.correspondence]: {
    mutation: TRANSLATE_CORRESPONDENCE_TEXT,
    permission: Permissions.CORRESPONDENCE_USE_AI_ASSISTANT,
  },
  [ModuleNames.security]: {
    mutation: TRANSLATE_SECURITY_TEXT,
    permission: Permissions.SECURITY_USE_AI_ASSISTANT,
  },
};
