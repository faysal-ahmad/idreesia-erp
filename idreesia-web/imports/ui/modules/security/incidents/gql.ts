import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddSecurityIncidentActionMutation,
  AddSecurityIncidentActionMutationVariables,
  AddSecurityIncidentPersonMutation,
  AddSecurityIncidentPersonMutationVariables,
  AddSecurityIncidentTimelineEntryMutation,
  AddSecurityIncidentTimelineEntryMutationVariables,
  CancelSecurityIncidentMutation,
  CancelSecurityIncidentMutationVariables,
  CloseSecurityIncidentMutation,
  CloseSecurityIncidentMutationVariables,
  CloseSecurityIncidentWithoutActionMutation,
  CloseSecurityIncidentWithoutActionMutationVariables,
  CompleteSecurityIncidentActionMutation,
  CompleteSecurityIncidentActionMutationVariables,
  CreateSecurityIncidentMutation,
  CreateSecurityIncidentMutationVariables,
  MarkSecurityIncidentImplementedMutation,
  MarkSecurityIncidentImplementedMutationVariables,
  PagedSecurityIncidentPeopleQuery,
  PagedSecurityIncidentsQuery,
  PagedSecurityIncidentsQueryVariables,
  PlanSecurityIncidentActionsMutation,
  PlanSecurityIncidentActionsMutationVariables,
  RemoveSecurityIncidentActionMutation,
  RemoveSecurityIncidentActionMutationVariables,
  RemoveSecurityIncidentPersonMutation,
  RemoveSecurityIncidentPersonMutationVariables,
  ReopenSecurityIncidentMutation,
  ReopenSecurityIncidentMutationVariables,
  SecurityIncidentByIdQuery,
  SecurityIncidentByIdQueryVariables,
  StartSecurityIncidentInvestigationMutation,
  StartSecurityIncidentInvestigationMutationVariables,
  UpdateSecurityIncidentActionMutation,
  UpdateSecurityIncidentActionMutationVariables,
  UpdateSecurityIncidentInvestigationMutation,
  UpdateSecurityIncidentInvestigationMutationVariables,
  UpdateSecurityIncidentMutation,
  UpdateSecurityIncidentMutationVariables,
  UpdateSecurityIncidentPersonMutation,
  UpdateSecurityIncidentPersonMutationVariables,
  VerifySecurityIncidentMutation,
  VerifySecurityIncidentMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  PICKER_PERSON_FIELDS,
  type PersonSearchSource,
} from '/imports/ui/modules/helpers/controls/person-picker';

const SECURITY_INCIDENT_SUMMARY_FIELDS = gql`
  fragment SecurityIncidentSummaryFields on SecurityIncidentType {
    _id
    incidentNo
    title
    occurredAt
    categoryId
    severity
    source
    eventId
    boothId
    areaId
    locationText
    isRestricted
    status
    version
    overdueActionCount
    category {
      _id
      name
    }
    event {
      _id
      name
    }
    booth {
      _id
      name
    }
    area {
      _id
      name
    }
  }
`;

const SECURITY_INCIDENT_FIELDS = gql`
  fragment SecurityIncidentFields on SecurityIncidentType {
    ...SecurityIncidentSummaryFields
    reportedAt
    reportedBy
    sourceRefId
    riskId
    risk {
      _id
      riskNo
      title
      status
    }
    description
    immediateActionTaken
    people {
      _id
      role
      personId
      name
      cnicNumber
      phoneNumber
      notes
      person {
        _id
        sharedData {
          name
          cnicNumber
          contactNumber1
          imageThumbnailUrl
        }
        isKarkun
        isEmployee
      }
    }
    timeline {
      _id
      at
      text
      by
    }
    investigatorPersonId
    investigator {
      _id
      sharedData {
        name
      }
    }
    findings
    rootCause
    rootCauseCategory
    contributingFactors
    actions {
      _id
      type
      description
      ownerPersonId
      dueDate
      completedOn
      completedBy
      remarks
      isOverdue
      owner {
        _id
        sharedData {
          name
        }
      }
    }
    verifications {
      effective
      remarks
      verifiedOn
      verifiedBy
    }
    implementedAt
    noActionReason
    closedAt
    closedBy
    cancelledAt
    cancelledBy
    cancellationReason
    reopenings {
      reason
      at
      by
    }
    fileCount
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
  ${SECURITY_INCIDENT_SUMMARY_FIELDS}
`;

export const PAGED_SECURITY_INCIDENTS: TypedDocumentNode<
  PagedSecurityIncidentsQuery,
  PagedSecurityIncidentsQueryVariables
> = gql`
  query pagedSecurityIncidents(
    $statuses: [String]
    $categoryId: String
    $severity: String
    $eventId: String
    $boothId: String
    $areaId: String
    $riskId: String
    $source: String
    $personId: String
    $text: String
    $occurredFrom: String
    $occurredTo: String
    $overdueActions: Boolean
    $onlyRestricted: Boolean
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityIncidents(
      statuses: $statuses
      categoryId: $categoryId
      severity: $severity
      eventId: $eventId
      boothId: $boothId
      areaId: $areaId
      riskId: $riskId
      source: $source
      personId: $personId
      text: $text
      occurredFrom: $occurredFrom
      occurredTo: $occurredTo
      overdueActions: $overdueActions
      onlyRestricted: $onlyRestricted
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...SecurityIncidentSummaryFields
      }
    }
  }
  ${SECURITY_INCIDENT_SUMMARY_FIELDS}
`;

export const SECURITY_INCIDENT_BY_ID: TypedDocumentNode<
  SecurityIncidentByIdQuery,
  SecurityIncidentByIdQueryVariables
> = gql`
  query securityIncidentById(
    $_id: String!
  ) {
    securityIncidentById(
      _id: $_id
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const CREATE_SECURITY_INCIDENT: TypedDocumentNode<
  CreateSecurityIncidentMutation,
  CreateSecurityIncidentMutationVariables
> = gql`
  mutation createSecurityIncident(
    $title: String!
    $occurredAt: String!
    $categoryId: String!
    $severity: String!
    $eventId: String
    $boothId: String
    $areaId: String
    $locationText: String
    $riskId: String
    $description: String!
    $immediateActionTaken: String
    $isRestricted: Boolean
    $people: [SecurityIncidentPersonInput]
  ) {
    createSecurityIncident(
      title: $title
      occurredAt: $occurredAt
      categoryId: $categoryId
      severity: $severity
      eventId: $eventId
      boothId: $boothId
      areaId: $areaId
      locationText: $locationText
      riskId: $riskId
      description: $description
      immediateActionTaken: $immediateActionTaken
      isRestricted: $isRestricted
      people: $people
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const UPDATE_SECURITY_INCIDENT: TypedDocumentNode<
  UpdateSecurityIncidentMutation,
  UpdateSecurityIncidentMutationVariables
> = gql`
  mutation updateSecurityIncident(
    $_id: String!
    $version: Int!
    $title: String!
    $occurredAt: String!
    $categoryId: String!
    $severity: String!
    $eventId: String
    $boothId: String
    $areaId: String
    $locationText: String
    $riskId: String
    $description: String!
    $immediateActionTaken: String
    $isRestricted: Boolean
  ) {
    updateSecurityIncident(
      _id: $_id
      version: $version
      title: $title
      occurredAt: $occurredAt
      categoryId: $categoryId
      severity: $severity
      eventId: $eventId
      boothId: $boothId
      areaId: $areaId
      locationText: $locationText
      riskId: $riskId
      description: $description
      immediateActionTaken: $immediateActionTaken
      isRestricted: $isRestricted
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const ADD_SECURITY_INCIDENT_TIMELINE_ENTRY: TypedDocumentNode<
  AddSecurityIncidentTimelineEntryMutation,
  AddSecurityIncidentTimelineEntryMutationVariables
> = gql`
  mutation addSecurityIncidentTimelineEntry(
    $incidentId: String!, $text: String!, $at: String
  ) {
    addSecurityIncidentTimelineEntry(
      incidentId: $incidentId, text: $text, at: $at
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const ADD_SECURITY_INCIDENT_PERSON: TypedDocumentNode<
  AddSecurityIncidentPersonMutation,
  AddSecurityIncidentPersonMutationVariables
> = gql`
  mutation addSecurityIncidentPerson(
    $incidentId: String!
    $role: String!
    $personId: String
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $notes: String
  ) {
    addSecurityIncidentPerson(
      incidentId: $incidentId
      role: $role
      personId: $personId
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      notes: $notes
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const UPDATE_SECURITY_INCIDENT_PERSON: TypedDocumentNode<
  UpdateSecurityIncidentPersonMutation,
  UpdateSecurityIncidentPersonMutationVariables
> = gql`
  mutation updateSecurityIncidentPerson(
    $incidentId: String!
    $entryId: String!
    $role: String!
    $personId: String
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $notes: String
  ) {
    updateSecurityIncidentPerson(
      incidentId: $incidentId
      entryId: $entryId
      role: $role
      personId: $personId
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      notes: $notes
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const REMOVE_SECURITY_INCIDENT_PERSON: TypedDocumentNode<
  RemoveSecurityIncidentPersonMutation,
  RemoveSecurityIncidentPersonMutationVariables
> = gql`
  mutation removeSecurityIncidentPerson(
    $incidentId: String!, $entryId: String!
  ) {
    removeSecurityIncidentPerson(
      incidentId: $incidentId, entryId: $entryId
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const UPDATE_SECURITY_INCIDENT_INVESTIGATION: TypedDocumentNode<
  UpdateSecurityIncidentInvestigationMutation,
  UpdateSecurityIncidentInvestigationMutationVariables
> = gql`
  mutation updateSecurityIncidentInvestigation(
    $_id: String!
    $version: Int!
    $investigatorPersonId: String
    $findings: String
    $rootCause: String
    $rootCauseCategory: String
    $contributingFactors: [String]
  ) {
    updateSecurityIncidentInvestigation(
      _id: $_id
      version: $version
      investigatorPersonId: $investigatorPersonId
      findings: $findings
      rootCause: $rootCause
      rootCauseCategory: $rootCauseCategory
      contributingFactors: $contributingFactors
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const ADD_SECURITY_INCIDENT_ACTION: TypedDocumentNode<
  AddSecurityIncidentActionMutation,
  AddSecurityIncidentActionMutationVariables
> = gql`
  mutation addSecurityIncidentAction(
    $incidentId: String!
    $type: String!
    $description: String!
    $ownerPersonId: String
    $dueDate: String!
  ) {
    addSecurityIncidentAction(
      incidentId: $incidentId
      type: $type
      description: $description
      ownerPersonId: $ownerPersonId
      dueDate: $dueDate
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const UPDATE_SECURITY_INCIDENT_ACTION: TypedDocumentNode<
  UpdateSecurityIncidentActionMutation,
  UpdateSecurityIncidentActionMutationVariables
> = gql`
  mutation updateSecurityIncidentAction(
    $incidentId: String!
    $actionId: String!
    $type: String!
    $description: String!
    $ownerPersonId: String
    $dueDate: String!
  ) {
    updateSecurityIncidentAction(
      incidentId: $incidentId
      actionId: $actionId
      type: $type
      description: $description
      ownerPersonId: $ownerPersonId
      dueDate: $dueDate
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const REMOVE_SECURITY_INCIDENT_ACTION: TypedDocumentNode<
  RemoveSecurityIncidentActionMutation,
  RemoveSecurityIncidentActionMutationVariables
> = gql`
  mutation removeSecurityIncidentAction(
    $incidentId: String!, $actionId: String!
  ) {
    removeSecurityIncidentAction(
      incidentId: $incidentId, actionId: $actionId
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const COMPLETE_SECURITY_INCIDENT_ACTION: TypedDocumentNode<
  CompleteSecurityIncidentActionMutation,
  CompleteSecurityIncidentActionMutationVariables
> = gql`
  mutation completeSecurityIncidentAction(
    $incidentId: String!
    $actionId: String!
    $completedOn: String
    $remarks: String
  ) {
    completeSecurityIncidentAction(
      incidentId: $incidentId
      actionId: $actionId
      completedOn: $completedOn
      remarks: $remarks
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const START_SECURITY_INCIDENT_INVESTIGATION: TypedDocumentNode<
  StartSecurityIncidentInvestigationMutation,
  StartSecurityIncidentInvestigationMutationVariables
> = gql`
  mutation startSecurityIncidentInvestigation(
    $_id: String!
  ) {
    startSecurityIncidentInvestigation(
      _id: $_id
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const PLAN_SECURITY_INCIDENT_ACTIONS: TypedDocumentNode<
  PlanSecurityIncidentActionsMutation,
  PlanSecurityIncidentActionsMutationVariables
> = gql`
  mutation planSecurityIncidentActions(
    $_id: String!
  ) {
    planSecurityIncidentActions(
      _id: $_id
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const MARK_SECURITY_INCIDENT_IMPLEMENTED: TypedDocumentNode<
  MarkSecurityIncidentImplementedMutation,
  MarkSecurityIncidentImplementedMutationVariables
> = gql`
  mutation markSecurityIncidentImplemented(
    $_id: String!
  ) {
    markSecurityIncidentImplemented(
      _id: $_id
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const CLOSE_SECURITY_INCIDENT: TypedDocumentNode<
  CloseSecurityIncidentMutation,
  CloseSecurityIncidentMutationVariables
> = gql`
  mutation closeSecurityIncident(
    $_id: String!
  ) {
    closeSecurityIncident(
      _id: $_id
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const VERIFY_SECURITY_INCIDENT: TypedDocumentNode<
  VerifySecurityIncidentMutation,
  VerifySecurityIncidentMutationVariables
> = gql`
  mutation verifySecurityIncident(
    $_id: String!
    $effective: Boolean!
    $verifiedOn: String
    $remarks: String
  ) {
    verifySecurityIncident(
      _id: $_id
      effective: $effective
      verifiedOn: $verifiedOn
      remarks: $remarks
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const CLOSE_SECURITY_INCIDENT_WITHOUT_ACTION: TypedDocumentNode<
  CloseSecurityIncidentWithoutActionMutation,
  CloseSecurityIncidentWithoutActionMutationVariables
> = gql`
  mutation closeSecurityIncidentWithoutAction(
    $_id: String!, $reason: String!
  ) {
    closeSecurityIncidentWithoutAction(
      _id: $_id, reason: $reason
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const CANCEL_SECURITY_INCIDENT: TypedDocumentNode<
  CancelSecurityIncidentMutation,
  CancelSecurityIncidentMutationVariables
> = gql`
  mutation cancelSecurityIncident(
    $_id: String!, $cancellationReason: String
  ) {
    cancelSecurityIncident(
      _id: $_id, cancellationReason: $cancellationReason
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

export const REOPEN_SECURITY_INCIDENT: TypedDocumentNode<
  ReopenSecurityIncidentMutation,
  ReopenSecurityIncidentMutationVariables
> = gql`
  mutation reopenSecurityIncident(
    $_id: String!, $reason: String!
  ) {
    reopenSecurityIncident(
      _id: $_id, reason: $reason
    ) {
      ...SecurityIncidentFields
    }
  }
  ${SECURITY_INCIDENT_FIELDS}
`;

const PAGED_SECURITY_INCIDENT_PEOPLE = gql`
  query pagedSecurityIncidentPeople(
    $name: String
    $cnicNumber: String
    $phoneNumber: String
    $pageIndex: String
    $pageSize: String
  ) {
    pagedSecurityIncidentPeople(
      name: $name
      cnicNumber: $cnicNumber
      phoneNumber: $phoneNumber
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        ...PickerPersonFields
      }
    }
  }
  ${PICKER_PERSON_FIELDS}
`;

/** Visitors, karkuns and employees: people involved, investigators and action owners. */
export const securityIncidentPeopleSource: PersonSearchSource<PagedSecurityIncidentPeopleQuery> = {
  query: PAGED_SECURITY_INCIDENT_PEOPLE,
  select: data => data.pagedSecurityIncidentPeople,
  description: 'Showing visitors, karkuns and employees.',
};

/** Queries to refetch after an incident changes. */
export const SECURITY_INCIDENT_REFETCH_QUERIES = ['pagedSecurityIncidents', 'securityIncidentById'];
