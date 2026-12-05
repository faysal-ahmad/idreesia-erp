import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllCompetenciesQuery,
  AllCompetenciesQueryVariables,
  CompetenceGapsQuery,
  CompetenceGapsQueryVariables,
  CreateCompetencyMutation,
  CreateCompetencyMutationVariables,
  EmployeeCompetencesByPersonIdQuery,
  EmployeeCompetencesByPersonIdQueryVariables,
  HrQmsSettingsQuery,
  HrQmsSettingsQueryVariables,
  PagedExpiringCompetencesQuery,
  PagedExpiringCompetencesQueryVariables,
  RecordCompetenceMutation,
  RecordCompetenceMutationVariables,
  RemoveCompetenceMutation,
  RemoveCompetenceMutationVariables,
  RemoveCompetencyMutation,
  RemoveCompetencyMutationVariables,
  SetJobRequirementsMutation,
  SetJobRequirementsMutationVariables,
  SkillsMatrixQuery,
  SkillsMatrixQueryVariables,
  UpdateCompetenceMutation,
  UpdateCompetenceMutationVariables,
  UpdateCompetencyMutation,
  UpdateCompetencyMutationVariables,
  UpdateHrQmsSettingsMutation,
  UpdateHrQmsSettingsMutationVariables,
  VerifyCompetenceMutation,
  VerifyCompetenceMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------

export const ALL_COMPETENCIES: TypedDocumentNode<
  AllCompetenciesQuery,
  AllCompetenciesQueryVariables
> = gql`
  query allCompetencies {
    allCompetencies {
      _id
      name
      category
      description
      validityMonths
      isActive
      usedCount
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export const CREATE_COMPETENCY: TypedDocumentNode<
  CreateCompetencyMutation,
  CreateCompetencyMutationVariables
> = gql`
  mutation createCompetency(
    $name: String!
    $category: String!
    $description: String
    $validityMonths: Int
    $isActive: Boolean!
  ) {
    createCompetency(
      name: $name
      category: $category
      description: $description
      validityMonths: $validityMonths
      isActive: $isActive
    ) {
      _id
    }
  }
`;

export const UPDATE_COMPETENCY: TypedDocumentNode<
  UpdateCompetencyMutation,
  UpdateCompetencyMutationVariables
> = gql`
  mutation updateCompetency(
    $_id: String!
    $name: String!
    $category: String!
    $description: String
    $validityMonths: Int
    $isActive: Boolean!
  ) {
    updateCompetency(
      _id: $_id
      name: $name
      category: $category
      description: $description
      validityMonths: $validityMonths
      isActive: $isActive
    ) {
      _id
    }
  }
`;

export const REMOVE_COMPETENCY: TypedDocumentNode<
  RemoveCompetencyMutation,
  RemoveCompetencyMutationVariables
> = gql`
  mutation removeCompetency($_id: String!) {
    removeCompetency(_id: $_id)
  }
`;

export const SET_JOB_REQUIREMENTS: TypedDocumentNode<
  SetJobRequirementsMutation,
  SetJobRequirementsMutationVariables
> = gql`
  mutation setJobRequirements(
    $jobId: String!
    $requirements: [JobRequirementInput]!
    $responsibilities: String
  ) {
    setJobRequirements(
      jobId: $jobId
      requirements: $requirements
      responsibilities: $responsibilities
    ) {
      _id
    }
  }
`;

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export const HR_QMS_SETTINGS: TypedDocumentNode<
  HrQmsSettingsQuery,
  HrQmsSettingsQueryVariables
> = gql`
  query hrQmsSettings {
    hrQmsSettings {
      expiryWarningDays
      trainingEffectivenessDays
    }
  }
`;

export const UPDATE_HR_QMS_SETTINGS: TypedDocumentNode<
  UpdateHrQmsSettingsMutation,
  UpdateHrQmsSettingsMutationVariables
> = gql`
  mutation updateHrQmsSettings(
    $expiryWarningDays: Int!
    $trainingEffectivenessDays: Int!
  ) {
    updateHrQmsSettings(
      expiryWarningDays: $expiryWarningDays
      trainingEffectivenessDays: $trainingEffectivenessDays
    ) {
      expiryWarningDays
      trainingEffectivenessDays
    }
  }
`;

// ---------------------------------------------------------------------------
// Employee records
// ---------------------------------------------------------------------------

export const EMPLOYEE_COMPETENCES_BY_PERSON_ID: TypedDocumentNode<
  EmployeeCompetencesByPersonIdQuery,
  EmployeeCompetencesByPersonIdQueryVariables
> = gql`
  query employeeCompetencesByPersonId($personId: String!) {
    employeeCompetencesByPersonId(personId: $personId) {
      _id
      personId
      competencyId
      level
      achievedOn
      expiresOn
      source
      trainingSessionId
      remarks
      verifiedAt
      verifiedBy
      isCurrent
      status
      fileCount
      competency {
        _id
        name
        category
        validityMonths
      }
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export const COMPETENCE_GAPS: TypedDocumentNode<
  CompetenceGapsQuery,
  CompetenceGapsQueryVariables
> = gql`
  query competenceGaps($personId: String!) {
    competenceGaps(personId: $personId) {
      competencyId
      isRequired
      requiredLevel
      isMandatory
      recordId
      level
      expiresOn
      status
      competency {
        _id
        name
        category
      }
    }
  }
`;

const RECORD_FIELDS = gql`
  fragment EmployeeCompetenceRecordFields on EmployeeCompetenceType {
    _id
    level
    achievedOn
    expiresOn
    remarks
    isCurrent
  }
`;

export const RECORD_COMPETENCE: TypedDocumentNode<
  RecordCompetenceMutation,
  RecordCompetenceMutationVariables
> = gql`
  mutation recordCompetence(
    $personId: String!
    $competencyId: String!
    $level: Int!
    $achievedOn: String!
    $expiresOn: String
    $remarks: String
  ) {
    recordCompetence(
      personId: $personId
      competencyId: $competencyId
      level: $level
      achievedOn: $achievedOn
      expiresOn: $expiresOn
      remarks: $remarks
    ) {
      ...EmployeeCompetenceRecordFields
    }
  }
  ${RECORD_FIELDS}
`;

export const UPDATE_COMPETENCE: TypedDocumentNode<
  UpdateCompetenceMutation,
  UpdateCompetenceMutationVariables
> = gql`
  mutation updateCompetence(
    $_id: String!
    $level: Int!
    $achievedOn: String!
    $expiresOn: String
    $remarks: String
  ) {
    updateCompetence(
      _id: $_id
      level: $level
      achievedOn: $achievedOn
      expiresOn: $expiresOn
      remarks: $remarks
    ) {
      ...EmployeeCompetenceRecordFields
    }
  }
  ${RECORD_FIELDS}
`;

export const VERIFY_COMPETENCE: TypedDocumentNode<
  VerifyCompetenceMutation,
  VerifyCompetenceMutationVariables
> = gql`
  mutation verifyCompetence($_id: String!) {
    verifyCompetence(_id: $_id) {
      _id
      verifiedAt
      verifiedBy
    }
  }
`;

export const REMOVE_COMPETENCE: TypedDocumentNode<
  RemoveCompetenceMutation,
  RemoveCompetenceMutationVariables
> = gql`
  mutation removeCompetence($_id: String!) {
    removeCompetence(_id: $_id)
  }
`;

/** Queries to refetch after a competence record changes. */
export const COMPETENCE_REFETCH_QUERIES = [
  'employeeCompetencesByPersonId',
  'competenceGaps',
  'skillsMatrix',
  'pagedExpiringCompetences',
];

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export const SKILLS_MATRIX: TypedDocumentNode<
  SkillsMatrixQuery,
  SkillsMatrixQueryVariables
> = gql`
  query skillsMatrix($jobIds: [String]) {
    skillsMatrix(jobIds: $jobIds) {
      competencies {
        _id
        name
        category
      }
      rows {
        personId
        jobId
        person {
          _id
          sharedData {
            name
            imageUrl
            imageThumbnailUrl
          }
        }
        job {
          _id
          name
        }
        cells {
          competencyId
          isRequired
          requiredLevel
          isMandatory
          level
          expiresOn
          status
        }
      }
    }
  }
`;

export const PAGED_EXPIRING_COMPETENCES: TypedDocumentNode<
  PagedExpiringCompetencesQuery,
  PagedExpiringCompetencesQueryVariables
> = gql`
  query pagedExpiringCompetences(
    $withinDays: Int
    $jobId: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedExpiringCompetences(
      withinDays: $withinDays
      jobId: $jobId
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        _id
        personId
        level
        achievedOn
        expiresOn
        status
        competency {
          _id
          name
          category
        }
        person {
          _id
          sharedData {
            name
            imageUrl
            imageThumbnailUrl
          }
          employeeData {
            job {
              _id
              name
            }
          }
        }
      }
    }
  }
`;
