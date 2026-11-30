import gql from 'graphql-tag';

export default gql`
type SalaryType {
  _id: String
  karkunId: String
  jobId: String
  month: String
  salary: Int
  openingLoan: Int
  loanDeduction: Int
  newLoan: Int
  closingLoan: Int
  otherDeduction: Int
  arrears: Int
  netPayment: Int
  # The employee's benefits for the month; those paid with salary are in
  # netPayment.
  benefits: [BenefitLineType]

  # What was deducted for each loan; loanDeduction is their total.
  loanDeductions: [SalaryLoanDeductionType]
  # Bonuses from with-salary bonus runs, included in netPayment.
  bonuses: [SalaryBonusType]
  # The person's loans this row can deduct for: their active loans and any
  # already deducted on it.
  deductibleLoans: [HrLoanType]

  # The employee the salary is for.
  karkun: HrEmployeeType
  job: JobType
  approver: PersonType

  approvedOn: String
  approvedBy: String
  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}
type SalaryLoanDeductionType {
  loanId: String
  amount: Float
}

type SalaryBonusType {
  bonusId: String
  runId: String
  name: String
  amount: Float
}

input SalaryLoanDeductionInput {
  loanId: String!
  amount: Float!
}

type PagedSalaryType {
  totalResults: Int
  salaries: [SalaryType]
}
extend type Query {
  pagedSalariesByKarkun(queryString: String): PagedSalaryType
    @checkPermissions(
      permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES]
      dataFieldName: "salaries"
    )
  salariesByMonth(
    month: String!
    jobId: String
  ): [SalaryType]
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES])
  salariesByIds(ids: String!): [SalaryType]
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES])
}

extend type Mutation {
  createSalaries(
    month: String!
  ): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  # Loans are deducted per loan; leaving loanDeductions out keeps them.
  # Changing salary or benefits changes the employee's pay from the row's
  # month on; leaving them out keeps them.
  updateSalary(
    _id: String!
    salary: Int
    benefits: [BenefitLineInput]
    otherDeduction: Int
    arrears: Int
    loanDeductions: [SalaryLoanDeductionInput]
  ): SalaryType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])

  deleteSalaries(month: String!, ids: [String]!): Int
    @superAdminOnly
  deleteAllSalaries(month: String!): Int
    @superAdminOnly
}
`;
