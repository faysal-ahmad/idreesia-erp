import gql from 'graphql-tag';

export default gql`
type EmploymentEventType {
  _id: String
  personId: String
  eventType: String
  effectiveDate: String
  exitReason: String
  details: JSON
  remarks: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type HrPayChangeResultType {
  employee: HrEmployeeType
  # Months whose approved salary rows were left with the old pay.
  skippedApprovedMonths: [String]
}

# What ending someone's employment warns about. Only what that screen needs,
# so employee management doesn't read the loans themselves.
type HrEmployeeExitInfoType {
  personId: String
  loanOutstanding: Float
}

type HrProbationAppraisalInfoType {
  periodFrom: String
  periodTo: String
  status: String
  overallRating: Float
  # The label of the whole-number rating nearest overallRating.
  ratingLabel: String
}

# What confirming someone warns about. Only what that screen needs, so
# employee management doesn't read the induction or appraisal themselves.
type HrEmployeeConfirmationInfoType {
  personId: String
  openInductionItems: Int
  probationAppraisal: HrProbationAppraisalInfoType
}

type HrEmploymentSettingsType {
  defaultProbationMonths: Int
  updatedAt: String
  updatedBy: String
}

extend type Query {
  employmentEventsByPersonId(personId: String!): [EmploymentEventType]
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES])

  # Karkuns of Multan, to pick whom an employee reports to.
  pagedHrReportsToKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  hrEmploymentSettings: HrEmploymentSettingsType
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA])

  # For the End Employment screen.
  hrEmployeeExitInfo(personId: String!): HrEmployeeExitInfoType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  # For the Confirm Employee screen.
  hrEmployeeConfirmationInfo(personId: String!): HrEmployeeConfirmationInfoType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])
}

extend type Mutation {
  hireEmployee(
    personId: String!
    jobId: String!
    startDate: String!
    onProbation: Boolean!
    probationEndDate: String
    salary: Float!
    benefits: [BenefitLineInput]
    remarks: String
  ): HrEmployeeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  rejoinEmployee(
    personId: String!
    jobId: String!
    startDate: String!
    onProbation: Boolean!
    probationEndDate: String
    salary: Float!
    benefits: [BenefitLineInput]
    remarks: String
  ): HrEmployeeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  confirmEmployee(
    personId: String!
    confirmationDate: String!
    remarks: String
  ): HrEmployeeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  changeEmployeeJob(
    personId: String!
    jobId: String!
    effectiveDate: String!
    remarks: String
  ): HrEmployeeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  # effectiveMonth is MM-yyyy.
  changeEmployeePay(
    personId: String!
    salary: Float!
    benefits: [BenefitLineInput]
    effectiveMonth: String!
    remarks: String
  ): HrPayChangeResultType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  exitEmployee(
    personId: String!
    endDate: String!
    exitReason: String!
    remarks: String
  ): HrEmployeeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  updateHrEmploymentSettings(defaultProbationMonths: Int!): HrEmploymentSettingsType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
}
`;
