import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MobileHrApproveBonusRunMutation,
  MobileHrApproveBonusRunMutationVariables,
  MobileHrApproveDocumentRevisionMutation,
  MobileHrApproveDocumentRevisionMutationVariables,
  MobileHrApproveLeaveRequestMutation,
  MobileHrApproveLeaveRequestMutationVariables,
  MobileHrApproveLoanMutation,
  MobileHrApproveLoanMutationVariables,
  MobileHrApproveWriteOffMutation,
  MobileHrApproveWriteOffMutationVariables,
  MobileHrBonusRunQuery,
  MobileHrBonusRunQueryVariables,
  MobileHrDocumentRevisionQuery,
  MobileHrDocumentRevisionQueryVariables,
  MobileHrEmployeeQuery,
  MobileHrEmployeeQueryVariables,
  MobileHrFileDownloadQuery,
  MobileHrFileDownloadQueryVariables,
  MobileHrLeaveRequestQuery,
  MobileHrLeaveRequestQueryVariables,
  MobileHrLoanQuery,
  MobileHrLoanQueryVariables,
  MobileHrPagedBonusRunsQuery,
  MobileHrPagedBonusRunsQueryVariables,
  MobileHrPagedEmployeesQuery,
  MobileHrPagedEmployeesQueryVariables,
  MobileHrPagedLeaveRequestsQuery,
  MobileHrPagedLeaveRequestsQueryVariables,
  MobileHrPagedLoansQuery,
  MobileHrPagedLoansQueryVariables,
  MobileHrPagedPendingDocumentRevisionsQuery,
  MobileHrPagedPendingDocumentRevisionsQueryVariables,
  MobileHrPagedWriteOffsQuery,
  MobileHrPagedWriteOffsQueryVariables,
  MobileHrPendingDocumentCountsQuery,
  MobileHrPendingDocumentCountsQueryVariables,
  MobileHrRejectLeaveRequestMutation,
  MobileHrRejectLeaveRequestMutationVariables,
  MobileHrRejectLoanMutation,
  MobileHrRejectLoanMutationVariables,
  MobileHrRejectWriteOffMutation,
  MobileHrRejectWriteOffMutationVariables,
  MobileHrReturnBonusRunMutation,
  MobileHrReturnBonusRunMutationVariables,
  MobileHrReturnDocumentRevisionMutation,
  MobileHrReturnDocumentRevisionMutationVariables,
  MobileHrRevisionFilesQuery,
  MobileHrRevisionFilesQueryVariables,
  MobileHrWriteOffQuery,
  MobileHrWriteOffQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// HR - Employees for approvers and HR staff: the same server operations as
// the web's HR - Employees module, each gated by its own permission.

const PERSON_SUMMARY = gql`
  fragment MobileHrPersonSummary on HrEmployeeType {
    _id
    sharedData {
      name
      imageThumbnailUrl
    }
    employeeData {
      job {
        _id
        name
      }
    }
  }
`;

// ---------------------------------------------------------------------------
// Leave
// ---------------------------------------------------------------------------

export const MOBILE_HR_PAGED_LEAVE_REQUESTS: TypedDocumentNode<
  MobileHrPagedLeaveRequestsQuery,
  MobileHrPagedLeaveRequestsQueryVariables
> = gql`
  query mobileHrPagedLeaveRequests($statuses: [String], $pageIndex: String, $pageSize: String) {
    pagedLeaveRequests(statuses: $statuses, pageIndex: $pageIndex, pageSize: $pageSize) {
      totalResults
      data {
        _id
        fromDate
        toDate
        days
        halfDay
        status
        leaveType {
          _id
          name
        }
        person {
          ...MobileHrPersonSummary
        }
      }
    }
  }
  ${PERSON_SUMMARY}
`;

export const MOBILE_HR_LEAVE_REQUEST: TypedDocumentNode<
  MobileHrLeaveRequestQuery,
  MobileHrLeaveRequestQueryVariables
> = gql`
  query mobileHrLeaveRequest($_id: String!) {
    leaveRequestById(_id: $_id) {
      _id
      fromDate
      toDate
      days
      halfDay
      reason
      status
      confirmedOn
      confirmationRemarks
      rejectionReason
      balanceWarning
      createdAt
      leaveType {
        _id
        name
      }
      confirmedWith {
        _id
        sharedData {
          name
        }
      }
      person {
        ...MobileHrPersonSummary
      }
    }
  }
  ${PERSON_SUMMARY}
`;

export const MOBILE_HR_APPROVE_LEAVE_REQUEST: TypedDocumentNode<
  MobileHrApproveLeaveRequestMutation,
  MobileHrApproveLeaveRequestMutationVariables
> = gql`
  mutation mobileHrApproveLeaveRequest($_id: String!) {
    approveLeaveRequest(_id: $_id) {
      _id
      status
    }
  }
`;

export const MOBILE_HR_REJECT_LEAVE_REQUEST: TypedDocumentNode<
  MobileHrRejectLeaveRequestMutation,
  MobileHrRejectLeaveRequestMutationVariables
> = gql`
  mutation mobileHrRejectLeaveRequest($_id: String!, $rejectionReason: String) {
    rejectLeaveRequest(_id: $_id, rejectionReason: $rejectionReason) {
      _id
      status
    }
  }
`;

// ---------------------------------------------------------------------------
// Loans and write-offs
// ---------------------------------------------------------------------------

export const MOBILE_HR_PAGED_LOANS: TypedDocumentNode<
  MobileHrPagedLoansQuery,
  MobileHrPagedLoansQueryVariables
> = gql`
  query mobileHrPagedLoans($statuses: [String], $pageIndex: String, $pageSize: String) {
    pagedHrLoans(statuses: $statuses, pageIndex: $pageIndex, pageSize: $pageSize) {
      totalResults
      data {
        _id
        loanType
        amount
        installmentAmount
        status
        createdAt
        person {
          ...MobileHrPersonSummary
        }
      }
    }
  }
  ${PERSON_SUMMARY}
`;

export const MOBILE_HR_LOAN: TypedDocumentNode<MobileHrLoanQuery, MobileHrLoanQueryVariables> = gql`
  query mobileHrLoan($_id: String!) {
    hrLoanById(_id: $_id) {
      _id
      personId
      loanType
      amount
      installmentAmount
      startMonth
      reason
      status
      rejectionReason
      createdAt
      person {
        ...MobileHrPersonSummary
      }
    }
  }
  ${PERSON_SUMMARY}
`;

export const MOBILE_HR_APPROVE_LOAN: TypedDocumentNode<
  MobileHrApproveLoanMutation,
  MobileHrApproveLoanMutationVariables
> = gql`
  mutation mobileHrApproveLoan($_id: String!) {
    approveHrLoan(_id: $_id) {
      _id
      status
    }
  }
`;

export const MOBILE_HR_REJECT_LOAN: TypedDocumentNode<
  MobileHrRejectLoanMutation,
  MobileHrRejectLoanMutationVariables
> = gql`
  mutation mobileHrRejectLoan($_id: String!, $rejectionReason: String) {
    rejectHrLoan(_id: $_id, rejectionReason: $rejectionReason) {
      _id
      status
    }
  }
`;

export const MOBILE_HR_PAGED_WRITE_OFFS: TypedDocumentNode<
  MobileHrPagedWriteOffsQuery,
  MobileHrPagedWriteOffsQueryVariables
> = gql`
  query mobileHrPagedWriteOffs($statuses: [String], $pageIndex: String, $pageSize: String) {
    pagedHrLoanWriteOffs(statuses: $statuses, pageIndex: $pageIndex, pageSize: $pageSize) {
      totalResults
      data {
        _id
        amount
        status
        createdAt
        loan {
          _id
          loanType
        }
        person {
          ...MobileHrPersonSummary
        }
      }
    }
  }
  ${PERSON_SUMMARY}
`;

export const MOBILE_HR_WRITE_OFF: TypedDocumentNode<
  MobileHrWriteOffQuery,
  MobileHrWriteOffQueryVariables
> = gql`
  query mobileHrWriteOff($_id: String!) {
    hrLoanWriteOffById(_id: $_id) {
      _id
      amount
      reason
      status
      rejectionReason
      createdAt
      loan {
        _id
        loanType
        amount
        installmentAmount
        outstanding
      }
      person {
        ...MobileHrPersonSummary
      }
    }
  }
  ${PERSON_SUMMARY}
`;

export const MOBILE_HR_APPROVE_WRITE_OFF: TypedDocumentNode<
  MobileHrApproveWriteOffMutation,
  MobileHrApproveWriteOffMutationVariables
> = gql`
  mutation mobileHrApproveWriteOff($_id: String!) {
    approveHrLoanWriteOff(_id: $_id) {
      _id
      status
    }
  }
`;

export const MOBILE_HR_REJECT_WRITE_OFF: TypedDocumentNode<
  MobileHrRejectWriteOffMutation,
  MobileHrRejectWriteOffMutationVariables
> = gql`
  mutation mobileHrRejectWriteOff($_id: String!, $rejectionReason: String) {
    rejectHrLoanWriteOff(_id: $_id, rejectionReason: $rejectionReason) {
      _id
      status
    }
  }
`;

// ---------------------------------------------------------------------------
// Bonus runs
// ---------------------------------------------------------------------------

export const MOBILE_HR_PAGED_BONUS_RUNS: TypedDocumentNode<
  MobileHrPagedBonusRunsQuery,
  MobileHrPagedBonusRunsQueryVariables
> = gql`
  query mobileHrPagedBonusRuns($statuses: [String], $pageIndex: String, $pageSize: String) {
    pagedBonusRuns(statuses: $statuses, pageIndex: $pageIndex, pageSize: $pageSize) {
      totalResults
      data {
        _id
        name
        month
        status
        employees
        total
      }
    }
  }
`;

export const MOBILE_HR_BONUS_RUN: TypedDocumentNode<
  MobileHrBonusRunQuery,
  MobileHrBonusRunQueryVariables
> = gql`
  query mobileHrBonusRun($_id: String!) {
    bonusRunById(_id: $_id) {
      _id
      name
      month
      paymentMode
      salaryMonth
      remarks
      status
      submittedAt
      employees
      total
      bonusType {
        _id
        name
      }
      lines {
        _id
        amount
        remarks
        person {
          _id
          sharedData {
            name
          }
        }
        job {
          _id
          name
        }
      }
    }
  }
`;

export const MOBILE_HR_APPROVE_BONUS_RUN: TypedDocumentNode<
  MobileHrApproveBonusRunMutation,
  MobileHrApproveBonusRunMutationVariables
> = gql`
  mutation mobileHrApproveBonusRun($_id: String!) {
    approveBonusRun(_id: $_id) {
      _id
      status
    }
  }
`;

export const MOBILE_HR_RETURN_BONUS_RUN: TypedDocumentNode<
  MobileHrReturnBonusRunMutation,
  MobileHrReturnBonusRunMutationVariables
> = gql`
  mutation mobileHrReturnBonusRun($_id: String!, $returnReason: String!) {
    returnBonusRun(_id: $_id, returnReason: $returnReason) {
      _id
      status
    }
  }
`;

// ---------------------------------------------------------------------------
// Document revisions
// ---------------------------------------------------------------------------

export const MOBILE_HR_PENDING_DOCUMENT_COUNTS: TypedDocumentNode<
  MobileHrPendingDocumentCountsQuery,
  MobileHrPendingDocumentCountsQueryVariables
> = gql`
  query mobileHrPendingDocumentCounts {
    hrDocumentRevisionsPendingCounts {
      category
      count
    }
  }
`;

export const MOBILE_HR_PAGED_PENDING_DOCUMENT_REVISIONS: TypedDocumentNode<
  MobileHrPagedPendingDocumentRevisionsQuery,
  MobileHrPagedPendingDocumentRevisionsQueryVariables
> = gql`
  query mobileHrPagedPendingDocumentRevisions($category: String, $pageIndex: String, $pageSize: String) {
    pagedPendingHrDocumentRevisions(category: $category, pageIndex: $pageIndex, pageSize: $pageSize) {
      totalResults
      data {
        _id
        revisionNo
        submittedAt
        document {
          _id
          documentNo
          title
          category
        }
      }
    }
  }
`;

export const MOBILE_HR_DOCUMENT_REVISION: TypedDocumentNode<
  MobileHrDocumentRevisionQuery,
  MobileHrDocumentRevisionQueryVariables
> = gql`
  query mobileHrDocumentRevision($_id: String!) {
    hrDocumentRevisionById(_id: $_id) {
      _id
      revisionNo
      changeSummary
      status
      submittedAt
      document {
        _id
        documentNo
        title
        category
        description
        status
      }
    }
  }
`;

export const MOBILE_HR_REVISION_FILES: TypedDocumentNode<
  MobileHrRevisionFilesQuery,
  MobileHrRevisionFilesQueryVariables
> = gql`
  query mobileHrRevisionFiles($ownerId: String!) {
    hrFiles(ownerType: "document-revision", ownerId: $ownerId) {
      _id
      name
      fileName
      mimeType
      size
      createdAt
    }
  }
`;

export const MOBILE_HR_FILE_DOWNLOAD: TypedDocumentNode<
  MobileHrFileDownloadQuery,
  MobileHrFileDownloadQueryVariables
> = gql`
  query mobileHrFileDownload($_id: String!) {
    hrFileDownload(_id: $_id, inline: true) {
      url
      fileName
      mimeType
    }
  }
`;

export const MOBILE_HR_APPROVE_DOCUMENT_REVISION: TypedDocumentNode<
  MobileHrApproveDocumentRevisionMutation,
  MobileHrApproveDocumentRevisionMutationVariables
> = gql`
  mutation mobileHrApproveDocumentRevision($_id: String!) {
    approveHrDocumentRevision(_id: $_id) {
      _id
      status
    }
  }
`;

export const MOBILE_HR_RETURN_DOCUMENT_REVISION: TypedDocumentNode<
  MobileHrReturnDocumentRevisionMutation,
  MobileHrReturnDocumentRevisionMutationVariables
> = gql`
  mutation mobileHrReturnDocumentRevision($_id: String!, $returnReason: String!) {
    returnHrDocumentRevision(_id: $_id, returnReason: $returnReason) {
      _id
      status
    }
  }
`;

// ---------------------------------------------------------------------------
// Employees
// ---------------------------------------------------------------------------

export const MOBILE_HR_PAGED_EMPLOYEES: TypedDocumentNode<
  MobileHrPagedEmployeesQuery,
  MobileHrPagedEmployeesQueryVariables
> = gql`
  query mobileHrPagedEmployees($filter: HrEmployeeFilter) {
    pagedHrEmployees(filter: $filter) {
      totalResults
      data {
        ...MobileHrPersonSummary
        employeeData {
          employmentStatus
        }
      }
    }
  }
  ${PERSON_SUMMARY}
`;

export const MOBILE_HR_EMPLOYEE: TypedDocumentNode<
  MobileHrEmployeeQuery,
  MobileHrEmployeeQueryVariables
> = gql`
  query mobileHrEmployee($_id: String!) {
    hrEmployeeById(_id: $_id) {
      _id
      isEmployee
      sharedData {
        name
        parentName
        cnicNumber
        contactNumber1
        contactNumber2
        bloodGroup
        imageUrl
        imageThumbnailUrl
      }
      employeeData {
        workingDays
        employmentStatus
        employmentStartDate
        employmentEndDate
        probationEndDate
        confirmationDate
        job {
          _id
          name
        }
        reportsTo {
          _id
          sharedData {
            name
          }
        }
      }
    }
  }
`;
