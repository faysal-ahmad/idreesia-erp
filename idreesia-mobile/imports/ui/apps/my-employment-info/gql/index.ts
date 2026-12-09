import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MobileMyApplyForLeaveMutation,
  MobileMyApplyForLeaveMutationVariables,
  MobileMyWithdrawLeaveRequestMutation,
  MobileMyWithdrawLeaveRequestMutationVariables,
  MobileMyPayQuery,
  MobileMyPayQueryVariables,
  MobileMySalaryQuery,
  MobileMySalaryQueryVariables,
  MobileMyHrDocumentsQuery,
  MobileMyHrDocumentsQueryVariables,
  MobileMyHrDocumentQuery,
  MobileMyHrDocumentQueryVariables,
  MobileMyHrDocumentFileDownloadQuery,
  MobileMyHrDocumentFileDownloadQueryVariables,
  MobileMyAcknowledgeHrDocumentMutation,
  MobileMyAcknowledgeHrDocumentMutationVariables,
  MobileMyCompetencesQuery,
  MobileMyCompetencesQueryVariables,
  MobileMyTrainingSessionsQuery,
  MobileMyTrainingSessionsQueryVariables,
  MobileMyAppraisalsQuery,
  MobileMyAppraisalsQueryVariables,
  MobileMyAppraisalQuery,
  MobileMyAppraisalQueryVariables,
  MobileMyAcknowledgeAppraisalMutation,
  MobileMyAcknowledgeAppraisalMutationVariables,
  MobileMyAttendanceDayQuery,
  MobileMyAttendanceDayQueryVariables,
  MobileMyEmploymentDetailsQuery,
  MobileMyEmploymentDetailsQueryVariables,
  MobileMyLeaveQuery,
  MobileMyLeaveQueryVariables,
  MobileMyLeaveRequestQuery,
  MobileMyLeaveRequestQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The signed-in employee's own records (HR - Employees self-service). None
// takes a person id: the server works on the caller's own person.

export const MOBILE_MY_EMPLOYMENT_DETAILS: TypedDocumentNode<
  MobileMyEmploymentDetailsQuery,
  MobileMyEmploymentDetailsQueryVariables
> = gql`
  query mobileMyEmploymentDetails {
    myEmploymentDetails {
      personId
      name
      imageUrl
      imageThumbnailUrl
      employmentStatus
      jobName
      jobStartTime
      jobEndTime
      employmentStartDate
      probationEndDate
      confirmationDate
      reportsToName
      workingDays
    }
    myEmploymentEvents {
      _id
      eventType
      effectiveDate
      jobName
      fromJobName
      exitReason
    }
  }
`;

export const MOBILE_MY_ATTENDANCE_DAY: TypedDocumentNode<
  MobileMyAttendanceDayQuery,
  MobileMyAttendanceDayQueryVariables
> = gql`
  query mobileMyAttendanceDay($date: String!) {
    myAttendanceDay(date: $date) {
      date
      dayOfWeek
      locked
      onRoster
      jobName
      jobStartTime
      jobEndTime
      leave
      attendance
      checkInAt
    }
  }
`;

const MOBILE_MY_LEAVE_REQUEST_FIELDS = gql`
  fragment MobileMyLeaveRequestFields on MyLeaveRequestType {
    _id
    leaveTypeName
    fromDate
    toDate
    halfDay
    days
    reason
    status
    createdAt
    approvedAt
    approvedByName
    rejectedAt
    rejectedByName
    rejectionReason
    cancelledAt
    cancelledByName
  }
`;

export const MOBILE_MY_LEAVE: TypedDocumentNode<MobileMyLeaveQuery, MobileMyLeaveQueryVariables> = gql`
  query mobileMyLeave($year: Int!) {
    myLeave(year: $year) {
      year
      balances {
        leaveTypeId
        leaveTypeName
        isPaid
        isActive
        entitlement
        carriedForward
        adjustments
        used
        pending
        remaining
      }
      requests {
        ...MobileMyLeaveRequestFields
      }
      adjustments {
        _id
        leaveTypeName
        year
        days
        reason
        createdAt
      }
    }
  }
  ${MOBILE_MY_LEAVE_REQUEST_FIELDS}
`;

export const MOBILE_MY_LEAVE_REQUEST: TypedDocumentNode<
  MobileMyLeaveRequestQuery,
  MobileMyLeaveRequestQueryVariables
> = gql`
  query mobileMyLeaveRequest($_id: String!) {
    myLeaveRequest(_id: $_id) {
      ...MobileMyLeaveRequestFields
    }
  }
  ${MOBILE_MY_LEAVE_REQUEST_FIELDS}
`;

export const MOBILE_MY_APPLY_FOR_LEAVE: TypedDocumentNode<
  MobileMyApplyForLeaveMutation,
  MobileMyApplyForLeaveMutationVariables
> = gql`
  mutation mobileMyApplyForLeave(
    $leaveTypeId: String!
    $fromDate: String!
    $toDate: String!
    $halfDay: Boolean
    $reason: String!
  ) {
    applyForMyLeave(
      leaveTypeId: $leaveTypeId
      fromDate: $fromDate
      toDate: $toDate
      halfDay: $halfDay
      reason: $reason
    ) {
      ...MobileMyLeaveRequestFields
    }
  }
  ${MOBILE_MY_LEAVE_REQUEST_FIELDS}
`;

export const MOBILE_MY_WITHDRAW_LEAVE_REQUEST: TypedDocumentNode<
  MobileMyWithdrawLeaveRequestMutation,
  MobileMyWithdrawLeaveRequestMutationVariables
> = gql`
  mutation mobileMyWithdrawLeaveRequest($_id: String!) {
    withdrawMyLeaveRequest(_id: $_id) {
      ...MobileMyLeaveRequestFields
    }
  }
  ${MOBILE_MY_LEAVE_REQUEST_FIELDS}
`;

// My pay

const MOBILE_MY_SALARY_FIELDS = gql`
  fragment MobileMySalaryFields on MySalaryType {
    _id
    month
    isCurrentMonth
    jobName
    salary
    benefits {
      name
      amount
      paidSeparately
    }
    bonuses {
      name
      amount
    }
    arrears
    otherDeduction
    loanDeduction
    netPayment
    openingLoan
    newLoan
    closingLoan
  }
`;

export const MOBILE_MY_PAY: TypedDocumentNode<MobileMyPayQuery, MobileMyPayQueryVariables> = gql`
  query mobileMyPay($year: Int!) {
    myPay(year: $year) {
      year
      currentSalary
      currentBenefits {
        name
        amount
        paidSeparately
      }
      loanOutstanding
      salaries {
        ...MobileMySalaryFields
      }
      loans {
        _id
        loanType
        amount
        installmentAmount
        startMonth
        status
        reason
        rejectionReason
        disbursedOn
        settledOn
        outstanding
        createdAt
      }
    }
  }
  ${MOBILE_MY_SALARY_FIELDS}
`;

export const MOBILE_MY_SALARY: TypedDocumentNode<MobileMySalaryQuery, MobileMySalaryQueryVariables> = gql`
  query mobileMySalary($_id: String!) {
    mySalary(_id: $_id) {
      ...MobileMySalaryFields
    }
  }
  ${MOBILE_MY_SALARY_FIELDS}
`;

// My documents

const MOBILE_MY_HR_DOCUMENT_FIELDS = gql`
  fragment MobileMyHrDocumentFields on MyHrDocumentType {
    documentId
    documentNo
    title
    category
    description
    revisionNo
    changeSummary
    effectiveDate
    acknowledgedAt
    acknowledgedMethod
  }
`;

export const MOBILE_MY_HR_DOCUMENTS: TypedDocumentNode<
  MobileMyHrDocumentsQuery,
  MobileMyHrDocumentsQueryVariables
> = gql`
  query mobileMyHrDocuments {
    myHrDocuments {
      ...MobileMyHrDocumentFields
    }
  }
  ${MOBILE_MY_HR_DOCUMENT_FIELDS}
`;

export const MOBILE_MY_HR_DOCUMENT: TypedDocumentNode<
  MobileMyHrDocumentQuery,
  MobileMyHrDocumentQueryVariables
> = gql`
  query mobileMyHrDocument($documentId: String!) {
    myHrDocument(documentId: $documentId) {
      ...MobileMyHrDocumentFields
      files {
        _id
        name
        fileName
        mimeType
        size
      }
    }
  }
  ${MOBILE_MY_HR_DOCUMENT_FIELDS}
`;

export const MOBILE_MY_HR_DOCUMENT_FILE_DOWNLOAD: TypedDocumentNode<
  MobileMyHrDocumentFileDownloadQuery,
  MobileMyHrDocumentFileDownloadQueryVariables
> = gql`
  query mobileMyHrDocumentFileDownload($documentId: String!, $fileId: String!) {
    myHrDocumentFileDownload(documentId: $documentId, fileId: $fileId) {
      url
      fileName
      mimeType
    }
  }
`;

export const MOBILE_MY_ACKNOWLEDGE_HR_DOCUMENT: TypedDocumentNode<
  MobileMyAcknowledgeHrDocumentMutation,
  MobileMyAcknowledgeHrDocumentMutationVariables
> = gql`
  mutation mobileMyAcknowledgeHrDocument($documentId: String!) {
    acknowledgeMyHrDocument(documentId: $documentId) {
      ...MobileMyHrDocumentFields
    }
  }
  ${MOBILE_MY_HR_DOCUMENT_FIELDS}
`;

// My development

export const MOBILE_MY_COMPETENCES: TypedDocumentNode<
  MobileMyCompetencesQuery,
  MobileMyCompetencesQueryVariables
> = gql`
  query mobileMyCompetences {
    myCompetences {
      competencyId
      competencyName
      category
      isRequired
      requiredLevel
      isMandatory
      level
      achievedOn
      expiresOn
      status
    }
  }
`;

export const MOBILE_MY_TRAINING_SESSIONS: TypedDocumentNode<
  MobileMyTrainingSessionsQuery,
  MobileMyTrainingSessionsQueryVariables
> = gql`
  query mobileMyTrainingSessions {
    myTrainingSessions {
      _id
      title
      courseTitle
      scheduledOn
      endsOn
      venue
      trainerName
      status
      attendance
      result
      score
      remarks
    }
  }
`;

const MOBILE_MY_APPRAISAL_SUMMARY_FIELDS = gql`
  fragment MobileMyAppraisalSummaryFields on MyAppraisalType {
    _id
    templateName
    type
    periodFrom
    periodTo
    status
    overallRating
    acknowledgedAt
  }
`;

export const MOBILE_MY_APPRAISALS: TypedDocumentNode<
  MobileMyAppraisalsQuery,
  MobileMyAppraisalsQueryVariables
> = gql`
  query mobileMyAppraisals {
    myAppraisals {
      ...MobileMyAppraisalSummaryFields
    }
  }
  ${MOBILE_MY_APPRAISAL_SUMMARY_FIELDS}
`;

const MOBILE_MY_APPRAISAL_FIELDS = gql`
  fragment MobileMyAppraisalFields on MyAppraisalType {
    ...MobileMyAppraisalSummaryFields
    reviewerName
    ratings {
      title
      description
      weight
      rating
      ratingLabel
      comments
    }
    strengths
    improvements
    reviewerComments
    reviewedAt
    ackMethod
    employeeComments
  }
  ${MOBILE_MY_APPRAISAL_SUMMARY_FIELDS}
`;

export const MOBILE_MY_APPRAISAL: TypedDocumentNode<
  MobileMyAppraisalQuery,
  MobileMyAppraisalQueryVariables
> = gql`
  query mobileMyAppraisal($_id: String!) {
    myAppraisal(_id: $_id) {
      ...MobileMyAppraisalFields
    }
  }
  ${MOBILE_MY_APPRAISAL_FIELDS}
`;

export const MOBILE_MY_ACKNOWLEDGE_APPRAISAL: TypedDocumentNode<
  MobileMyAcknowledgeAppraisalMutation,
  MobileMyAcknowledgeAppraisalMutationVariables
> = gql`
  mutation mobileMyAcknowledgeAppraisal($_id: String!, $employeeComments: String) {
    acknowledgeMyAppraisal(_id: $_id, employeeComments: $employeeComments) {
      ...MobileMyAppraisalFields
    }
  }
  ${MOBILE_MY_APPRAISAL_FIELDS}
`;
