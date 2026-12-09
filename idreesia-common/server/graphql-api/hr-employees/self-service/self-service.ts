import gql from 'graphql-tag';

// Employee self-service (the mobile app's My Employment Info). Every query
// and mutation works on the signed-in user's own person, so none takes a
// person id or needs a permission; a user who isn't a current employee gets
// nothing. The types never carry bank details or the card.
export default gql`
type MyEmploymentDetailsType {
  personId: String
  name: String
  imageUrl: String
  imageThumbnailUrl: String
  # probation or confirmed
  employmentStatus: String
  jobName: String
  # e.g. "09:00 am", Karachi time
  jobStartTime: String
  jobEndTime: String
  # Calendar dates, YYYY-MM-DD
  employmentStartDate: String
  probationEndDate: String
  confirmationDate: String
  reportsToName: String
  # Empty means every day.
  workingDays: [String]
}

type MyEmploymentEventType {
  _id: String
  eventType: String
  effectiveDate: String
  jobName: String
  fromJobName: String
  exitReason: String
}

type MyAttendanceDayType {
  date: String
  dayOfWeek: String
  # Today and earlier: the roster is fixed.
  locked: Boolean
  # On a job's roster that day (false on an off day).
  onRoster: Boolean
  jobName: String
  jobStartTime: String
  jobEndTime: String
  # "full" or "half" when on approved leave.
  leave: String
  # Recorded by the attendance kiosk: present, late or absent.
  attendance: String
  checkInAt: String
}

type MyLeaveRequestType {
  _id: String
  leaveTypeName: String
  fromDate: String
  toDate: String
  halfDay: Boolean
  days: Float
  reason: String
  status: String
  createdAt: String
  approvedAt: String
  approvedByName: String
  rejectedAt: String
  rejectedByName: String
  rejectionReason: String
  cancelledAt: String
  cancelledByName: String
}

type MyLeaveAdjustmentType {
  _id: String
  leaveTypeName: String
  year: Int
  days: Float
  reason: String
  createdAt: String
}

type MyLeaveType {
  year: Int
  balances: [LeaveBalanceType]
  requests: [MyLeaveRequestType]
  adjustments: [MyLeaveAdjustmentType]
}

type MyPayLineType {
  name: String
  amount: Float
}

type MyBenefitLineType {
  name: String
  amount: Float
  # Paid on its own receipt, not added to the net payment.
  paidSeparately: Boolean
}

type MySalaryType {
  _id: String
  # MM-YYYY
  month: String
  # The month hasn't ended, so the row may still change.
  isCurrentMonth: Boolean
  jobName: String
  salary: Float
  benefits: [MyBenefitLineType]
  bonuses: [MyPayLineType]
  arrears: Float
  otherDeduction: Float
  loanDeduction: Float
  netPayment: Float
  openingLoan: Float
  newLoan: Float
  closingLoan: Float
}

type MyLoanType {
  _id: String
  loanType: String
  amount: Float
  installmentAmount: Float
  # MM-YYYY
  startMonth: String
  status: String
  reason: String
  rejectionReason: String
  # YYYY-MM-DD
  disbursedOn: String
  settledOn: String
  outstanding: Float
  createdAt: String
}

type MyPayType {
  year: Int
  currentSalary: Float
  currentBenefits: [MyBenefitLineType]
  loanOutstanding: Float
  salaries: [MySalaryType]
  loans: [MyLoanType]
}

type MyHrDocumentFileType {
  _id: String
  name: String
  fileName: String
  mimeType: String
  size: Int
}

type MyHrDocumentType {
  documentId: String
  documentNo: String
  title: String
  category: String
  description: String
  revisionNo: Int
  changeSummary: String
  # YYYY-MM-DD
  effectiveDate: String
  acknowledgedAt: String
  # self or hr-recorded
  acknowledgedMethod: String
  # The current revision's files; only on myHrDocument.
  files: [MyHrDocumentFileType]
}

type MyCompetenceType {
  competencyId: String
  competencyName: String
  category: String
  isRequired: Boolean
  requiredLevel: Int
  isMandatory: Boolean
  level: Int
  # YYYY-MM-DD
  achievedOn: String
  expiresOn: String
  status: String
}

type MyTrainingSessionType {
  _id: String
  title: String
  courseTitle: String
  # YYYY-MM-DD
  scheduledOn: String
  endsOn: String
  venue: String
  trainerName: String
  status: String
  attendance: String
  result: String
  score: Float
  remarks: String
}

type MyAppraisalRatingType {
  title: String
  description: String
  weight: Float
  rating: Int
  ratingLabel: String
  comments: String
}

type MyAppraisalType {
  _id: String
  templateName: String
  type: String
  # YYYY-MM-DD
  periodFrom: String
  periodTo: String
  reviewerName: String
  status: String
  overallRating: Float
  ratings: [MyAppraisalRatingType]
  strengths: String
  improvements: String
  reviewerComments: String
  reviewedAt: String
  acknowledgedAt: String
  # self or hr-recorded
  ackMethod: String
  employeeComments: String
}

extend type Query {
  myEmploymentDetails: MyEmploymentDetailsType
  myEmploymentEvents: [MyEmploymentEventType]
  # date is YYYY-MM-DD.
  myAttendanceDay(date: String!): MyAttendanceDayType
  myLeave(year: Int!): MyLeaveType
  myLeaveRequest(_id: String!): MyLeaveRequestType
  myPay(year: Int!): MyPayType
  mySalary(_id: String!): MySalaryType
  myHrDocuments: [MyHrDocumentType]
  myHrDocument(documentId: String!): MyHrDocumentType
  # A file of the current revision of one of the caller's documents.
  myHrDocumentFileDownload(documentId: String!, fileId: String!): HrFileDownloadType
  myCompetences: [MyCompetenceType]
  myTrainingSessions: [MyTrainingSessionType]
  # Reviewed appraisals only.
  myAppraisals: [MyAppraisalType]
  myAppraisal(_id: String!): MyAppraisalType
}

extend type Mutation {
  # A submitted request, the same as HR enters; dates are YYYY-MM-DD.
  applyForMyLeave(
    leaveTypeId: String!
    fromDate: String!
    toDate: String!
    halfDay: Boolean
    reason: String!
  ): MyLeaveRequestType
  # Only while it is still submitted.
  withdrawMyLeaveRequest(_id: String!): MyLeaveRequestType
  # The current revision; recorded with method self.
  acknowledgeMyHrDocument(documentId: String!): MyHrDocumentType
  # A reviewed appraisal; recorded with method self.
  acknowledgeMyAppraisal(_id: String!, employeeComments: String): MyAppraisalType
}
`;
