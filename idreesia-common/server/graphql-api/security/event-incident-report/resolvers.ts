import {
  getSecurityEventIncidentReport,
  updateSecurityEventLessonsLearned,
} from 'meteor/idreesia-common/server/business-logic/security/event-incident-report';

import { incidentAccessOf } from '../incident/access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityEventIncidentReportType: {
    event: async (report, args, { loaders }) => loaders.security.events.load(report.eventId),
  },

  Query: {
    securityEventIncidentReport: async (obj, { eventId }, { user }) =>
      getSecurityEventIncidentReport(eventId, incidentAccessOf(user)),
  },

  Mutation: {
    updateSecurityEventLessonsLearned: async (obj, { eventId, lessonsLearned }, { user }) => {
      await updateSecurityEventLessonsLearned(eventId, lessonsLearned, user);
      return getSecurityEventIncidentReport(eventId, incidentAccessOf(user));
    },
  },
};

export default resolvers;
