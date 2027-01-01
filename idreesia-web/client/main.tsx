import React from 'react';
import { createRoot } from 'react-dom/client';
import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { BrowserRouter } from 'react-router-dom';
import { createStore } from 'redux';
import { Provider } from 'react-redux';
import { App as AntdApp } from 'antd';
import { ErrorBoundary } from 'react-error-boundary';

import {
  ApolloLink,
  ApolloClient,
  CombinedGraphQLErrors,
  InMemoryCache,
} from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { HttpLink } from '@apollo/client/link/http';
import { SetContextLink } from '@apollo/client/link/context';
import { ErrorLink } from '@apollo/client/link/error';

import './main.css';
import './attendance.css';
import './karkun-cards.css';
import './mehfil-cards.css';
import './stay-cards.css';
/* Page CSS lives next to UI modules; load only from this client entry.
 * Use *.styles.css — same basename as a .tsx (list.css vs list.tsx)
 * makes Meteor resolve extensionless imports to the CSS object. */
import '../imports/ui/modules/hr-karkuns/ms-duties/duty-expanded.styles.css';
import '../imports/ui/modules/hr-karkuns/duty-planning/duty-planning.styles.css';
import '../imports/ui/modules/hr-employees/roster/employee-roster.styles.css';
import '../imports/ui/modules/hr-employees/attendance-report/attendance-report.styles.css';
import '../imports/ui/modules/hr-employees/salary-sheets/list/salary-sheets.styles.css';
import '../imports/ui/modules/hr-employees/qms-dashboard/qms-dashboard.styles.css';
import '../imports/ui/modules/admin/ai-settings/ai-settings.styles.css';
import '../imports/ui/modules/admin/sample-data/sample-data.styles.css';
import '../imports/ui/modules/hr-employees/ai-assistant/ai-assistant.styles.css';
import '../imports/ui/modules/hr-karkuns/ai-assistant/ai-assistant.styles.css';
import '@mdxeditor/editor/dist/style.css';
import '../imports/ui/modules/helpers/controls/markdown-editor/markdown-editor.styles.css';
import '../imports/ui/modules/hr-employees/common/markdown/markdown-text.styles.css';
import '../imports/ui/modules/hr-employees/sop-rules/sop-rules.styles.css';
import '../imports/ui/modules/hr-karkuns/sop-rules/sop-rules.styles.css';
import '../imports/ui/modules/hr-employees/documents/revision-content.styles.css';
import '../imports/ui/modules/hr-karkuns/qms-dashboard/karkun-qms-dashboard.styles.css';
import '../imports/ui/modules/hr-karkuns/common/markdown/markdown-text.styles.css';
import '../imports/ui/modules/hr-karkuns/documents/revision-content.styles.css';
import '../imports/ui/modules/security/security-cards/print/security-cards.styles.css';
import '../imports/ui/main-layout/privacy-page.styles.css';
import '../imports/ui/modules/workspaces/dashboard/workspace-dashboard.styles.css';
import '../imports/ui/modules/workspaces/duties-attendance/duties-attendance.styles.css';
import '../imports/ui/modules/workspaces/mehfil-details/mehfil-details.styles.css';
import 'leaflet/dist/leaflet.css';
import '../imports/ui/modules/admin/org-locations/list.styles.css';
import '../imports/ui/modules/admin/org-locations/location-map.styles.css';
import '../imports/ui/modules/admin/org-locations/observed-committees-drawer.styles.css';
import '../imports/ui/modules/admin/committees/members-panel.styles.css';
import '../imports/ui/modules/common/visitors/list.styles.css';
import '../imports/ui/modules/common/visitors/general-info.styles.css';
import '../imports/ui/modules/common/people/picture.styles.css';
import '../imports/ui/modules/security/booth-registration/result-grid.styles.css';
import '../imports/ui/modules/security/booth-registration/scan-form.styles.css';
import '../imports/ui/modules/security/booth-registration/visitor-quick-edit.styles.css';
import '../imports/ui/modules/security/booth-registration/result-modal.styles.css';
import '../imports/ui/modules/security/booth-registration/search-card.styles.css';
import '../imports/ui/modules/security/booth-registration/recent-cards.styles.css';
import '../imports/ui/modules/security/visitor-report/visitor-report.styles.css';
import '../imports/ui/modules/security/card-reports/card-report.styles.css';
import '../imports/ui/modules/security/security-server/security-server.styles.css';
import '../imports/ui/modules/security/event-incident-report/event-incident-report.styles.css';
import '../imports/ui/modules/security/qms-dashboard/security-qms-dashboard.styles.css';
import '../imports/ui/modules/admin/deleted-people/relation-counts-table.styles.css';
import '../imports/ui/modules/admin/jobs/list/jobs-list.styles.css';
import '../imports/ui/modules/correspondence/conversations/conversations.styles.css';
import '../imports/ui/modules/correspondence/questionnaires.styles.css';
import '../imports/ui/modules/correspondence/ai-assistant/ai-assistant.styles.css';
import '../imports/ui/modules/security/ai-assistant/ai-assistant.styles.css';
import '../imports/ui/modules/common/discussions/discussion.styles.css';
import '../imports/ui/modules/common/video-call/video-call.styles.css';
import '../imports/ui/modules/common/transcription/transcription.styles.css';
import '../imports/ui/modules/common/documents/document-library.styles.css';
import '../imports/ui/modules/common/meetings/meetings.styles.css';
import '../imports/ui/modules/common/polls/polls.styles.css';
import '../imports/ui/modules/common/projects/projects.styles.css';
import '../imports/ui/modules/purchasing/purchasing.styles.css';
import '../imports/ui/modules/mehfil-coordination/visits/visits.styles.css';

import App from '../imports/ui/app';
import { AntdFeedbackBridge } from '../imports/ui/antd-feedback';
import combinedReducer from '../imports/ui/reducers/combined-reducer';
import { initMonitoring, reportError } from '../imports/ui/monitoring';

const Router = BrowserRouter as any;
const ApolloProviderAny = ApolloProvider as any;
const store = createStore(combinedReducer);

const httpLink = new HttpLink({ uri: '/graphql' });

const authLink = new SetContextLink(((prevContext: any) => ({
  headers: {
    ...prevContext.headers,
    authorization: (Accounts as any)._storedLoginToken(),
  },
})) as any);

// GraphQL errors are already reported by the server (apollo-error-formatter),
// so only transport/network failures are reported from here.
const errorLink = new ErrorLink(({ error, operation }) => {
  if (CombinedGraphQLErrors.is(error)) return;
  reportError(error, {
    source: 'apollo-network',
    operation: operation.operationName ?? '',
  });
});

const client = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      // A person's nested data objects have no id of their own, so by default
      // a query or mutation asking for a few of their fields replaces the
      // whole object, and every other query on that person goes back to the
      // server (e.g. issuing a baggage or parking card used to reload the open
      // visitor and close the card's print dialog). Merge them instead.
      PersonType: {
        fields: {
          sharedData: { merge: true },
          visitorData: { merge: true },
          karkunData: { merge: true },
        },
      },
    },
  }),
});

initMonitoring();

Meteor.startup(() => {
  const container = document.getElementById('render-target');
  if (!container) {
    return;
  }

  createRoot(container).render(
    <Router>
      <Provider store={store}>
        <ApolloProviderAny client={client}>
          <AntdApp>
            <AntdFeedbackBridge />
            <ErrorBoundary
              fallbackRender={({ error }) => (
                <div style={{ padding: 24 }}>
                  <h3>Something went wrong</h3>
                  <pre style={{ whiteSpace: 'pre-wrap' }}>
                    {error?.message ?? String(error)}
                  </pre>
                </div>
              )}
              onError={error => reportError(error, { source: 'app-root' })}
            >
              <App />
            </ErrorBoundary>
          </AntdApp>
        </ApolloProviderAny>
      </Provider>
    </Router>
  );
});
