import gql from 'graphql-tag';

export default gql`
# A number given to a person with a response, e.g. 2027-01-0001. It has no conversation or
# person record, as those who only view tokens may not read these.
type CorrespondencePeghamTokenType {
  _id: String!
  tokenNumber: String!
  conversationId: String!
  conversationNumber: String
  # The person with the issue.
  personId: String!
  personName: String
  # pending | closed | cancelled
  status: String!
  # When and by whom it was closed or cancelled.
  endedAt: String
  endedBy: String
  # Only in the lists of tokens, like createdByName. Not on a conversation.
  endedByName: String
  createdAt: String!
  createdBy: String
  createdByName: String
  updatedAt: String
  updatedBy: String
}

type PagedCorrespondencePeghamTokenType {
  totalResults: Int
  data: [CorrespondencePeghamTokenType!]
}

extend type Query {
  # Those that are pending, those that were closed or cancelled (showEnded), or both,
  # latest first.
  # searchText is part of the token.
  pagedCorrespondencePeghamTokens(showPending: Boolean!, showEnded: Boolean!, searchText: String, pageIndex: String, pageSize: String): PagedCorrespondencePeghamTokenType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_PEGHAM_TOKENS, CORRESPONDENCE_MANAGE_PEGHAM_TOKENS])
  # Every one for the conversations about the person's own issues, latest first. For their
  # page, so for those who can read conversations, which show their tokens too.
  correspondencePersonPeghamTokens(personId: String!): [CorrespondencePeghamTokenType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
}

extend type Mutation {
  # Both are only for a pending token, and are added to the conversation's timeline.
  closeCorrespondencePeghamToken(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PEGHAM_TOKENS])
  cancelCorrespondencePeghamToken(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_PEGHAM_TOKENS])
}
`;
