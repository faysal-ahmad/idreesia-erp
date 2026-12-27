import gql from 'graphql-tag';

/*
 * Admin → Sample Data: generators for staging and development. Every field
 * is super-admin only, and the business logic refuses to run when the
 * server's ENVIRONMENT is production.
 */
export default gql`
type AdminSampleDataStatus {
  environment: String
  allowed: Boolean!
}

type AdminSampleDataCount {
  label: String!
  count: Int!
}

type AdminSampleDataResult {
  summary: [AdminSampleDataCount!]!
  messages: [String!]!
}

enum AdminHrKarkunsBaseOption {
  DUTIES
  KARKUNS
  TEAMS
  QUALITY_SETUP
  DOCUMENTS
  SOP_RULES
}

enum AdminHrKarkunsTransactionalOption {
  DUTY_ATTENDANCE
  TRAINING
  COMPETENCES
  NCRS
  AUDITS
  INDUCTIONS
  SOP_FINDINGS
}

enum AdminHrEmployeesBaseOption {
  SETUP
  EMPLOYEES
  QUALITY_SETUP
  DOCUMENTS
  SOP_RULES
}

enum AdminHrEmployeesTransactionalOption {
  ATTENDANCE
  LEAVES
  SALARIES
  LOANS
  BONUSES
  TRAINING
  APPRAISALS
  NCRS
  AUDITS
  INDUCTIONS
  SOP_FINDINGS
}

enum AdminStoresStockLevel {
  LOW
  NORMAL
  HIGH
}

enum AdminStoresTransactionalOption {
  PURCHASE_FORMS
  ISSUANCE_FORMS
  STOCK_ADJUSTMENTS
}

enum AdminPurchasingBaseOption {
  VENDORS
  CATALOG
  PETTY_CASH
}

enum AdminPurchasingTransactionalOption {
  REQUISITIONS
  STORE_REQUISITIONS
  PETTY_CASH
}

input AdminHrKarkunsBaseDataInput {
  include: [AdminHrKarkunsBaseOption!]!
  karkunCount: Int
}

input AdminHrKarkunsTransactionalDataInput {
  fromDate: String!
  toDate: String!
  include: [AdminHrKarkunsTransactionalOption!]!
}

input AdminHrEmployeesBaseDataInput {
  include: [AdminHrEmployeesBaseOption!]!
  employeeCount: Int
}

input AdminHrEmployeesTransactionalDataInput {
  fromDate: String!
  toDate: String!
  include: [AdminHrEmployeesTransactionalOption!]!
}

input AdminStoresBaseDataInput {
  name: String
  stockLevel: AdminStoresStockLevel
}

input AdminStoresTransactionalDataInput {
  physicalStoreId: String!
  fromDate: String!
  toDate: String!
  include: [AdminStoresTransactionalOption!]!
}

input AdminPurchasingBaseDataInput {
  include: [AdminPurchasingBaseOption!]!
}

input AdminPurchasingTransactionalDataInput {
  fromDate: String!
  toDate: String!
  include: [AdminPurchasingTransactionalOption!]!
}

extend type Query {
  adminSampleDataStatus: AdminSampleDataStatus @superAdminOnly
}

extend type Mutation {
  addAdminHrKarkunsBaseData(input: AdminHrKarkunsBaseDataInput!): AdminSampleDataResult @superAdminOnly
  addAdminHrKarkunsTransactionalData(input: AdminHrKarkunsTransactionalDataInput!): AdminSampleDataResult @superAdminOnly
  addAdminHrEmployeesBaseData(input: AdminHrEmployeesBaseDataInput!): AdminSampleDataResult @superAdminOnly
  addAdminHrEmployeesTransactionalData(input: AdminHrEmployeesTransactionalDataInput!): AdminSampleDataResult @superAdminOnly
  addAdminStoresBaseData(input: AdminStoresBaseDataInput!): AdminSampleDataResult @superAdminOnly
  addAdminStoresTransactionalData(input: AdminStoresTransactionalDataInput!): AdminSampleDataResult @superAdminOnly
  addAdminPurchasingBaseData(input: AdminPurchasingBaseDataInput!): AdminSampleDataResult @superAdminOnly
  addAdminPurchasingTransactionalData(input: AdminPurchasingTransactionalDataInput!): AdminSampleDataResult @superAdminOnly
}
`;
