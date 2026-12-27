import React from 'react';
import { useMutation } from '@apollo/client/react';
import { Form, InputNumber } from 'antd';

import type {
  AdminHrEmployeesBaseOption,
  AdminHrEmployeesTransactionalOption,
} from 'meteor/idreesia-common/types/graphql';

import { ADD_HR_EMPLOYEES_BASE_DATA, ADD_HR_EMPLOYEES_TRANSACTIONAL_DATA } from './gql';
import SampleDataPage from './sample-data-page';
import SampleDataSection from './sample-data-section';

const BASE_OPTIONS = [
  { value: 'SETUP', label: 'Setup', hint: 'Jobs, leave types, bonus types and benefit types' },
  { value: 'EMPLOYEES', label: 'Employees', hint: 'New karkuns hired over the past 3 years, some confirmed, some exited' },
  { value: 'QUALITY_SETUP', label: 'Quality setup', hint: 'Competencies, training courses, induction, appraisal and audit templates' },
  { value: 'DOCUMENTS', label: 'Documents', hint: 'Documents with revisions in each state, and their assignments' },
  { value: 'SOP_RULES', label: 'SOP rules', hint: 'SOP rules for the nightly checks' },
];

const TRANSACTIONAL_OPTIONS = [
  { value: 'ATTENDANCE', label: 'Attendance', hint: 'Roster days with present, late and absent marks' },
  { value: 'LEAVES', label: 'Leaves', hint: 'Leave requests in every status, and adjustments' },
  { value: 'SALARIES', label: 'Salaries', hint: 'Salary sheets for each month of the dates' },
  { value: 'LOANS', label: 'Loans', hint: 'Loans in every status, repayments and write-offs' },
  { value: 'BONUSES', label: 'Bonuses', hint: 'Bonus runs in every status' },
  { value: 'TRAINING', label: 'Training & competences', hint: 'Sessions with attendees and effectiveness; competences' },
  { value: 'APPRAISALS', label: 'Appraisals', hint: 'Appraisals in every status, including probation reviews' },
  { value: 'NCRS', label: 'Corrective & disciplinary', hint: 'NCRs with actions, and disciplinary actions' },
  { value: 'AUDITS', label: 'Audits', hint: 'Planned, in progress and completed audits with findings' },
  { value: 'INDUCTIONS', label: 'Inductions & acknowledgements', hint: 'Induction progress and document acknowledgements' },
  { value: 'SOP_FINDINGS', label: 'SOP findings', hint: 'Findings of the SOP rules' },
];

const HrEmployeesSampleDataPage = () => {
  const [addBase] = useMutation(ADD_HR_EMPLOYEES_BASE_DATA);
  const [addTransactional] = useMutation(ADD_HR_EMPLOYEES_TRANSACTIONAL_DATA);

  return (
    <SampleDataPage
      moduleName="HR - Employees"
      intro="Employees are karkuns of Multan who were hired. Generate HR - Karkuns base data first, so Multan's setup is in place."
      base={allowed => (
        <SampleDataSection
          allowed={allowed}
          options={BASE_OPTIONS}
          initialValues={{ employeeCount: 40 }}
          confirmTitle="Generate HR - Employees base data?"
          description="Base data is meant to be generated once. Employees need jobs, so generate the setup with them or before them. New employees get a stock photo (AI-made faces, not real people)."
          extraFields={
            <Form.Item name="employeeCount" label="Employees" rules={[{ required: true }]}>
              <InputNumber min={1} max={200} precision={0} />
            </Form.Item>
          }
          run={async values => {
            const { data } = await addBase({
              variables: {
                input: {
                  include: values.include as AdminHrEmployeesBaseOption[],
                  employeeCount: values.employeeCount as number,
                },
              },
            });
            return data?.addAdminHrEmployeesBaseData;
          }}
        />
      )}
      transactional={allowed => (
        <SampleDataSection
          allowed={allowed}
          withRange
          options={TRANSACTIONAL_OPTIONS}
          confirmTitle="Generate HR - Employees transactional data?"
          description="Activity for the employees and setup already in the database, over the chosen dates. Run it as often as needed; attendance days and salary months that already exist are left alone."
          run={async (values, range) => {
            const { data } = await addTransactional({
              variables: {
                input: { ...range!, include: values.include as AdminHrEmployeesTransactionalOption[] },
              },
            });
            return data?.addAdminHrEmployeesTransactionalData;
          }}
        />
      )}
    />
  );
};

export default HrEmployeesSampleDataPage;
