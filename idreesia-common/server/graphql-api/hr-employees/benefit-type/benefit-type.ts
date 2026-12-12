import gql from 'graphql-tag';

export default gql`
type BenefitTypeType {
  _id: String
  name: String
  # with-salary (added to the net payment) or separate (own receipt).
  payment: String
  isActive: Boolean

  # Employees and salary rows that have it; a used type can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# A benefit and its monthly amount, on an employee's pay or a salary row.
type BenefitLineType {
  benefitTypeId: String
  amount: Float
}

input BenefitLineInput {
  benefitTypeId: String!
  amount: Float!
}

extend type Query {
  allBenefitTypes: [BenefitTypeType]
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA, HR_VIEW_PAYROLL, HR_MANAGE_PAYROLL])
}

extend type Mutation {
  createBenefitType(name: String!, payment: String!, isActive: Boolean!): BenefitTypeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateBenefitType(
    _id: String!
    name: String!
    payment: String!
    isActive: Boolean!
  ): BenefitTypeType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeBenefitType(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
}
`;
