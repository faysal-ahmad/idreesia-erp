import React from 'react';
import { WarningOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

import {
  KarkunCompetenceStatusNames,
  KarkunCompetencyLevelNames,
  type KarkunCompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunDutyCompetenceWarningsQuery } from 'meteor/idreesia-common/types/client-operations';

type Warning = NonNullable<
  NonNullable<HrKarkunDutyCompetenceWarningsQuery['hrKarkunDutyCompetenceWarnings']>[number]
>;
export type CompetenceIssue = NonNullable<NonNullable<Warning['issues']>[number]>;

const describeIssue = (issue: CompetenceIssue) => {
  const name = issue.competency?.name ?? '';
  const status =
    KarkunCompetenceStatusNames[issue.status as KarkunCompetenceStatusValue] ?? issue.status;
  const required = issue.requiredLevel
    ? ` (needs ${KarkunCompetencyLevelNames[issue.requiredLevel] ?? issue.requiredLevel})`
    : '';
  return `${name}: ${status}${required}`;
};

/**
 * Shown next to a karkun on the duty roster when they don't meet a mandatory
 * competence the duty requires. Only a warning: it never stops planning.
 */
const CompetenceWarning = ({ issues }: { issues?: CompetenceIssue[] }) => {
  if (!issues || issues.length === 0) return null;
  return (
    <Tooltip
      title={
        <>
          <div>Unmet competences for this duty:</div>
          {issues.map(issue => (
            <div key={issue.competencyId ?? ''}>{describeIssue(issue)}</div>
          ))}
        </>
      }
    >
      <WarningOutlined className="duty-roster-competence-warning" aria-label="Unmet competences" />
    </Tooltip>
  );
};

export default CompetenceWarning;
