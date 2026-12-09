import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { ImageViewer, List, PullToRefresh, Tag } from 'antd-mobile';
import { UserOutline } from 'antd-mobile-icons';
import { ModulePaths } from 'meteor/idreesia-common/constants';
import { toDeviceUrl } from '/imports/startup/backend';

import { Page, PageEmpty, PageError, PageLoading } from '../../layout';
import { DetailFields } from './detail-fields';
import {
  employmentStatusColor,
  employmentStatusLabel,
  eventTypeLabel,
  exitReasonLabel,
  formatCalendarDate,
  formatTimings,
  formatWorkingDays,
} from './format';
import { MOBILE_MY_EMPLOYMENT_DETAILS } from './gql';

type EmploymentEvent = {
  eventType?: string | null;
  jobName?: string | null;
  fromJobName?: string | null;
  exitReason?: string | null;
};

/** What the event changed: the job joined or moved to, or why they left. */
const describeEvent = (event: EmploymentEvent) => {
  if (event.eventType === 'job-changed') {
    return [event.fromJobName, event.jobName].filter(Boolean).join(' → ');
  }
  if (event.eventType === 'exited') return exitReasonLabel(event.exitReason);
  return event.jobName ?? '';
};

/**
 * My Employment Info → Employment details: the employee's own job, dates and
 * employment history. Read-only; nothing about pay is shown.
 */
export const EmploymentDetailsFeature = () => {
  const [photoOpen, setPhotoOpen] = useState(false);
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_EMPLOYMENT_DETAILS, {
    fetchPolicy: 'cache-and-network',
  });
  const details = data?.myEmploymentDetails;
  const events = (data?.myEmploymentEvents ?? []).filter(event => event != null);

  let content;
  if (!data && loading) {
    content = <PageLoading />;
  } else if (!data && error) {
    content = <PageError error={error} onRetry={() => refetch()} />;
  } else if (!details) {
    content = (
      <PageEmpty
        description="Your account is not linked to a current employee."
        icon={<UserOutline />}
        title="No employment record"
      />
    );
  } else {
    const name = details.name ?? '';
    const imageUrl = toDeviceUrl(details.imageUrl ?? details.imageThumbnailUrl);
    const onProbation = details.employmentStatus === 'probation';

    content = (
      <PullToRefresh onRefresh={() => refetch().then(() => undefined, () => undefined)}>
        <section className="mei-summary">
          {imageUrl ? (
            <button
              aria-label="View photo"
              className="mei-photo"
              type="button"
              onClick={() => setPhotoOpen(true)}
            >
              <img alt={name} src={imageUrl} />
            </button>
          ) : (
            <div className="mei-photo mei-no-photo">
              <UserOutline />
            </div>
          )}
          <h2 className="mei-name">{name}</h2>
          {details.jobName && <p className="mei-subtitle">{details.jobName}</p>}
          {details.employmentStatus && (
            <Tag className="mei-status" color={employmentStatusColor(details.employmentStatus)} fill="outline">
              {employmentStatusLabel(details.employmentStatus)}
            </Tag>
          )}
        </section>
        {imageUrl && <ImageViewer image={imageUrl} visible={photoOpen} onClose={() => setPhotoOpen(false)} />}

        <DetailFields
          fields={[
            { label: 'Job', value: details.jobName },
            { label: 'Timings', value: formatTimings(details.jobStartTime, details.jobEndTime) },
            { label: 'Working days', value: formatWorkingDays(details.workingDays) },
            { label: 'Reports to', value: details.reportsToName },
            { label: 'Joining date', value: formatCalendarDate(details.employmentStartDate) },
            { label: 'Probation ends', value: onProbation && formatCalendarDate(details.probationEndDate) },
            { label: 'Confirmed on', value: formatCalendarDate(details.confirmationDate) },
          ]}
        />

        {events.length > 0 && (
          <List className="mei-list" header="Employment history" mode="card">
            {events.map(event => (
              <List.Item
                key={event._id}
                description={describeEvent(event)}
                extra={formatCalendarDate(event.effectiveDate)}
              >
                {eventTypeLabel(event.eventType)}
              </List.Item>
            ))}
          </List>
        )}
      </PullToRefresh>
    );
  }

  return (
    <Page backTo={ModulePaths.myEmploymentInfo} title="Employment details">
      {content}
    </Page>
  );
};
