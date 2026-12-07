import gql from 'graphql-tag';

export default gql`
type HrKarkunInductionTemplateItemType {
  _id: String
  title: String
  # A karkun document to acknowledge, or a karkun training course to attend.
  documentId: String
  courseId: String

  document: HrKarkunDocumentType
  course: HrKarkunTrainingCourseType
}

input HrKarkunInductionTemplateItemInput {
  _id: String
  title: String!
  documentId: String
  courseId: String
}

type HrKarkunInductionTemplateType {
  _id: String
  name: String
  # Empty: the default, for karkuns whose duties have no template of their own.
  dutyIds: [String]
  items: [HrKarkunInductionTemplateItemType]
  isActive: Boolean

  duties: [DutyType]
  # Inductions started from it; a used template can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type HrKarkunInductionItemType {
  _id: String
  title: String
  documentId: String
  courseId: String
  completedOn: String
  completedBy: String
  remarks: String

  document: HrKarkunDocumentType
  course: HrKarkunTrainingCourseType
}

type HrKarkunInductionType {
  _id: String
  personId: String
  templateId: String
  templateName: String
  startedOn: String
  items: [HrKarkunInductionItemType]
  # open, completed or cancelled
  status: String
  completedAt: String
  cancelledAt: String
  cancelledBy: String
  version: Int

  person: PersonType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allHrKarkunInductionTemplates: [HrKarkunInductionTemplateType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_TRAINING, HR_MANAGE_KARKUNS_SETUP_DATA])
  # The karkun's latest induction that wasn't cancelled.
  hrKarkunInduction(personId: String!): HrKarkunInductionType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_TRAINING])
  # Every induction of the karkun, cancelled ones included, newest first.
  hrKarkunInductionsByPersonId(personId: String!): [HrKarkunInductionType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_TRAINING])
}

extend type Mutation {
  createHrKarkunInductionTemplate(
    name: String!
    dutyIds: [String]
    items: [HrKarkunInductionTemplateItemInput]!
    isActive: Boolean!
  ): HrKarkunInductionTemplateType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateHrKarkunInductionTemplate(
    _id: String!
    name: String!
    dutyIds: [String]
    items: [HrKarkunInductionTemplateItemInput]!
    isActive: Boolean!
  ): HrKarkunInductionTemplateType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeHrKarkunInductionTemplate(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])

  # Empty templateId: the template of one of the karkun's duties, else the default.
  startHrKarkunInduction(personId: String!, templateId: String, startedOn: String): HrKarkunInductionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  completeHrKarkunInductionItem(
    _id: String!
    version: Int!
    itemId: String!
    completedOn: String
    remarks: String
  ): HrKarkunInductionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  reopenHrKarkunInductionItem(_id: String!, version: Int!, itemId: String!): HrKarkunInductionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
  cancelHrKarkunInduction(_id: String!): HrKarkunInductionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_TRAINING])
}
`;
