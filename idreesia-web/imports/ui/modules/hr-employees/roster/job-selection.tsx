import React from 'react';
import dayjs from 'dayjs';
import { SyncOutlined } from '@ant-design/icons';
import { Button, DatePicker, Segmented, Select, Space, Spin } from 'antd';

import { useAllJobs } from '/imports/ui/modules/hr-employees/common/hooks';

export type RosterViewMode = 'days' | 'week';

export interface SelectedJob {
  _id: string;
  name: string;
}

interface Props {
  jobId: string;
  onJobIdChange: (jobId: string) => void;
  startDate: string;
  onStartDateChange: (value: string) => void;
  view: RosterViewMode;
  onViewChange: (view: RosterViewMode) => void;
  refreshing: boolean;
  onRefresh: (optionsRefresh: Promise<unknown>) => void;
  children: (job: SelectedJob | null) => React.ReactNode;
}

/** The job, start date and 3 days / week toolbar of the roster pages. */
const JobSelection = ({
  jobId,
  onJobIdChange,
  startDate,
  onStartDateChange,
  view,
  onViewChange,
  refreshing,
  onRefresh,
  children,
}: Props) => {
  const { allJobs, allJobsLoading, refetch } = useAllJobs();
  const jobs: SelectedJob[] = (allJobs ?? [])
    .flatMap(job => (job?._id && job.name ? [{ _id: job._id, name: job.name }] : []))
    .sort((left, right) => left.name.localeCompare(right.name));
  const selected = jobs.find(job => job._id === jobId) ?? null;

  if (allJobsLoading && !allJobs) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      <div className="duty-roster-selection">
        <div className="duty-roster-toolbar">
          <Space size={12}>
            <span className="duty-roster-select-label">Job</span>
            <Select
              className="duty-roster-location-select"
              placeholder="Select a job"
              showSearch
              optionFilterProp="label"
              value={selected?._id}
              options={jobs.map(job => ({ value: job._id, label: job.name }))}
              onChange={value => onJobIdChange(value ?? '')}
            />
          </Space>
          <Space size={12}>
            <DatePicker
              className="duty-roster-start-date"
              format="DD MMM, YYYY"
              allowClear={false}
              value={dayjs(startDate)}
              onChange={value => {
                if (value) onStartDateChange(value.format('YYYY-MM-DD'));
              }}
            />
            <Segmented
              value={view}
              options={[
                { label: '3 Days', value: 'days' },
                { label: 'Week', value: 'week' },
              ]}
              onChange={value => onViewChange(value === 'days' ? 'days' : 'week')}
            />
            <Button
              icon={<SyncOutlined />}
              title="Reload Data"
              loading={refreshing}
              onClick={() => onRefresh(refetch())}
            />
          </Space>
        </div>
      </div>
      {children(selected)}
    </>
  );
};

export default JobSelection;
