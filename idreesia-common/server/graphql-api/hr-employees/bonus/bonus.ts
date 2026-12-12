import gql from 'graphql-tag';

export default gql`
type BonusTypeType {
  _id: String
  name: String
  # salary-multiple or fixed: copied onto each new run of this type.
  defaultBasis: String
  defaultValue: Float
  isActive: Boolean

  # Runs using it; a used type can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type BonusRunType {
  _id: String
  name: String
  bonusTypeId: String
  # MM-yyyy: everyone employed in this month gets a line.
  month: String
  basis: String
  value: Float
  # separate or with-salary
  paymentMode: String
  # MM-yyyy: the salary month a with-salary run is paid in.
  salaryMonth: String
  remarks: String
  # draft, submitted, approved, paid or cancelled
  status: String
  submittedAt: String
  submittedBy: String
  # Set when a submitted run was returned to draft.
  returnedAt: String
  returnedBy: String
  returnReason: String
  approvedAt: String
  approvedBy: String
  paidOn: String
  cancelledAt: String
  cancelledBy: String
  version: Int

  bonusType: BonusTypeType
  employees: Int
  total: Float
  lines: [BonusLineType]

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedBonusRunType {
  totalResults: Int
  data: [BonusRunType]
}

# One employee's bonus in a run.
type BonusLineType {
  _id: String
  runId: String
  personId: String
  amount: Float
  # The monthly salary a salary-multiple amount came from.
  basisSalary: Float
  jobId: String
  remarks: String
  # The salary row a with-salary bonus was added to.
  salaryId: String
  paidOn: String

  person: HrEmployeeType
  job: JobType
  run: BonusRunType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allBonusTypes: [BonusTypeType]
    @checkPermissions(permissions: [HR_VIEW_PAYROLL, HR_MANAGE_PAYROLL, HR_APPROVE_BONUSES, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA])

  pagedBonusRuns(
    bonusTypeId: String
    year: String
    statuses: [String]
    pageIndex: String
    pageSize: String
  ): PagedBonusRunType
    @checkPermissions(permissions: [HR_VIEW_PAYROLL, HR_MANAGE_PAYROLL, HR_APPROVE_BONUSES])
  bonusRunById(_id: String!): BonusRunType
    @checkPermissions(permissions: [HR_VIEW_PAYROLL, HR_MANAGE_PAYROLL, HR_APPROVE_BONUSES])
  bonusLinesByPersonId(personId: String!): [BonusLineType]
    @checkPermissions(permissions: [HR_VIEW_PAYROLL, HR_MANAGE_PAYROLL, HR_APPROVE_BONUSES])

  # Employees, to add to a bonus run.
  pagedHrBonusEmployees(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
}

extend type Mutation {
  createBonusType(
    name: String!
    defaultBasis: String!
    defaultValue: Float!
    isActive: Boolean!
  ): BonusTypeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateBonusType(
    _id: String!
    name: String!
    defaultBasis: String!
    defaultValue: Float!
    isActive: Boolean!
  ): BonusTypeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeBonusType(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])

  createBonusRun(
    name: String!
    bonusTypeId: String!
    month: String!
    paymentMode: String!
    salaryMonth: String
    remarks: String
  ): BonusRunType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  updateBonusRun(
    _id: String!
    version: Int!
    name: String!
    paymentMode: String!
    salaryMonth: String
    remarks: String
  ): BonusRunType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  regenerateBonusRun(_id: String!, version: Int!): BonusRunType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  addBonusLine(runId: String!, personId: String!, amount: Float, remarks: String): BonusLineType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  updateBonusLine(_id: String!, amount: Float!, remarks: String): BonusLineType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  removeBonusLine(_id: String!): Boolean
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  submitBonusRun(_id: String!): BonusRunType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  withdrawBonusRun(_id: String!): BonusRunType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  returnBonusRun(_id: String!, returnReason: String!): BonusRunType
    @checkPermissions(permissions: [HR_APPROVE_BONUSES])
  approveBonusRun(_id: String!): BonusRunType
    @checkPermissions(permissions: [HR_APPROVE_BONUSES])
  markBonusRunPaid(_id: String!, paidOn: String): BonusRunType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  payBonusLineSeparately(_id: String!, paidOn: String): BonusLineType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
  cancelBonusRun(_id: String!): BonusRunType
    @checkPermissions(permissions: [HR_MANAGE_PAYROLL])
}
`;
