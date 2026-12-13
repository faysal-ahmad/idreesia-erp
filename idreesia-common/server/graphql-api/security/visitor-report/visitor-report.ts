import gql from 'graphql-tag';

export default gql`
# One visitor on the Visitor Report, with their night stays and tokens in the
# report's date range.
type VisitorReportRowType {
  _id: String
  visitor: PersonType
  stays: [VisitorStayType]
  bagTokens: [VisitorTokenType]
  parkingTokens: [VisitorTokenType]
  latestActivityDate: String
}

type PagedVisitorReportType {
  totalResults: Int
  data: [VisitorReportRowType]
}

extend type Query {
  pagedVisitorReport(queryString: String!): PagedVisitorReportType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])
}
`;
