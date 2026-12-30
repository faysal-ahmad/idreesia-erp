import React from 'react';
import { useMutation } from '@apollo/client/react';
import { Form, InputNumber } from 'antd';

import type {
  AdminHrKarkunsBaseOption,
  AdminHrKarkunsTransactionalOption,
} from 'meteor/idreesia-common/types/graphql';

import { ADD_HR_KARKUNS_BASE_DATA, ADD_HR_KARKUNS_TRANSACTIONAL_DATA } from './gql';
import SampleDataPage from './sample-data-page';
import SampleDataSection from './sample-data-section';

const BASE_OPTIONS = [
  { value: 'DUTIES', label: 'Duties & shifts', hint: 'MS duties with their shifts and duty locations' },
  { value: 'KARKUNS', label: 'Karkuns', hint: 'Karkuns of Multan, some under its mehfils' },
  { value: 'TEAMS', label: 'Teams', hint: 'Duty teams with members, assigned to shifts' },
  { value: 'QUALITY_SETUP', label: 'Quality setup', hint: 'Competencies, training courses, induction templates, audit checklists' },
  { value: 'DOCUMENTS', label: 'Documents', hint: 'Documents with revisions in each state, and their assignments' },
  { value: 'SOP_RULES', label: 'SOP rules', hint: 'SOP rules for the nightly checks' },
];

const TRANSACTIONAL_OPTIONS = [
  { value: 'DUTY_ATTENDANCE', label: 'Duty attendance', hint: 'Duty days with present, late and absent marks' },
  { value: 'TRAINING', label: 'Training sessions', hint: 'Completed, cancelled and upcoming sessions' },
  { value: 'COMPETENCES', label: 'Competences', hint: 'Competences recorded, some verified, some expiring' },
  { value: 'NCRS', label: 'Corrective actions', hint: 'NCRs in every status, with actions' },
  { value: 'AUDITS', label: 'Audits', hint: 'Planned, in progress and completed audits with findings' },
  { value: 'INDUCTIONS', label: 'Inductions & acknowledgements', hint: 'Inductions and document acknowledgements' },
  { value: 'SOP_FINDINGS', label: 'SOP findings', hint: 'Findings of the SOP rules' },
];

const HrKarkunsSampleDataPage = () => {
  const [addBase] = useMutation(ADD_HR_KARKUNS_BASE_DATA);
  const [addTransactional] = useMutation(ADD_HR_KARKUNS_TRANSACTIONAL_DATA);

  return (
    <SampleDataPage
      moduleName="HR - Karkuns"
      intro="Generate the karkuns first: HR - Employees, Stores and Purchasing name people from them."
      base={allowed => (
        <SampleDataSection
          allowed={allowed}
          options={BASE_OPTIONS}
          initialValues={{ karkunCount: 120 }}
          confirmTitle="Generate HR - Karkuns base data?"
          description="Base data is meant to be generated once. Teams need duties and karkuns, and documents and quality setup need duties. New karkuns get a stock photo (AI-made faces, not real people)."
          extraFields={
            <Form.Item name="karkunCount" label="Karkuns" rules={[{ required: true }]}>
              <InputNumber min={1} max={500} precision={0} />
            </Form.Item>
          }
          run={async values => {
            const { data } = await addBase({
              variables: {
                input: {
                  include: values.include as AdminHrKarkunsBaseOption[],
                  karkunCount: values.karkunCount as number,
                },
              },
            });
            return data?.addAdminHrKarkunsBaseData;
          }}
        />
      )}
      transactional={allowed => (
        <SampleDataSection
          allowed={allowed}
          withRange
          options={TRANSACTIONAL_OPTIONS}
          confirmTitle="Generate HR - Karkuns transactional data?"
          description="Activity for the karkuns, teams and setup already in the database, over the chosen dates. Run it as often as needed; attendance days that already exist are left alone."
          run={async (values, range) => {
            const { data } = await addTransactional({
              variables: {
                input: { ...range!, include: values.include as AdminHrKarkunsTransactionalOption[] },
              },
            });
            return data?.addAdminHrKarkunsTransactionalData;
          }}
        />
      )}
    />
  );
};

export default HrKarkunsSampleDataPage;
