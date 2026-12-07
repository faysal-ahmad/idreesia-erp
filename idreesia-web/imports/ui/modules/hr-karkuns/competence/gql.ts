import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllHrKarkunCompetenciesQuery,
  AllHrKarkunCompetenciesQueryVariables,
  CreateHrKarkunCompetencyMutation,
  CreateHrKarkunCompetencyMutationVariables,
  HrKarkunCompetenceGapsQuery,
  HrKarkunCompetenceGapsQueryVariables,
  HrKarkunCompetencesByPersonIdQuery,
  HrKarkunCompetencesByPersonIdQueryVariables,
  HrKarkunQmsDutiesQuery,
  HrKarkunQmsDutiesQueryVariables,
  HrKarkunQmsSettingsQuery,
  HrKarkunQmsSettingsQueryVariables,
  HrKarkunQmsTeamsQuery,
  HrKarkunQmsTeamsQueryVariables,
  HrKarkunSkillsMatrixQuery,
  HrKarkunSkillsMatrixQueryVariables,
  PagedHrKarkunExpiringCompetencesQuery,
  PagedHrKarkunExpiringCompetencesQueryVariables,
  RecordHrKarkunCompetenceMutation,
  RecordHrKarkunCompetenceMutationVariables,
  RemoveHrKarkunCompetenceMutation,
  RemoveHrKarkunCompetenceMutationVariables,
  RemoveHrKarkunCompetencyMutation,
  RemoveHrKarkunCompetencyMutationVariables,
  SetHrKarkunDutyRequirementsMutation,
  SetHrKarkunDutyRequirementsMutationVariables,
  UpdateHrKarkunCompetenceMutation,
  UpdateHrKarkunCompetenceMutationVariables,
  UpdateHrKarkunCompetencyMutation,
  UpdateHrKarkunCompetencyMutationVariables,
  UpdateHrKarkunQmsSettingsMutation,
  UpdateHrKarkunQmsSettingsMutationVariables,
  VerifyHrKarkunCompetenceMutation,
  VerifyHrKarkunCompetenceMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------

export const ALL_HR_KARKUN_COMPETENCIES: TypedDocumentNode<
  AllHrKarkunCompetenciesQuery,
  AllHrKarkunCompetenciesQueryVariables
> = gql`
  query allHrKarkunCompetencies {
    allHrKarkunCompetencies {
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

export const CREATE_HR_KARKUN_COMPETENCY: TypedDocumentNode<
  CreateHrKarkunCompetencyMutation,
  CreateHrKarkunCompetencyMutationVariables
> = gql`
  mutation createHrKarkunCompetency(
    $name: String!
    $category: String!
    $description: String
    $validityMonths: Int
    $isActive: Boolean!
  ) {
    createHrKarkunCompetency(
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

export const UPDATE_HR_KARKUN_COMPETENCY: TypedDocumentNode<
  UpdateHrKarkunCompetencyMutation,
  UpdateHrKarkunCompetencyMutationVariables
> = gql`
  mutation updateHrKarkunCompetency(
    $_id: String!
    $name: String!
    $category: String!
    $description: String
    $validityMonths: Int
    $isActive: Boolean!
  ) {
    updateHrKarkunCompetency(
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

export const REMOVE_HR_KARKUN_COMPETENCY: TypedDocumentNode<
  RemoveHrKarkunCompetencyMutation,
  RemoveHrKarkunCompetencyMutationVariables
> = gql`
  mutation removeHrKarkunCompetency($_id: String!) {
    removeHrKarkunCompetency(_id: $_id)
  }
`;

export const SET_HR_KARKUN_DUTY_REQUIREMENTS: TypedDocumentNode<
  SetHrKarkunDutyRequirementsMutation,
  SetHrKarkunDutyRequirementsMutationVariables
> = gql`
  mutation setHrKarkunDutyRequirements(
    $dutyId: String!
    $requirements: [HrKarkunDutyRequirementInput]!
  ) {
    setHrKarkunDutyRequirements(dutyId: $dutyId, requirements: $requirements) {
      _id
    }
  }
`;

/** Duties with what they require, to filter the quality reports by. */
export const HR_KARKUN_QMS_DUTIES: TypedDocumentNode<
  HrKarkunQmsDutiesQuery,
  HrKarkunQmsDutiesQueryVariables
> = gql`
  query hrKarkunQmsDuties {
    allMSDuties {
      _id
      name
      requirements {
        competencyId
      }
    }
  }
`;

/** Teams, to narrow the skills matrix to one. */
export const HR_KARKUN_QMS_TEAMS: TypedDocumentNode<
  HrKarkunQmsTeamsQuery,
  HrKarkunQmsTeamsQueryVariables
> = gql`
  query hrKarkunQmsTeams {
    allTeams {
      _id
      name
      dutyId
    }
  }
`;

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export const HR_KARKUN_QMS_SETTINGS: TypedDocumentNode<
  HrKarkunQmsSettingsQuery,
  HrKarkunQmsSettingsQueryVariables
> = gql`
  query hrKarkunQmsSettings {
    hrKarkunQmsSettings {
      expiryWarningDays
    }
  }
`;

export const UPDATE_HR_KARKUN_QMS_SETTINGS: TypedDocumentNode<
  UpdateHrKarkunQmsSettingsMutation,
  UpdateHrKarkunQmsSettingsMutationVariables
> = gql`
  mutation updateHrKarkunQmsSettings($expiryWarningDays: Int!) {
    updateHrKarkunQmsSettings(expiryWarningDays: $expiryWarningDays) {
      expiryWarningDays
    }
  }
`;

// ---------------------------------------------------------------------------
// Karkun records
// ---------------------------------------------------------------------------

export const HR_KARKUN_COMPETENCES_BY_PERSON_ID: TypedDocumentNode<
  HrKarkunCompetencesByPersonIdQuery,
  HrKarkunCompetencesByPersonIdQueryVariables
> = gql`
  query hrKarkunCompetencesByPersonId($personId: String!) {
    hrKarkunCompetencesByPersonId(personId: $personId) {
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

export const HR_KARKUN_COMPETENCE_GAPS: TypedDocumentNode<
  HrKarkunCompetenceGapsQuery,
  HrKarkunCompetenceGapsQueryVariables
> = gql`
  query hrKarkunCompetenceGaps($personId: String!) {
    hrKarkunCompetenceGaps(personId: $personId) {
      competencyId
      isRequired
      requiredLevel
      isMandatory
      dutyIds
      recordId
      level
      expiresOn
      status
      competency {
        _id
        name
        category
      }
      duties {
        _id
        name
      }
    }
  }
`;

const RECORD_FIELDS = gql`
  fragment HrKarkunCompetenceRecordFields on HrKarkunCompetenceType {
    _id
    level
    achievedOn
    expiresOn
    remarks
    isCurrent
  }
`;

export const RECORD_HR_KARKUN_COMPETENCE: TypedDocumentNode<
  RecordHrKarkunCompetenceMutation,
  RecordHrKarkunCompetenceMutationVariables
> = gql`
  mutation recordHrKarkunCompetence(
    $personId: String!
    $competencyId: String!
    $level: Int!
    $achievedOn: String!
    $expiresOn: String
    $remarks: String
  ) {
    recordHrKarkunCompetence(
      personId: $personId
      competencyId: $competencyId
      level: $level
      achievedOn: $achievedOn
      expiresOn: $expiresOn
      remarks: $remarks
    ) {
      ...HrKarkunCompetenceRecordFields
    }
  }
  ${RECORD_FIELDS}
`;

export const UPDATE_HR_KARKUN_COMPETENCE: TypedDocumentNode<
  UpdateHrKarkunCompetenceMutation,
  UpdateHrKarkunCompetenceMutationVariables
> = gql`
  mutation updateHrKarkunCompetence(
    $_id: String!
    $level: Int!
    $achievedOn: String!
    $expiresOn: String
    $remarks: String
  ) {
    updateHrKarkunCompetence(
      _id: $_id
      level: $level
      achievedOn: $achievedOn
      expiresOn: $expiresOn
      remarks: $remarks
    ) {
      ...HrKarkunCompetenceRecordFields
    }
  }
  ${RECORD_FIELDS}
`;

export const VERIFY_HR_KARKUN_COMPETENCE: TypedDocumentNode<
  VerifyHrKarkunCompetenceMutation,
  VerifyHrKarkunCompetenceMutationVariables
> = gql`
  mutation verifyHrKarkunCompetence($_id: String!) {
    verifyHrKarkunCompetence(_id: $_id) {
      _id
      verifiedAt
      verifiedBy
    }
  }
`;

export const REMOVE_HR_KARKUN_COMPETENCE: TypedDocumentNode<
  RemoveHrKarkunCompetenceMutation,
  RemoveHrKarkunCompetenceMutationVariables
> = gql`
  mutation removeHrKarkunCompetence($_id: String!) {
    removeHrKarkunCompetence(_id: $_id)
  }
`;

/** Queries to refetch after a competence record changes. */
export const KARKUN_COMPETENCE_REFETCH_QUERIES = [
  'hrKarkunCompetencesByPersonId',
  'hrKarkunCompetenceGaps',
  'hrKarkunSkillsMatrix',
  'pagedHrKarkunExpiringCompetences',
  'hrKarkunDutyCompetenceWarnings',
];

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export const HR_KARKUN_SKILLS_MATRIX: TypedDocumentNode<
  HrKarkunSkillsMatrixQuery,
  HrKarkunSkillsMatrixQueryVariables
> = gql`
  query hrKarkunSkillsMatrix($dutyIds: [String], $teamId: String) {
    hrKarkunSkillsMatrix(dutyIds: $dutyIds, teamId: $teamId) {
      competencies {
        _id
        name
        category
      }
      rows {
        personId
        dutyIds
        person {
          _id
          sharedData {
            name
            imageUrl
            imageThumbnailUrl
          }
        }
        duties {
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
          duties {
            _id
            name
          }
        }
      }
    }
  }
`;

export const PAGED_HR_KARKUN_EXPIRING_COMPETENCES: TypedDocumentNode<
  PagedHrKarkunExpiringCompetencesQuery,
  PagedHrKarkunExpiringCompetencesQueryVariables
> = gql`
  query pagedHrKarkunExpiringCompetences(
    $withinDays: Int
    $dutyId: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedHrKarkunExpiringCompetences(
      withinDays: $withinDays
      dutyId: $dutyId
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
          karkunData {
            teams {
              _id
              duty {
                _id
                name
              }
            }
          }
        }
      }
    }
  }
`;
