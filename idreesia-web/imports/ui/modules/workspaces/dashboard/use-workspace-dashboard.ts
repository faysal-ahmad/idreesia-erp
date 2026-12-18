import { useState } from 'react';
import dayjs from 'dayjs';
import { useQuery } from '@apollo/client/react';

import { Formats } from 'meteor/idreesia-common/constants';
import {
  CommitteeFeatureKeys,
  type CommitteeFeatureKey,
} from 'meteor/idreesia-common/constants/organization';
import { getNightStayDate } from 'meteor/idreesia-common/utilities/night-stay-date';

import {
  WORKSPACE_DASHBOARD,
  WORKSPACE_DASHBOARD_ACTION_ITEMS,
  WORKSPACE_DASHBOARD_ALERTS,
  WORKSPACE_DASHBOARD_MEETINGS,
  WORKSPACE_DASHBOARD_NIGHT_STAYS,
  WORKSPACE_DASHBOARD_POLLS,
  WORKSPACE_DASHBOARD_PROJECTS,
  WORKSPACE_DASHBOARD_UPDATES,
} from './gql';

const PANEL_SIZE = 5;
const UPDATES_SIZE = 8;

const FETCH_POLICY = 'cache-and-network' as const;

/**
 * Everything on a committee's dashboard. The figures come first, and say
 * which features the user can open; only those features' lists are loaded.
 * Each list is its own query, so one that fails doesn't take
 * the rest of the page with it.
 */
export const useWorkspaceDashboard = (committeeId: string) => {
  const summary = useQuery(WORKSPACE_DASHBOARD, {
    variables: { committeeId },
    fetchPolicy: FETCH_POLICY,
  });
  const figures = summary.data?.workspaceDashboard;
  const has = (feature: CommitteeFeatureKey) =>
    !!figures?.features?.includes(feature);

  // Fixed for the life of the page, like on the reports themselves.
  const [dates] = useState(() => ({
    today: dayjs().format(Formats.DATE_FORMAT),
    tonight: dayjs(getNightStayDate()).format(Formats.DATE_FORMAT),
  }));

  const listOptions = (feature: CommitteeFeatureKey) => ({
    variables: { committeeId, pageSize: PANEL_SIZE },
    skip: !has(feature),
    fetchPolicy: FETCH_POLICY,
  });

  const meetings = useQuery(
    WORKSPACE_DASHBOARD_MEETINGS,
    listOptions(CommitteeFeatureKeys.MEETINGS)
  );
  const actionItems = useQuery(
    WORKSPACE_DASHBOARD_ACTION_ITEMS,
    listOptions(CommitteeFeatureKeys.MEETINGS)
  );
  const projects = useQuery(
    WORKSPACE_DASHBOARD_PROJECTS,
    listOptions(CommitteeFeatureKeys.PROJECTS)
  );
  const polls = useQuery(
    WORKSPACE_DASHBOARD_POLLS,
    listOptions(CommitteeFeatureKeys.POLLS)
  );
  const updates = useQuery(WORKSPACE_DASHBOARD_UPDATES, {
    variables: { committeeId, limit: UPDATES_SIZE },
    skip: !figures?.features?.length,
    fetchPolicy: FETCH_POLICY,
  });
  const alerts = useQuery(WORKSPACE_DASHBOARD_ALERTS, {
    variables: { committeeId, date: dates.today },
    skip: !has(CommitteeFeatureKeys.MONITORING_ALERTS),
    fetchPolicy: FETCH_POLICY,
  });
  const nightStays = useQuery(WORKSPACE_DASHBOARD_NIGHT_STAYS, {
    variables: { committeeId, stayDate: dates.tonight },
    skip: !has(CommitteeFeatureKeys.NIGHT_STAY_REPORT),
    fetchPolicy: FETCH_POLICY,
  });

  // Reloads the lists on show. A list that fails shows its own error, so only
  // the figures failing makes this reject.
  const refresh = async () => {
    const lists: Array<[boolean, () => Promise<unknown>]> = [
      [has(CommitteeFeatureKeys.MEETINGS), meetings.refetch],
      [has(CommitteeFeatureKeys.MEETINGS), actionItems.refetch],
      [has(CommitteeFeatureKeys.PROJECTS), projects.refetch],
      [has(CommitteeFeatureKeys.POLLS), polls.refetch],
      [!!figures?.features?.length, updates.refetch],
      [has(CommitteeFeatureKeys.MONITORING_ALERTS), alerts.refetch],
      [has(CommitteeFeatureKeys.NIGHT_STAY_REPORT), nightStays.refetch],
    ];
    await Promise.all([
      summary.refetch(),
      Promise.allSettled(
        lists.filter(([shown]) => shown).map(([, refetch]) => refetch())
      ),
    ]);
  };

  return {
    figures,
    loading: summary.loading && !figures,
    error: summary.error,
    has,
    meetings,
    actionItems,
    projects,
    polls,
    updates,
    alerts,
    nightStays,
    refresh,
  };
};
