import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import type {
  ReferenceJobsQuery,
  ReferenceJobsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const QUERY: TypedDocumentNode<ReferenceJobsQuery, ReferenceJobsQueryVariables> = gql`
  query referenceJobs {
    referenceJobs {
      _id
      name
    }
  }
`;

const useReferenceJobs = () => {
  const { data, loading } = useQuery(QUERY);
  return {
    referenceJobs: data?.referenceJobs ?? null,
    referenceJobsLoading: loading,
  };
};

export default useReferenceJobs;
