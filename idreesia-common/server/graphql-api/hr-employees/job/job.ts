import gql from 'graphql-tag';

export default gql`
type JobType {
  _id: String
  name: String
  urduName: String
  description: String
  startTime: String
  endTime: String
  # What the job holder answers for and may decide.
  responsibilities: String
  # The competencies the job needs.
  requirements: [JobRequirementType]

  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type JobRequirementType {
  competencyId: String
  # 1 to 4.
  requiredLevel: Int
  # Must be held before the employee works on their own.
  isMandatory: Boolean

  competency: CompetencyType
}

input JobRequirementInput {
  competencyId: String!
  requiredLevel: Int!
  isMandatory: Boolean
}

extend type Query {
  allJobs: [JobType]
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA, HR_VIEW_PAYROLL, HR_MANAGE_PAYROLL, HR_VIEW_TIME_ATTENDANCE, HR_MANAGE_LEAVES, HR_APPROVE_LEAVES])
  jobById(id: String!): JobType
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA])
}

extend type Mutation {
  createJob(
    name: String!
    urduName: String
    description: String
    startTime: String
    endTime: String
  ): JobType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateJob(
    id: String!
    name: String!
    urduName: String
    description: String
    startTime: String
    endTime: String
  ): JobType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeJob(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  # Replaces what the job requires, and its responsibilities.
  setJobRequirements(
    jobId: String!
    requirements: [JobRequirementInput]!
    responsibilities: String
  ): JobType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
}
`;
