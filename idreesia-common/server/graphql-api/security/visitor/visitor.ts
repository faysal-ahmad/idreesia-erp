import gql from 'graphql-tag';

export default gql`
input VisitorFilter {
  name: String
  cnicNumber: String
  phoneNumber: String
  city: String
  ehadDuration: String
  ehadDate: String
  additionalInfo: String
  dataSource: String
  updatedBetween: String
  tagId: String
  pageIndex: String
  pageSize: String
}

type PagedVisitorType {
  totalResults: Int
  data: [PersonType]
}

# What was read from a photo or scan of the front of a CNIC. OCR makes mistakes, so these are
# suggestions for the operator to check.
type IdCardReadResultType {
  # One of the IdCardReadStatus values: read | no_text | invalid_image | error
  status: String
  # Every line read, top to bottom.
  textLines: [String]
  # As printed: 12345-1234567-1.
  identityNumber: String
  name: String
  fatherName: String
  husbandName: String
  # M, F or X.
  gender: String
  # ISO dates, YYYY-MM-DD.
  dateOfBirth: String
  dateOfIssue: String
  dateOfExpiry: String
}

type FaceVectorResultType {
  # One of the ImageVectorStatus values: computed | no_face | multiple_faces | too_small | error
  status: String
  # Only populated when status is 'computed'
  vector: [Float!]
}

type VisitorFaceMatchType {
  person: PersonType
  # Raw cosine similarity, not Atlas' normalised score
  score: Float
}

extend type Query {
  pagedSecurityVisitors(filter: VisitorFilter): PagedVisitorType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  securityVisitorById(_id: String!): PersonType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  securityVisitorByCnic(cnicNumbers: [String]!): PersonType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Step one of face search - embeds the captured photo and reports whether it is usable.
  # Deliberately does not search, so the capture dialog can report a bad photo and let the
  # operator retake without leaving the dialog.
  securityFaceVectorFromImage(imageData: String!): FaceVectorResultType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Reads the fields off a visitor's CNIC, so the operator can search by its identity number.
  securityReadIdCard(imageData: String!): IdCardReadResultType
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Reads the QR code (a barcode on older cards) off a printed visitor card or night stay card:
  # the record's _id, or null when neither could be read.
  securityReadCardBarcode(imageData: String!): String
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])

  # Step two - matches an already-computed vector against everyone who has one.
  securityVisitorsByFaceVector(vector: [Float!]!, limit: Int): [VisitorFaceMatchType]
  @checkPermissions(permissions: [SECURITY_VIEW_VISITORS, SECURITY_CREATE_VISITORS, SECURITY_EDIT_VISITORS])
}

extend type Mutation {
  createSecurityVisitor(
    name: String!
    parentName: String!
    cnicNumber: String
    ehadDate: String!
    birthDate: String
    referenceName: String!
    contactNumber1: String
    contactNumber2: String
    city: String
    country: String
    currentAddress: String
    permanentAddress: String
    educationalQualification: String
    meansOfEarning: String
    imageData: String
    tagIds: [String]
  ): PersonType
  @checkPermissions(permissions: [SECURITY_CREATE_VISITORS])

  updateSecurityVisitor(
    _id: String!
    name: String!
    parentName: String!
    cnicNumber: String
    ehadDate: String!
    birthDate: String
    referenceName: String!
    contactNumber1: String
    contactNumber2: String
    city: String
    country: String
    currentAddress: String
    permanentAddress: String
    educationalQualification: String
    meansOfEarning: String
    tagIds: [String]
  ): PersonType
  @checkPermissions(permissions: [SECURITY_EDIT_VISITORS])

  deleteSecurityVisitor(_id: String!): Int
  @checkPermissions(permissions: [SECURITY_DELETE_VISITORS])

  setSecurityVisitorImage(_id: String!, imageData: String!): PersonType
  @checkPermissions(permissions: [SECURITY_EDIT_VISITORS])

  updateSecurityVisitorNotes(
    _id: String!
    criminalRecord: String
    otherNotes: String
  ): PersonType
  @checkPermissions(permissions: [SECURITY_EDIT_VISITORS])
}
`;
