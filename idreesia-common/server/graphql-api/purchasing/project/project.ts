import gql from 'graphql-tag';

export default gql`
type PurchasingProjectSummary {
  requisitionCount: Int
  # Orders that are not drafts and not cancelled.
  orderCount: Int
  # Estimated totals of the requisitions that are not cancelled or rejected.
  estimated: Float
  # Totals of the orders that are not drafts and not cancelled.
  ordered: Float
  # Value of what was received on those orders.
  received: Float
  # The project's share of invoices that are not voided.
  invoiced: Float
  # The same share of what was paid on them.
  paid: Float
  outstanding: Float
  budget: Float
  # budget - ordered, when the project has a budget.
  budgetRemaining: Float
}

type PurchasingProject {
  _id: String
  name: String
  description: String
  budget: Float
  startDate: String
  endDate: String
  # 'active' or 'closed'. A closed project takes no new requisitions.
  status: String
  version: Int
  summary: PurchasingProjectSummary

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedPurchasingProjects {
  totalResults: Int
  data: [PurchasingProject]
}

type PurchasingProjectVendorSpending {
  vendorId: String
  vendor: PurchasingVendor
  ordered: Float
  invoiced: Float
  paid: Float
}

type PurchasingProjectInvoice {
  invoice: PurchasingInvoice
  # The part of the invoice billed for the project's orders.
  projectTotal: Float
  # The same part of what was paid on the invoice.
  projectPaid: Float
}

type PurchasingProjectPayment {
  payment: PurchasingPayment
  # The part of the payment that went to the project (0 when voided).
  projectAmount: Float
}

type PurchasingProjectDashboard {
  project: PurchasingProject
  summary: PurchasingProjectSummary
  vendorSpending: [PurchasingProjectVendorSpending]
  requisitions: [PurchasingRequisition]
  quotes: [PurchasingQuote]
  orders: [PurchasingOrder]
  receipts: [PurchasingReceipt]
  invoices: [PurchasingProjectInvoice]
  payments: [PurchasingProjectPayment]
}

extend type Query {
  purchasingProjectById(_id: String!): PurchasingProject
    @checkPermissions(permissions: [PURCHASING_VIEW_PROJECTS, PURCHASING_MANAGE_PROJECTS])

  pagedPurchasingProjects(
    search: String
    status: String
    pageIndex: Int
    pageSize: Int
  ): PagedPurchasingProjects
    @checkPermissions(permissions: [PURCHASING_VIEW_PROJECTS, PURCHASING_MANAGE_PROJECTS])

  # Projects by name for pickers: the active ones (what a requisition can be
  # put in), or with includeClosed every project (for filters).
  purchasingProjectOptions(includeClosed: Boolean): [PurchasingProject]
    @checkPermissions(permissions: [PURCHASING_VIEW_PROJECTS, PURCHASING_MANAGE_PROJECTS, PURCHASING_VIEW_REQUISITIONS, PURCHASING_MANAGE_REQUISITIONS, PURCHASING_APPROVE_REQUISITIONS])

  purchasingProjectDashboard(_id: String!): PurchasingProjectDashboard
    @checkPermissions(permissions: [PURCHASING_VIEW_PROJECTS, PURCHASING_MANAGE_PROJECTS])
}

extend type Mutation {
  createPurchasingProject(
    name: String!
    description: String
    budget: Float
    startDate: String
    endDate: String
  ): PurchasingProject
    @checkPermissions(permissions: [PURCHASING_MANAGE_PROJECTS])

  # Optional fields left out are cleared. version is the version that was loaded.
  updatePurchasingProject(
    _id: String!
    version: Int!
    name: String!
    description: String
    budget: Float
    startDate: String
    endDate: String
  ): PurchasingProject
    @checkPermissions(permissions: [PURCHASING_MANAGE_PROJECTS])

  # 'active' or 'closed'.
  setPurchasingProjectStatus(_id: String!, status: String!): PurchasingProject
    @checkPermissions(permissions: [PURCHASING_MANAGE_PROJECTS])

  # Only a project with no requisitions can be deleted.
  deletePurchasingProject(_id: String!): Boolean
    @checkPermissions(permissions: [PURCHASING_MANAGE_PROJECTS])

  # Puts a requisition in a project (any status), or takes it out when projectId is null.
  setPurchasingRequisitionProject(_id: String!, projectId: String): PurchasingRequisition
    @checkPermissions(permissions: [PURCHASING_MANAGE_REQUISITIONS, PURCHASING_MANAGE_PROJECTS])
}
`;
