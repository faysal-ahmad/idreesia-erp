import React from 'react';
import { useHistory, useLocation } from 'react-router';
import { parse } from 'query-string';
import { Tabs } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { QuestionnaireType } from 'meteor/idreesia-common/constants/correspondence';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import QuestionnairesTable from './questionnaires-table';

/** Setup → Questionnaires: questions to ask, in a tab for each type. */
const QuestionnairesList = () => {
  useBreadcrumbs([ModuleNames.correspondence, 'Setup', 'Questionnaires']);
  const history = useHistory();
  const location = useLocation();
  const tab =
    parse(location.search)['default-active-tab'] === QuestionnaireType.ISSUE
      ? QuestionnaireType.ISSUE
      : QuestionnaireType.PROFILE;

  return (
    <Tabs
      activeKey={tab}
      onChange={key => history.replace(`${location.pathname}?default-active-tab=${key}`)}
      destroyOnHidden
      items={[
        {
          key: QuestionnaireType.PROFILE,
          label: 'Profile Questionnaires',
          children: <QuestionnairesTable type={QuestionnaireType.PROFILE} />,
        },
        {
          key: QuestionnaireType.ISSUE,
          label: 'Issue Questionnaires',
          children: <QuestionnairesTable type={QuestionnaireType.ISSUE} />,
        },
      ]}
    />
  );
};

export default QuestionnairesList;
