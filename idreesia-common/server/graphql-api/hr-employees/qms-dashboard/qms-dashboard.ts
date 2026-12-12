import gql from 'graphql-tag';

export default gql`
type QmsCompetenceFiguresType {
  required: Int
  met: Int
  coveragePercent: Float
  expiring: Int
  expired: Int
  missing: Int
}

type QmsJobFiguresType {
  jobId: String
  employees: Int
  required: Int
  met: Int
  coveragePercent: Float
  expired: Int
  missing: Int

  job: JobType
}

type QmsTrainingFiguresType {
  # This year.
  sessionsCompleted: Int
  peopleTrained: Int
  effectivenessDue: Int
}

type QmsAppraisalFiguresType {
  # Reviewed appraisals whose period ended in the last 12 months.
  appraised: Int
  coveragePercent: Float
  probationWithoutAppraisal: Int
}

type QmsDocumentFiguresType {
  active: Int
  audience: Int
  acknowledged: Int
  acknowledgementPercent: Float
  reviewDue: Int
}

type QmsCapaFiguresType {
  openNcrs: Int
  awaitingClosure: Int
  overdueActions: Int
}

type QmsPeopleFiguresType {
  # The last 12 months.
  exits: Int
  turnoverPercent: Float
  probationConfirmed: Int
  probationExited: Int
  probationPassPercent: Float
}

type QmsAlertType {
  key: String
  count: Int
  message: String
}

type QmsDashboardType {
  asOf: String
  headcount: Int
  competence: QmsCompetenceFiguresType
  perJob: [QmsJobFiguresType]
  training: QmsTrainingFiguresType
  appraisals: QmsAppraisalFiguresType
  documents: QmsDocumentFiguresType
  capa: QmsCapaFiguresType
  people: QmsPeopleFiguresType
  # Across every job, whatever the filter.
  alerts: [QmsAlertType]
}

extend type Query {
  qmsDashboard(jobId: String): QmsDashboardType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS])
}
`;
