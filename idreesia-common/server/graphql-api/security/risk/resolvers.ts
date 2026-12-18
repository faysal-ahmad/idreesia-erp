import { securityRiskLevelOf } from 'meteor/idreesia-common/constants/security/qms';
import { searchSecurityIncidentPeople } from 'meteor/idreesia-common/server/business-logic/security/incidents';
import {
  closeSecurityRisk,
  copySecurityEventRisks,
  createSecurityRisk,
  getSecurityEventRiskAssessment,
  getSecurityRisk,
  reopenSecurityRisk,
  reviewSecurityRisk,
  searchSecurityRisks,
  securityRiskIncidents,
  securityRiskReviewDue,
  securityRiskScore,
  updateSecurityRisk,
} from 'meteor/idreesia-common/server/business-logic/security/risks';

import { canViewIncidents, incidentAccessOf } from '../incident/access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const residualScore = (risk: { residualLikelihood?: number | null; residualImpact?: number | null }) =>
  risk.residualLikelihood && risk.residualImpact
    ? securityRiskScore(risk.residualLikelihood, risk.residualImpact)
    : null;

const resolvers: ResolverMap = {
  SecurityRiskType: {
    score: risk => securityRiskScore(risk.likelihood, risk.impact),
    level: risk => securityRiskLevelOf(securityRiskScore(risk.likelihood, risk.impact)),
    residualScore: risk => residualScore(risk),
    residualLevel: risk => {
      const score = residualScore(risk);
      return score ? securityRiskLevelOf(score) : null;
    },
    reviewOverdue: risk => securityRiskReviewDue(risk),
    event: async (risk, args, { loaders }) =>
      risk.eventId ? loaders.security.events.load(risk.eventId) : null,
    area: async (risk, args, { loaders }) =>
      risk.areaId ? loaders.security.areas.load(risk.areaId) : null,
    owner: async (risk, args, { loaders }) =>
      risk.ownerPersonId ? loaders.common.people.load(risk.ownerPersonId) : null,
    incidents: async (risk, args, { user }) =>
      canViewIncidents(user) ? securityRiskIncidents(risk._id, incidentAccessOf(user)) : null,
  },

  Query: {
    pagedSecurityRisks: async (obj, filter) => searchSecurityRisks(filter),
    securityRiskById: async (obj, { _id }) => getSecurityRisk(_id),
    securityEventRiskAssessment: async (obj, { eventId }, { user }) =>
      getSecurityEventRiskAssessment(eventId, incidentAccessOf(user)),
    pagedSecurityQmsPeople: async (obj, params) => searchSecurityIncidentPeople(params),
  },

  Mutation: {
    createSecurityRisk: async (obj, values, { user }) => createSecurityRisk(values, user),
    updateSecurityRisk: async (obj, { _id, version, ...values }, { user }) =>
      updateSecurityRisk(_id, version, values, user),
    reviewSecurityRisk: async (obj, { _id, version, notes, nextReviewDate }, { user }) =>
      reviewSecurityRisk(_id, version, notes, nextReviewDate, user),
    closeSecurityRisk: async (obj, { _id, version, reason }, { user }) =>
      closeSecurityRisk(_id, version, reason, user),
    reopenSecurityRisk: async (obj, { _id, version }, { user }) =>
      reopenSecurityRisk(_id, version, user),
    copySecurityEventRisks: async (obj, { fromEventId, toEventId }, { user }) =>
      copySecurityEventRisks(fromEventId, toEventId, user),
  },
};

export default resolvers;
