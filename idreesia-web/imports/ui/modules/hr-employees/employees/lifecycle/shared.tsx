import React from 'react';
import { Form, InputNumber, Select } from 'antd';
import type { Dayjs } from 'dayjs';

import type { AllJobsQuery } from 'meteor/idreesia-common/types/client-operations';
import { useAllJobs } from '/imports/ui/modules/hr-employees/common/hooks';
import { useBenefitTypes } from '/imports/ui/modules/hr-employees/benefits';

export type JobOption = NonNullable<NonNullable<AllJobsQuery['allJobs']>[number]>;

export const modalFormLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

export const toDateVariable = (value: Dayjs | null | undefined) =>
  value ? value.startOf('day').toISOString() : null;

/** The jobs, and a lookup of each job's shifts. */
export const useJobsWithShifts = () => {
  const { allJobs, allJobsLoading } = useAllJobs();
  const jobs = (allJobs ?? []).filter(
    (job): job is JobOption => !!job?._id
  );
  const shiftsOfJob = (jobId?: string | null) =>
    (jobs.find(job => job._id === jobId)?.shifts ?? []).filter(
      shift => !!shift?._id
    );
  return { jobs, shiftsOfJob, loading: allJobsLoading };
};

interface JobAndShiftFieldsProps {
  jobs: JobOption[];
  shiftsOfJob: ReturnType<typeof useJobsWithShifts>['shiftsOfJob'];
  jobId?: string | null;
  jobLabel?: string;
  onJobChange?(): void;
}

/**
 * A job select and a shift select limited to that job's shifts. The shift is
 * optional and only shown when the job has shifts.
 */
export const JobAndShiftFields = ({
  jobs,
  shiftsOfJob,
  jobId,
  jobLabel = 'Job',
  onJobChange,
}: JobAndShiftFieldsProps) => {
  const shifts = shiftsOfJob(jobId);
  return (
    <>
      <Form.Item
        name="jobId"
        label={jobLabel}
        rules={[{ required: true, message: 'Please select a job.' }]}
        {...modalFormLayout}
      >
        <Select
          showSearch
          optionFilterProp="label"
          options={jobs.map(job => ({ value: job._id, label: job.name }))}
          onChange={onJobChange}
        />
      </Form.Item>
      {shifts.length > 0 ? (
        <Form.Item name="jobShiftId" label="Shift" {...modalFormLayout}>
          <Select
            allowClear
            placeholder="No shift"
            options={shifts.map(shift => ({
              value: shift?._id,
              label: shift?.name,
            }))}
          />
        </Form.Item>
      ) : null}
    </>
  );
};

interface PayFieldsProps {
  /** Benefits the employee already has; shown even if no longer active. */
  currentBenefitTypeIds?: string[];
}

/**
 * The monthly salary, and an amount for each benefit (0 for none), as form
 * fields `salary` and `benefits.<benefitTypeId>`.
 */
export const PayFields = ({ currentBenefitTypeIds = [] }: PayFieldsProps) => {
  const { benefitTypes } = useBenefitTypes();
  return (
    <>
      <Form.Item
        name="salary"
        label="Salary"
        rules={[{ required: true, message: 'Please enter the salary.' }]}
        {...modalFormLayout}
      >
        <InputNumber min={0} step={500} style={{ width: '100%' }} />
      </Form.Item>
      {benefitTypes
        .filter(type => type.isActive || currentBenefitTypeIds.includes(type._id))
        .map(type => (
          <Form.Item
            key={type._id}
            name={['benefits', type._id]}
            label={type.name}
            {...modalFormLayout}
          >
            <InputNumber min={0} step={500} style={{ width: '100%' }} />
          </Form.Item>
        ))}
    </>
  );
};
