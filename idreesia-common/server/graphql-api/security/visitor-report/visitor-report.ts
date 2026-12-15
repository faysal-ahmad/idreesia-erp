import gql from 'graphql-tag';

export default gql`
# One visitor on the Visitor Report, with their night stays and cards in the
# report's date range.
type VisitorReportRowType {
  _id: String
  visitor: PersonType
  stays: [VisitorStayType]
  baggageCards: [VisitorCardType]
  parkingCards: [VisitorCardType]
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
