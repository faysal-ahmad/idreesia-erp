import gql from 'graphql-tag';

export default gql`
type CompetencyType {
  _id: String
  name: String
  # skill, qualification, certification, training or behaviour
  category: String
  description: String
  # How long a record stays valid; empty means it never expires.
  validityMonths: Int
  isActive: Boolean

  # Jobs, courses and employee records using it; a used one can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# A competency a person holds. The latest record of a competency is current.
type EmployeeCompetenceType {
  _id: String
  personId: String
  competencyId: String
  level: Int
  achievedOn: String
  expiresOn: String
  # manual or training
  source: String
  trainingSessionId: String
  remarks: String
  verifiedAt: String
  verifiedBy: String
  isCurrent: Boolean

  competency: CompetencyType
  person: HrEmployeeType
  # Where a current record stands today (met, expiring, expired...).
  status: String
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedEmployeeCompetenceType {
  totalResults: Int
  data: [EmployeeCompetenceType]
}

# Where a person stands against one competency.
type CompetenceCellType {
  competencyId: String
  isRequired: Boolean
  requiredLevel: Int
  isMandatory: Boolean
  recordId: String
  level: Int
  expiresOn: String
  # met, expiring, below-level, expired, missing or not-required
  status: String

  competency: CompetencyType
}

type SkillsMatrixRowType {
  personId: String
  jobId: String
  cells: [CompetenceCellType]

  person: HrEmployeeType
  job: JobType
}

type SkillsMatrixType {
  competencies: [CompetencyType]
  rows: [SkillsMatrixRowType]
}

type HrQmsSettingsType {
  expiryWarningDays: Int
  trainingEffectivenessDays: Int
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allCompetencies: [CompetencyType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_EMPLOYEES_SETUP_DATA])

  # Every record of the person, current and superseded.
  employeeCompetencesByPersonId(personId: String!): [EmployeeCompetenceType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING])
  # Where the person stands against each requirement of their job.
  competenceGaps(personId: String!): [CompetenceCellType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING])
  # Empty jobIds means every job that requires something.
  skillsMatrix(jobIds: [String]): SkillsMatrixType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING])
  # Current records of current employees expired or expiring within the days.
  pagedExpiringCompetences(
    withinDays: Int
    jobId: String
    pageIndex: String
    pageSize: String
  ): PagedEmployeeCompetenceType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING])

  hrQmsSettings: HrQmsSettingsType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_COMPETENCE, HR_MANAGE_TRAINING, HR_MANAGE_EMPLOYEES_SETUP_DATA])
}

extend type Mutation {
  createCompetency(
    name: String!
    category: String!
    description: String
    validityMonths: Int
    isActive: Boolean!
  ): CompetencyType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateCompetency(
    _id: String!
    name: String!
    category: String!
    description: String
    validityMonths: Int
    isActive: Boolean!
  ): CompetencyType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeCompetency(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])

  # A blank expiresOn is worked out from the competency's validity.
  recordCompetence(
    personId: String!
    competencyId: String!
    level: Int!
    achievedOn: String!
    expiresOn: String
    remarks: String
  ): EmployeeCompetenceType
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE])
  updateCompetence(
    _id: String!
    level: Int!
    achievedOn: String!
    expiresOn: String
    remarks: String
  ): EmployeeCompetenceType
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE])
  verifyCompetence(_id: String!): EmployeeCompetenceType
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE])
  removeCompetence(_id: String!): Boolean
    @checkPermissions(permissions: [HR_MANAGE_COMPETENCE])

  updateHrQmsSettings(
    expiryWarningDays: Int!
    trainingEffectivenessDays: Int!
  ): HrQmsSettingsType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
}
`;
