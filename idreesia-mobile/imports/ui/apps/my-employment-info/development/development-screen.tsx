import React, { type ReactNode } from 'react';
import { useQuery } from '@apollo/client/react';
import { List, PullToRefresh, Tabs, Tag } from 'antd-mobile';
import { ModulePaths } from 'meteor/idreesia-common/constants';

import { Page, PageError, PageLoading } from '../../../layout';
import { useHistory } from '../../../router';
import {
  appraisalStatusColor,
  appraisalStatusLabel,
  appraisalTypeLabel,
  competenceStatusColor,
  competenceStatusLabel,
  competencyLevelLabel,
  formatCalendarDate,
  formatDateRange,
  formatRating,
  trainingAttendanceLabel,
  trainingResultLabel,
  trainingStatusLabel,
} from '../format';
import { MOBILE_MY_APPRAISALS, MOBILE_MY_COMPETENCES, MOBILE_MY_TRAINING_SESSIONS } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

interface Loadable {
  loading: boolean;
  error?: Error;
  hasData: boolean;
  refetch: () => Promise<unknown>;
}

/** Loading and error states for a tab, then its lists under pull-to-refresh. */
const TabBody = ({ loading, error, hasData, refetch, children }: Loadable & { children: ReactNode }) => {
  if (!hasData && loading) return <PageLoading />;
  if (!hasData && error) return <PageError error={error} onRetry={() => refetch()} />;
  return (
    <PullToRefresh onRefresh={() => refetch().then(() => undefined, () => undefined)}>{children}</PullToRefresh>
  );
};

const Competences = () => {
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_COMPETENCES, { fetchPolicy: 'cache-and-network' });
  const competences = (data?.myCompetences ?? []).filter(item => item != null);
  const required = competences.filter(item => item.isRequired);
  const others = competences.filter(item => !item.isRequired);

  const describe = (item: (typeof competences)[number]) =>
    [
      item.requiredLevel ? `Needs ${competencyLevelLabel(item.requiredLevel)}` : null,
      item.level ? `You: ${competencyLevelLabel(item.level)}` : null,
      item.expiresOn ? `Expires ${formatCalendarDate(item.expiresOn)}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

  const row = (item: (typeof competences)[number]) => (
    <List.Item
      key={item.competencyId}
      description={describe(item)}
      extra={
        <Tag color={competenceStatusColor(item.status)} fill="outline">
          {competenceStatusLabel(item.status)}
        </Tag>
      }
    >
      {item.competencyName}
    </List.Item>
  );

  return (
    <TabBody error={error} hasData={!!data} loading={loading} refetch={refetch}>
      <List className="mei-list" header="Required for your job" mode="card">
        {required.length === 0 ? (
          <List.Item className="workspaces-empty-item">Your job requires none</List.Item>
        ) : (
          required.map(row)
        )}
      </List>
      {others.length > 0 && (
        <List className="mei-list" header="Others you hold" mode="card">
          {others.map(row)}
        </List>
      )}
    </TabBody>
  );
};

const Training = () => {
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_TRAINING_SESSIONS, {
    fetchPolicy: 'cache-and-network',
  });
  const sessions = (data?.myTrainingSessions ?? []).filter(session => session != null);

  return (
    <TabBody error={error} hasData={!!data} loading={loading} refetch={refetch}>
      <List className="mei-list" mode="card">
        {sessions.length === 0 ? (
          <List.Item className="workspaces-empty-item">No training sessions</List.Item>
        ) : (
          sessions.map(session => {
            const outcome =
              session.status === 'completed'
                ? [trainingAttendanceLabel(session.attendance), trainingResultLabel(session.result)]
                    .filter(Boolean)
                    .join(', ')
                : trainingStatusLabel(session.status);
            return (
              <List.Item
                key={session._id}
                description={[
                  formatDateRange(session.scheduledOn, session.endsOn),
                  session.venue,
                  session.trainerName,
                  session.score != null ? `Score ${session.score}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                extra={
                  <Tag color={session.status === 'planned' ? 'primary' : 'default'} fill="outline">
                    {outcome || trainingStatusLabel(session.status)}
                  </Tag>
                }
              >
                {session.title}
              </List.Item>
            );
          })
        )}
      </List>
    </TabBody>
  );
};

const Appraisals = () => {
  const history = useHistory();
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_APPRAISALS, { fetchPolicy: 'cache-and-network' });
  const appraisals = (data?.myAppraisals ?? []).filter(appraisal => appraisal != null);

  return (
    <TabBody error={error} hasData={!!data} loading={loading} refetch={refetch}>
      <List className="mei-list" mode="card">
        {appraisals.length === 0 ? (
          <List.Item className="workspaces-empty-item">No appraisals yet</List.Item>
        ) : (
          appraisals.map(appraisal => (
            <List.Item
              key={appraisal._id}
              arrowIcon
              description={[
                appraisalTypeLabel(appraisal.type),
                formatDateRange(appraisal.periodFrom, appraisal.periodTo),
                appraisal.overallRating != null ? `Rating ${formatRating(appraisal.overallRating)}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
              extra={
                <Tag color={appraisalStatusColor(appraisal.status)} fill="outline">
                  {appraisal.status === 'reviewed' ? 'To acknowledge' : appraisalStatusLabel(appraisal.status)}
                </Tag>
              }
              onClick={() => appraisal._id && history.push(MyEmploymentInfoPaths.appraisal(appraisal._id))}
            >
              {appraisal.templateName}
            </List.Item>
          ))
        )}
      </List>
    </TabBody>
  );
};

/** My Employment Info → My development: competences, training sessions and appraisals. */
export const DevelopmentScreen = () => (
  <Page backTo={ModulePaths.myEmploymentInfo} title="My development">
    <Tabs defaultActiveKey="competences">
      <Tabs.Tab key="competences" title="Competences">
        <Competences />
      </Tabs.Tab>
      <Tabs.Tab key="training" title="Training">
        <Training />
      </Tabs.Tab>
      <Tabs.Tab key="appraisals" title="Appraisals">
        <Appraisals />
      </Tabs.Tab>
    </Tabs>
  </Page>
);
