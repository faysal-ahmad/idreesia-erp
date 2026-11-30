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

/** The jobs, for the job select. */
export const useJobs = () => {
  const { allJobs, allJobsLoading } = useAllJobs();
  const jobs = (allJobs ?? []).filter(
    (job): job is JobOption => !!job?._id
  );
  return { jobs, loading: allJobsLoading };
};

interface JobFieldProps {
  jobs: JobOption[];
  jobLabel?: string;
}

/** A required job select, as form field `jobId`. */
export const JobField = ({ jobs, jobLabel = 'Job' }: JobFieldProps) => (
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
    />
  </Form.Item>
);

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
