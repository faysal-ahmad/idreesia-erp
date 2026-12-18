import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PagedPurchasingProjectsQuery,
  PagedPurchasingProjectsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PAGED_PURCHASING_PROJECTS: TypedDocumentNode<
  PagedPurchasingProjectsQuery,
  PagedPurchasingProjectsQueryVariables
> = gql`
  query pagedPurchasingProjects($search: String, $status: String, $pageIndex: Int, $pageSize: Int) {
    pagedPurchasingProjects(search: $search, status: $status, pageIndex: $pageIndex, pageSize: $pageSize) {
      totalResults
      data {
        _id
        name
        status
        budget
        startDate
        endDate
        summary {
          requisitionCount
          ordered
          invoiced
          paid
        }
      }
    }
  }
`;

export default PAGED_PURCHASING_PROJECTS;
