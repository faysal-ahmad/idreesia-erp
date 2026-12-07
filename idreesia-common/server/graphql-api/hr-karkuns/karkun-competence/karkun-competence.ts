import gql from 'graphql-tag';

export default gql`
# A competency of the HR - Karkuns catalogue (kept apart from the employees').
type HrKarkunCompetencyType {
  _id: String
  name: String
  # skill, qualification, certification, training or behaviour
  category: String
  description: String
  # How long a record stays valid; empty means it never expires.
  validityMonths: Int
  isActive: Boolean

  # Duties, courses and karkun records using it; a used one can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# A competency a duty requires of its karkuns.
type HrKarkunDutyRequirementType {
  competencyId: String
  requiredLevel: Int
  isMandatory: Boolean

  competency: HrKarkunCompetencyType
}

input HrKarkunDutyRequirementInput {
  competencyId: String!
  requiredLevel: Int!
  isMandatory: Boolean
}

# A competency a karkun holds. The latest record of a competency is current.
type HrKarkunCompetenceType {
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

  competency: HrKarkunCompetencyType
  person: PersonType
  # Where a current record stands today (met, expiring, expired...).
  status: String
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrKarkunCompetenceType {
  totalResults: Int
  data: [HrKarkunCompetenceType]
}

# Where a karkun stands against one competency.
type HrKarkunCompetenceCellType {
  competencyId: String
  isRequired: Boolean
  requiredLevel: Int
  isMandatory: Boolean
  # The karkun's duties that require it.
  dutyIds: [String]
  recordId: String
  level: Int
  expiresOn: String
  # met, expiring, below-level, expired, missing or not-required
  status: String

  competency: HrKarkunCompetencyType
  duties: [DutyType]
}

type HrKarkunSkillsMatrixRowType {
  personId: String
  dutyIds: [String]
  cells: [HrKarkunCompetenceCellType]

  person: PersonType
  duties: [DutyType]
}

type HrKarkunSkillsMatrixType {
  competencies: [HrKarkunCompetencyType]
  rows: [HrKarkunSkillsMatrixRowType]
}

# One of a duty's mandatory requirements a karkun doesn't meet.
type HrKarkunDutyCompetenceIssueType {
  competencyId: String
  requiredLevel: Int
  level: Int
  expiresOn: String
  # missing, below-level or expired
  status: String

  competency: HrKarkunCompetencyType
}

# What the duty roster warns about for a karkun. Never stops planning.
type HrKarkunDutyCompetenceWarningType {
  karkunId: String
  issues: [HrKarkunDutyCompetenceIssueType]
}

type HrKarkunQmsSettingsType {
  expiryWarningDays: Int
  updatedAt: String
  updatedBy: String
}

extend type Query {
  allHrKarkunCompetencies: [HrKarkunCompetencyType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING, HR_MANAGE_KARKUNS_SETUP_DATA])

  # Every record of the karkun, current and superseded.
  hrKarkunCompetencesByPersonId(personId: String!): [HrKarkunCompetenceType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING])
  # Where the karkun stands against each requirement of their duties.
  hrKarkunCompetenceGaps(personId: String!): [HrKarkunCompetenceCellType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING])
  # Empty dutyIds means every duty that requires something.
  hrKarkunSkillsMatrix(dutyIds: [String], teamId: String): HrKarkunSkillsMatrixType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING])
  # Current records of karkuns expired or expiring within the days.
  pagedHrKarkunExpiringCompetences(
    withinDays: Int
    dutyId: String
    pageIndex: String
    pageSize: String
  ): PagedHrKarkunCompetenceType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING])
  # The duty roster's warnings for the karkuns shown on it.
  hrKarkunDutyCompetenceWarnings(dutyId: String!, karkunIds: [String]!): [HrKarkunDutyCompetenceWarningType]
    @checkPermissions(permissions: [HR_VIEW_KARKUNS, HR_MANAGE_KARKUNS])

  hrKarkunQmsSettings: HrKarkunQmsSettingsType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING, HR_MANAGE_KARKUNS_SETUP_DATA])
}

extend type Mutation {
  createHrKarkunCompetency(
    name: String!
    category: String!
    description: String
    validityMonths: Int
    isActive: Boolean!
  ): HrKarkunCompetencyType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateHrKarkunCompetency(
    _id: String!
    name: String!
    category: String!
    description: String
    validityMonths: Int
    isActive: Boolean!
  ): HrKarkunCompetencyType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeHrKarkunCompetency(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])

  # Replaces what a duty requires. An empty list clears it.
  setHrKarkunDutyRequirements(
    dutyId: String!
    requirements: [HrKarkunDutyRequirementInput]!
  ): DutyType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])

  # A blank expiresOn is worked out from the competency's validity.
  recordHrKarkunCompetence(
    personId: String!
    competencyId: String!
    level: Int!
    achievedOn: String!
    expiresOn: String
    remarks: String
  ): HrKarkunCompetenceType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_COMPETENCE])
  updateHrKarkunCompetence(
    _id: String!
    level: Int!
    achievedOn: String!
    expiresOn: String
    remarks: String
  ): HrKarkunCompetenceType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_COMPETENCE])
  verifyHrKarkunCompetence(_id: String!): HrKarkunCompetenceType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_COMPETENCE])
  removeHrKarkunCompetence(_id: String!): Boolean
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_COMPETENCE])

  updateHrKarkunQmsSettings(expiryWarningDays: Int!): HrKarkunQmsSettingsType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
}
`;
