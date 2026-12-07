import gql from 'graphql-tag';

export default gql`
type AppraisalCriterionType {
  _id: String
  title: String
  description: String
  weight: Float
}

input AppraisalCriterionInput {
  _id: String
  title: String!
  description: String
  weight: Float
}

type AppraisalTemplateType {
  _id: String
  name: String
  # probation, annual or other
  type: String
  # What each rating from 1 to 5 means.
  ratingLabels: [String]
  criteria: [AppraisalCriterionType]
  isActive: Boolean

  # Appraisals created from it; a used template can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type AppraisalRatingType {
  criterionId: String
  title: String
  description: String
  weight: Float
  rating: Int
  comments: String
}

input AppraisalRatingInput {
  criterionId: String!
  rating: Int
  comments: String
}

type HrAppraisalType {
  _id: String
  personId: String
  templateId: String
  templateName: String
  type: String
  periodFrom: String
  periodTo: String
  reviewerPersonId: String
  ratingLabels: [String]
  ratings: [AppraisalRatingType]
  # The weighted average, worked out when submitted.
  overallRating: Float
  strengths: String
  improvements: String
  recommendedCourseIds: [String]
  # draft, submitted, reviewed, acknowledged, closed or cancelled
  status: String
  submittedAt: String
  submittedBy: String
  returnedAt: String
  returnedBy: String
  returnReason: String
  reviewedAt: String
  reviewedBy: String
  reviewerComments: String
  acknowledgedAt: String
  # hr-recorded or self
  ackMethod: String
  ackRecordedBy: String
  employeeComments: String
  closedAt: String
  closedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  person: HrEmployeeType
  reviewer: HrEmployeeType
  recommendedCourses: [TrainingCourseType]
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrAppraisalType {
  totalResults: Int
  data: [HrAppraisalType]
}

extend type Query {
  allAppraisalTemplates: [AppraisalTemplateType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_APPRAISALS, HR_REVIEW_APPRAISALS, HR_MANAGE_EMPLOYEES_SETUP_DATA])
  pagedAppraisals(
    statuses: [String]
    type: String
    personId: String
    jobId: String
    fromDate: String
    toDate: String
    pageIndex: String
    pageSize: String
  ): PagedHrAppraisalType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_APPRAISALS, HR_REVIEW_APPRAISALS])
  appraisalById(_id: String!): HrAppraisalType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_APPRAISALS, HR_REVIEW_APPRAISALS])
  # Every appraisal of an employee, latest first.
  appraisalsByPersonId(personId: String!): [HrAppraisalType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_APPRAISALS, HR_REVIEW_APPRAISALS])
  # The probation appraisal of the current employment. Also read when confirming an employee.
  probationAppraisal(personId: String!): HrAppraisalType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_APPRAISALS, HR_REVIEW_APPRAISALS, HR_MANAGE_EMPLOYEES])

  # Current employees, to appraise.
  pagedAppraisalEmployees(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_APPRAISALS])
  # Karkuns of Multan, to pick a reviewer.
  pagedAppraisalReviewers(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_APPRAISALS])
}

extend type Mutation {
  createAppraisalTemplate(
    name: String!
    type: String!
    ratingLabels: [String]
    criteria: [AppraisalCriterionInput]!
    isActive: Boolean!
  ): AppraisalTemplateType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateAppraisalTemplate(
    _id: String!
    name: String!
    type: String!
    ratingLabels: [String]
    criteria: [AppraisalCriterionInput]!
    isActive: Boolean!
  ): AppraisalTemplateType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeAppraisalTemplate(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])

  createAppraisal(
    personId: String!
    templateId: String!
    periodFrom: String!
    periodTo: String!
    reviewerPersonId: String
  ): HrAppraisalType
    @checkPermissions(permissions: [HR_MANAGE_APPRAISALS])
  updateAppraisal(
    _id: String!
    version: Int!
    periodFrom: String!
    periodTo: String!
    reviewerPersonId: String
    ratings: [AppraisalRatingInput]
    strengths: String
    improvements: String
    recommendedCourseIds: [String]
  ): HrAppraisalType
    @checkPermissions(permissions: [HR_MANAGE_APPRAISALS])
  submitAppraisal(_id: String!): HrAppraisalType
    @checkPermissions(permissions: [HR_MANAGE_APPRAISALS])
  returnAppraisal(_id: String!, returnReason: String!): HrAppraisalType
    @checkPermissions(permissions: [HR_REVIEW_APPRAISALS])
  reviewAppraisal(_id: String!, reviewerComments: String): HrAppraisalType
    @checkPermissions(permissions: [HR_REVIEW_APPRAISALS])
  recordAppraisalAcknowledgement(
    _id: String!
    acknowledgedOn: String
    employeeComments: String
  ): HrAppraisalType
    @checkPermissions(permissions: [HR_MANAGE_APPRAISALS])
  closeAppraisal(_id: String!): HrAppraisalType
    @checkPermissions(permissions: [HR_REVIEW_APPRAISALS])
  cancelAppraisal(_id: String!, cancellationReason: String): HrAppraisalType
    @checkPermissions(permissions: [HR_MANAGE_APPRAISALS])
}
`;
