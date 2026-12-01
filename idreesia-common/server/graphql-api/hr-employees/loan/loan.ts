import gql from 'graphql-tag';

export default gql`
type HrLoanType {
  _id: String
  personId: String
  # loan or salary-advance
  loanType: String
  amount: Float
  installmentAmount: Float
  # MM-yyyy: the first salary month it is deducted from.
  startMonth: String
  reason: String
  status: String
  approvedAt: String
  approvedBy: String
  rejectedAt: String
  rejectedBy: String
  rejectionReason: String
  cancelledAt: String
  cancelledBy: String
  disbursedOn: String
  disbursedBy: String
  settledOn: String
  writtenOffAt: String
  writtenOffBy: String
  # Carried over from the running balances on old salary sheets.
  isLegacy: Boolean
  version: Int

  person: HrEmployeeType
  # What is still owed.
  outstanding: Float
  transactions: [HrLoanTransactionType]
  writeOffs: [HrLoanWriteOffType]

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrLoanType {
  totalResults: Int
  data: [HrLoanType]
}

type HrLoanTransactionType {
  _id: String
  loanId: String
  month: String
  date: String
  # disbursement, repayment, adjustment or write-off
  type: String
  # Positive, except an adjustment, which is signed.
  amount: Float
  # salary, manual or migration
  source: String
  salaryId: String
  writeOffId: String
  remarks: String
  createdAt: String
  createdBy: String
}

type HrLoanWriteOffType {
  _id: String
  loanId: String
  personId: String
  amount: Float
  reason: String
  status: String
  approvedAt: String
  approvedBy: String
  rejectedAt: String
  rejectedBy: String
  rejectionReason: String
  cancelledAt: String
  cancelledBy: String
  version: Int

  loan: HrLoanType
  person: HrEmployeeType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrLoanWriteOffType {
  totalResults: Int
  data: [HrLoanWriteOffType]
}

type HrPersonLoanSummaryType {
  personId: String
  outstanding: Float
  activeLoans: Int
}

extend type Query {
  pagedHrLoans(
    personId: String
    loanType: String
    statuses: [String]
    pageIndex: String
    pageSize: String
  ): PagedHrLoanType
    @checkPermissions(permissions: [HR_VIEW_LOANS, HR_MANAGE_LOANS, HR_APPROVE_LOANS, HR_APPROVE_LOAN_WRITE_OFFS])
  hrLoanById(_id: String!): HrLoanType
    @checkPermissions(permissions: [HR_VIEW_LOANS, HR_MANAGE_LOANS, HR_APPROVE_LOANS, HR_APPROVE_LOAN_WRITE_OFFS])
  hrLoansByPersonId(personId: String!): [HrLoanType]
    @checkPermissions(permissions: [HR_VIEW_LOANS, HR_MANAGE_LOANS, HR_APPROVE_LOANS, HR_APPROVE_LOAN_WRITE_OFFS])

  # What an employee owes; also shown when they are exited.
  hrPersonLoanSummary(personId: String!): HrPersonLoanSummaryType
    @checkPermissions(permissions: [HR_VIEW_LOANS, HR_MANAGE_LOANS, HR_APPROVE_LOANS, HR_APPROVE_LOAN_WRITE_OFFS, HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES])

  pagedHrLoanWriteOffs(
    personId: String
    statuses: [String]
    fromDate: String
    toDate: String
    pageIndex: String
    pageSize: String
  ): PagedHrLoanWriteOffType
    @checkPermissions(permissions: [HR_VIEW_LOANS, HR_MANAGE_LOANS, HR_APPROVE_LOANS, HR_APPROVE_LOAN_WRITE_OFFS])
  hrLoanWriteOffById(_id: String!): HrLoanWriteOffType
    @checkPermissions(permissions: [HR_VIEW_LOANS, HR_MANAGE_LOANS, HR_APPROVE_LOANS, HR_APPROVE_LOAN_WRITE_OFFS])

  # Current employees, to request a loan for.
  pagedHrLoanEmployees(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
}

extend type Mutation {
  requestHrLoan(
    personId: String!
    loanType: String!
    amount: Float!
    installmentAmount: Float
    startMonth: String
    reason: String
  ): HrLoanType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  updateHrLoanRequest(
    _id: String!
    version: Int!
    loanType: String!
    amount: Float!
    installmentAmount: Float
    startMonth: String
    reason: String
  ): HrLoanType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  cancelHrLoan(_id: String!): HrLoanType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  approveHrLoan(_id: String!): HrLoanType
    @checkPermissions(permissions: [HR_APPROVE_LOANS])
  rejectHrLoan(_id: String!, rejectionReason: String): HrLoanType
    @checkPermissions(permissions: [HR_APPROVE_LOANS])
  disburseHrLoan(_id: String!, disbursedOn: String!, startMonth: String): HrLoanType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  recordHrLoanRepayment(_id: String!, amount: Float!, date: String!, remarks: String): HrLoanType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  rescheduleHrLoan(
    _id: String!
    version: Int!
    installmentAmount: Float!
    startMonth: String!
  ): HrLoanType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])

  requestHrLoanWriteOff(loanId: String!, amount: Float!, reason: String!): HrLoanWriteOffType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  updateHrLoanWriteOff(_id: String!, version: Int!, amount: Float!, reason: String!): HrLoanWriteOffType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  cancelHrLoanWriteOff(_id: String!): HrLoanWriteOffType
    @checkPermissions(permissions: [HR_MANAGE_LOANS])
  approveHrLoanWriteOff(_id: String!): HrLoanWriteOffType
    @checkPermissions(permissions: [HR_APPROVE_LOAN_WRITE_OFFS])
  rejectHrLoanWriteOff(_id: String!, rejectionReason: String): HrLoanWriteOffType
    @checkPermissions(permissions: [HR_APPROVE_LOAN_WRITE_OFFS])
}
`;
