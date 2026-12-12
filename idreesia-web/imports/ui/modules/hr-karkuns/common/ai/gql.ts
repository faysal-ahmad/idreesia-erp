import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  HrKarkunAiStatusQuery,
  HrKarkunAiStatusQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const HR_KARKUN_AI_STATUS: TypedDocumentNode<
  HrKarkunAiStatusQuery,
  HrKarkunAiStatusQueryVariables
> = gql`
  query hrKarkunAiStatus {
    hrKarkunAiStatus {
      configured
      queriesConfigured
    }
  }
`;
