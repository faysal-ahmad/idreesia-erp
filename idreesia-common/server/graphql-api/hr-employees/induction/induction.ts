import gql from 'graphql-tag';

export default gql`
type InductionTemplateItemType {
  _id: String
  title: String
  documentId: String
  courseId: String

  document: HrDocumentType
  course: TrainingCourseType
}

input InductionTemplateItemInput {
  _id: String
  title: String!
  documentId: String
  courseId: String
}

type InductionTemplateType {
  _id: String
  name: String
  # Empty: the default, for jobs without a template of their own.
  jobIds: [String]
  items: [InductionTemplateItemType]
  isActive: Boolean

  jobs: [JobType]
  # Inductions started from it; a used template can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type InductionItemType {
  _id: String
  title: String
  documentId: String
  courseId: String
  completedOn: String
  completedBy: String
  remarks: String

  document: HrDocumentType
  course: TrainingCourseType
}

type InductionType {
  _id: String
  personId: String
  templateId: String
  templateName: String
  startedOn: String
  items: [InductionItemType]
  # open, completed or cancelled
  status: String
  completedAt: String
  version: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allInductionTemplates: [InductionTemplateType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA])
  # The employee's latest induction.
  employeeInduction(personId: String!): InductionType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS])
}

extend type Mutation {
  createInductionTemplate(
    name: String!
    jobIds: [String]
    items: [InductionTemplateItemInput]!
    isActive: Boolean!
  ): InductionTemplateType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateInductionTemplate(
    _id: String!
    name: String!
    jobIds: [String]
    items: [InductionTemplateItemInput]!
    isActive: Boolean!
  ): InductionTemplateType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeInductionTemplate(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])

  # For an existing employee; new ones get theirs when hired.
  startInduction(personId: String!, templateId: String, startedOn: String): InductionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  completeInductionItem(
    _id: String!
    itemId: String!
    completedOn: String
    remarks: String
  ): InductionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  reopenInductionItem(_id: String!, itemId: String!): InductionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
}
`;
