import React from 'react';
import { Link } from 'react-router-dom';
import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { Spin } from 'antd';

import type {
  SecurityAiIncidentCardQuery,
  SecurityAiIncidentCardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  formatIncidentDateTime,
  incidentPlace,
  IncidentSeverityTag,
  IncidentStatusTag,
} from '../incidents/incident-display';
import { default as paths } from '../submodule-paths';

const SECURITY_AI_INCIDENT_CARD: TypedDocumentNode<
  SecurityAiIncidentCardQuery,
  SecurityAiIncidentCardQueryVariables
> = gql`
  query securityAiIncidentCard($_id: String!) {
    securityIncidentById(_id: $_id) {
      _id
      incidentNo
      title
      occurredAt
      severity
      status
      locationText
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
  }
`;

/**
 * One incident as it is now, loaded through the normal query under the user's own
 * permissions, with a link to it.
 */
const IncidentCard = ({ incidentId }: { incidentId: string }) => {
  const { data, loading } = useQuery(SECURITY_AI_INCIDENT_CARD, {
    variables: { _id: incidentId },
    fetchPolicy: 'cache-and-network',
  });
  const incident = data?.securityIncidentById;

  if (loading && !incident) {
    return (
      <div className="security-ai-card">
        <Spin size="small" />
      </div>
    );
  }
  if (!incident) {
    return (
      <div className="security-ai-card security-ai-chat-muted">
        This incident could not be loaded.
      </div>
    );
  }
  return (
    <div className="security-ai-card">
      <div className="security-ai-card-body">
        <Link className="security-ai-card-name" to={paths.incidentPath(incidentId)}>
          {incident.incidentNo}
        </Link>
        <div dir="auto">{incident.title}</div>
        <div dir="auto" className="security-ai-chat-muted">
          {[incident.category?.name, incidentPlace(incident)].filter(Boolean).join(' · ')}
        </div>
        <div className="security-ai-chat-muted">{formatIncidentDateTime(incident.occurredAt)}</div>
        <div className="security-ai-card-meta">
          <IncidentStatusTag value={incident.status} />
          <IncidentSeverityTag value={incident.severity} />
        </div>
      </div>
    </div>
  );
};

interface Props {
  incidentIds: string[];
  title?: string | null;
}

/** Incidents the assistant chose to show below its answer. */
const IncidentCards = ({ incidentIds, title }: Props) => (
  <div className="security-ai-result">
    {title ? (
      <div className="security-ai-result-head">
        <span className="security-ai-result-title">{title}</span>
      </div>
    ) : null}
    <div className="security-ai-cards">
      {incidentIds.map(incidentId => (
        <IncidentCard key={incidentId} incidentId={incidentId} />
      ))}
    </div>
  </div>
);

export default IncidentCards;
