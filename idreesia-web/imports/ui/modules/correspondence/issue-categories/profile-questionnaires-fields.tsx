import React from 'react';
import { useQuery } from '@apollo/client/react';
import { Form, Select, type FormItemProps } from 'antd';

import { QuestionnaireType } from 'meteor/idreesia-common/constants/correspondence';

import { CORRESPONDENCE_QUESTIONNAIRES } from '../questionnaires/gql';

export interface ProfileQuestionnairesValues {
  ownIssueProfileId?: string | null;
  personWithIssueProfileId?: string | null;
  personReportingProfileId?: string | null;
}

/** For the API, where null clears one. */
export const profileQuestionnairesOf = (values: ProfileQuestionnairesValues) => ({
  ownIssueProfileId: values.ownIssueProfileId ?? null,
  personWithIssueProfileId: values.personWithIssueProfileId ?? null,
  personReportingProfileId: values.personReportingProfileId ?? null,
});

interface Props {
  layout: Pick<FormItemProps, 'labelCol' | 'wrapperCol'>;
  initialValues?: ProfileQuestionnairesValues;
}

/**
 * Which profile questionnaires are asked, in the form around it: about a person who calls
 * about their own issue, or about each of the two when it is someone else's.
 */
const ProfileQuestionnairesFields = ({ layout, initialValues }: Props) => {
  const { data, loading } = useQuery(CORRESPONDENCE_QUESTIONNAIRES, {
    fetchPolicy: 'cache-and-network',
  });
  const options = (data?.correspondenceQuestionnaires ?? [])
    .filter(item => item.type === QuestionnaireType.PROFILE)
    .map(item => ({
      value: item._id,
      label: item.isActive ? item.name : `${item.name} (inactive)`,
    }));

  const field = (name: keyof ProfileQuestionnairesValues, label: string) => (
    <Form.Item
      name={name}
      label={label}
      initialValue={initialValues?.[name] ?? undefined}
      {...layout}
    >
      <Select
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder="No profile questionnaire"
        loading={loading && !data}
        options={data ? options : []}
      />
    </Form.Item>
  );

  return (
    <>
      <h3 className="correspondence-category-heading">
        Profile questionnaire when a person reports their own issue
      </h3>
      {field('ownIssueProfileId', 'Person')}
      <h3 className="correspondence-category-heading">
        Profile questionnaires when a person reports an issue for someone else
      </h3>
      {field('personWithIssueProfileId', 'Person with Issue')}
      {field('personReportingProfileId', 'Person Reporting')}
    </>
  );
};

export default ProfileQuestionnairesFields;
