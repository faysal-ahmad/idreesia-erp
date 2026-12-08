import gql from 'graphql-tag';

export default gql`
# Mehfil Coordination: the karkuns of every city. Each operation that takes a
# karkun id reaches only current karkuns.
input MehfilCoordinationKarkunFilter {
  name: String
  cnicNumber: String
  phoneNumber: String
  bloodGroup: String
  # A city or mehfil: its karkuns, by their city or their mehfil.
  locationId: String
  pageIndex: String
  pageSize: String
}

extend type Query {
  mehfilCoordinationKarkunById(_id: String!): PersonType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_KARKUNS, MEHFIL_COORDINATION_MANAGE_KARKUNS]
    )

  pagedMehfilCoordinationKarkuns(filter: MehfilCoordinationKarkunFilter): PagedKarkunType
    @checkPermissions(
      permissions: [MEHFIL_COORDINATION_VIEW_KARKUNS, MEHFIL_COORDINATION_MANAGE_KARKUNS]
    )

  # People who are not karkuns yet, to make a karkun.
  pagedMehfilCoordinationKarkunCandidatePeople(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_KARKUNS])
}

extend type Mutation {
  createMehfilCoordinationKarkun(
    name: String!
    parentName: String
    cnicNumber: String
    contactNumber1: String
    contactNumber2: String
    emailAddress: String
    currentAddress: String
    cityLocationId: String!
    mehfilLocationId: String
    permanentAddress: String
    bloodGroup: String
    educationalQualification: String
    meansOfEarning: String
    ehadDate: String
    birthDate: String
    referenceName: String
  ): PersonType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_KARKUNS])

  # Makes a visitor or employee a karkun of the city and (optionally) mehfil.
  promoteMehfilCoordinationKarkun(
    _id: String!
    cityLocationId: String!
    mehfilLocationId: String
  ): PersonType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_KARKUNS])

  updateMehfilCoordinationKarkun(
    _id: String!
    name: String!
    parentName: String
    cnicNumber: String
    contactNumber1: String
    contactNumber2: String
    emailAddress: String
    currentAddress: String
    permanentAddress: String
    cityLocationId: String!
    mehfilLocationId: String
    bloodGroup: String
    educationalQualification: String
    meansOfEarning: String
    ehadDate: String
    birthDate: String
    deathDate: String
    referenceName: String
  ): PersonType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_KARKUNS])

  deleteMehfilCoordinationKarkun(_id: String!): Int
    @superAdminOnly

  setMehfilCoordinationKarkunProfileImage(_id: String!, imageData: String!): PersonType
    @checkPermissions(permissions: [MEHFIL_COORDINATION_MANAGE_KARKUNS])
}
`;
