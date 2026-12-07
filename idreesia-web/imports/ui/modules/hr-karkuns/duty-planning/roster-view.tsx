import React, { useImperativeHandle, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type {
  DutyPlanDaysQuery,
  DutyPlanWeekQuery,
} from 'meteor/idreesia-common/types/client-operations';
import { PersonPickerDrawer } from '/imports/ui/modules/helpers/controls';
import { hrPickerKarkunSource } from '/imports/ui/modules/hr-karkuns/karkuns/gql';

import {
  DUTY_PLAN_DAYS,
  DUTY_PLAN_WEEK,
  HR_KARKUN_DUTY_COMPETENCE_WARNINGS,
  SET_DUTY_DAY_OVERRIDE,
} from './gql';
import { type CompetenceIssue } from './competence-warning';
import { useKarkunsAccess } from '../common/hooks';
import DutyRosterBoard from './roster-board';

export interface PlanDuty {
  _id: string;
  name: string;
}

export interface PlanLocation {
  _id: string;
  name: string;
}

interface Props {
  duty: PlanDuty;
  location: PlanLocation;
  startDate: string;
  dayCount: number;
  showImages: boolean;
}

export interface DutyRosterViewHandle {
  refresh: () => Promise<unknown>;
}

type WeekData = NonNullable<DutyPlanWeekQuery['dutyPlanWeek']>;
type WeekShift = NonNullable<NonNullable<WeekData['shifts']>[number]>;

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : '';

const idsOf = (rows: Array<string | null> | null | undefined) =>
  (rows ?? []).filter((id): id is string => !!id);

type DaysResult = NonNullable<DutyPlanDaysQuery['dutyPlanDays']>;
type DayCard = NonNullable<NonNullable<DaysResult['days']>[number]> & {
  date: string;
};

/** A duty location's roster for `dayCount` days from `startDate`. */
const DutyRosterView = React.forwardRef<DutyRosterViewHandle, Props>(
  ({ duty, location, startDate, dayCount, showImages }, ref) => {
    const { canManageKarkuns } = useKarkunsAccess();
    const [addingFor, setAddingFor] = useState<{
      shiftId: string;
      date: string;
    } | null>(null);

    const planKey = { dutyId: duty._id, locationId: location._id };
    const { data, loading, refetch } = useQuery(DUTY_PLAN_WEEK, {
      variables: planKey,
      fetchPolicy: 'cache-and-network',
    });
    const {
      data: daysData,
      loading: daysLoading,
      refetch: refetchDays,
    } = useQuery(DUTY_PLAN_DAYS, {
      variables: { ...planKey, startDate },
      fetchPolicy: 'cache-and-network',
      notifyOnNetworkStatusChange: true,
    });
    const [setDayOverride] = useMutation(SET_DUTY_DAY_OVERRIDE);

    const week = data?.dutyPlanWeek;
    const shifts = (week?.shifts ?? []).filter(
      (shift): shift is WeekShift & { _id: string; name: string } =>
        shift?._id != null && shift.name != null
    );

    const reportError = (error: unknown) => {
      const text = errorMessage(error);
      if (text) message.error(text, 5);
    };

    const daysView =
      daysData?.dutyPlanDays?.startDate === startDate
        ? daysData.dutyPlanDays
        : undefined;
    const assignmentDays = (daysView?.days ?? [])
      .filter((day): day is DayCard => !!day?.date)
      .slice(0, dayCount);

    // Karkuns shown on the roster, to warn about unmet duty competences.
    const shownKarkunIds = Array.from(
      new Set(
        assignmentDays.flatMap(day =>
          (day.slots ?? []).flatMap(slot => [
            ...(slot?.teamKarkuns ?? []).map(karkun => karkun?.karkunId),
            ...(slot?.addedKarkuns ?? []).map(karkun => karkun?.karkunId),
          ])
        )
      )
    )
      .filter((id): id is string => !!id)
      .sort();
    const { data: warningsData } = useQuery(HR_KARKUN_DUTY_COMPETENCE_WARNINGS, {
      variables: { dutyId: duty._id, karkunIds: shownKarkunIds },
      skip: shownKarkunIds.length === 0,
    });
    const competenceIssues = useMemo(() => {
      const issuesByKarkun = new Map<string, CompetenceIssue[]>();
      (warningsData?.hrKarkunDutyCompetenceWarnings ?? []).forEach(warning => {
        const issues = (warning?.issues ?? []).filter(
          (issue): issue is CompetenceIssue => !!issue
        );
        if (warning?.karkunId && issues.length > 0) {
          issuesByKarkun.set(warning.karkunId, issues);
        }
      });
      return issuesByKarkun;
    }, [warningsData]);

    const refresh = () => Promise.all([refetch(), refetchDays()]);
    useImperativeHandle(ref, () => ({ refresh }), [refetch, refetchDays]);

    const saveOverride = (
      shiftId: string,
      date: string,
      addedKarkunIds: string[],
      absentKarkunIds: string[]
    ) => {
      setDayOverride({
        variables: {
          ...planKey,
          shiftId,
          date,
          addedKarkunIds,
          absentKarkunIds,
        },
      })
        .then(() => refetchDays())
        .catch(reportError);
    };

    if (loading && !data) {
      return (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      );
    }

    return (
      <div className="duty-roster-page">
        <h3 className="duty-roster-range">
          {dayjs(startDate).format('DD MMM, YYYY')} –{' '}
          {dayjs(startDate).add(dayCount - 1, 'day').format('DD MMM, YYYY')}
        </h3>
        {shifts.length === 0 ? (
          <Alert
            type="info"
            showIcon
            message="This duty has no shifts yet. Add shifts on the duty before planning it."
          />
        ) : null}

        <DutyRosterBoard
          columns={dayCount}
          showImages={showImages}
          loading={daysLoading && !daysView}
          days={assignmentDays}
          competenceIssues={competenceIssues}
          canChange={canManageKarkuns}
          onAddKarkun={(shiftId, date) => setAddingFor({ shiftId, date })}
          onChangeOverride={saveOverride}
        />

        <PersonPickerDrawer
          title="Select a Karkun"
          open={addingFor != null}
          onClose={() => setAddingFor(null)}
          source={hrPickerKarkunSource}
          mode="single"
          addLabel="Select"
          onPick={karkun => {
            const shiftId = addingFor?.shiftId;
            const date = addingFor?.date;
            const karkunId = karkun._id;
            setAddingFor(null);
            if (!shiftId || !date || !karkunId) return;
            const slot = assignmentDays
              .find(item => item.date === date)
              ?.slots?.find(item => item?.shiftId === shiftId);
            const addedKarkunIds = idsOf(slot?.addedKarkunIds);
            const absentKarkunIds = idsOf(slot?.absentKarkunIds).filter(
              id => id !== karkunId
            );
            saveOverride(
              shiftId,
              date,
              addedKarkunIds.includes(karkunId)
                ? addedKarkunIds
                : [...addedKarkunIds, karkunId],
              absentKarkunIds
            );
          }}
        />
      </div>
    );
  }
);

export default DutyRosterView;
