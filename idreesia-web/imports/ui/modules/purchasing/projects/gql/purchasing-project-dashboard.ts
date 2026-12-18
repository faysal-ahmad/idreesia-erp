import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PurchasingProjectDashboardQuery,
  PurchasingProjectDashboardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PURCHASING_PROJECT_DASHBOARD: TypedDocumentNode<
  PurchasingProjectDashboardQuery,
  PurchasingProjectDashboardQueryVariables
> = gql`
  query purchasingProjectDashboard($_id: String!) {
    purchasingProjectDashboard(_id: $_id) {
      project {
        _id
        name
        description
        budget
        startDate
        endDate
        status
        version
        createdAt
        createdBy
        updatedAt
        updatedBy
      }
      summary {
        requisitionCount
        orderCount
        estimated
        ordered
        received
        invoiced
        paid
        outstanding
        budget
        budgetRemaining
      }
      vendorSpending {
        vendorId
        vendor {
          _id
          name
        }
        ordered
        invoiced
        paid
      }
      requisitions {
        _id
        number
        title
        status
        estimatedTotal
        neededBy
        requestedByPerson {
          _id
          sharedData {
            name
          }
        }
      }
      quotes {
        _id
        requisitionId
        quoteDate
        total
        status
        vendor {
          _id
          name
        }
      }
      orders {
        _id
        number
        orderDate
        total
        status
        vendor {
          _id
          name
        }
      }
      receipts {
        _id
        number
        receivedDate
        status
        order {
          _id
          number
        }
        vendor {
          _id
          name
        }
      }
      invoices {
        projectTotal
        projectPaid
        invoice {
          _id
          number
          vendorInvoiceNo
          invoiceDate
          dueDate
          total
          status
          vendor {
            _id
            name
          }
        }
      }
      payments {
        projectAmount
        payment {
          _id
          number
          paymentDate
          method
          amount
          status
          vendor {
            _id
            name
          }
        }
      }
    }
  }
`;

export default PURCHASING_PROJECT_DASHBOARD;
