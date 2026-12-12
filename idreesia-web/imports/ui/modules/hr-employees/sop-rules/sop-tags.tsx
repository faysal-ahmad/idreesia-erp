import React from 'react';
import { Tag } from 'antd';

import { NcrSeverityNames, type NcrSeverityValue } from 'meteor/idreesia-common/constants/hr/qms';
import {
  SopCheckParams,
  SopCheckTypeNames,
  SopRuleKind,
  SopRuleStatusNames,
  type SopCheckTypeValue,
  type SopRuleStatusValue,
} from 'meteor/idreesia-common/constants/hr/sop-rules';

const STATUS_COLORS: Record<SopRuleStatusValue, string> = {
  draft: 'blue',
  approved: 'green',
  retired: 'default',
};

export const SopRuleStatusTag = ({ value }: { value?: string | null }) =>
  value ? (
    <Tag color={STATUS_COLORS[value as SopRuleStatusValue]}>
      {SopRuleStatusNames[value as SopRuleStatusValue] ?? value}
    </Tag>
  ) : null;

export interface RuleParams {
  jobIds?: Array<string | null> | null;
  documentId?: string | null;
  courseId?: string | null;
  months?: number | null;
  days?: number | null;
  withinDays?: number | null;
  severity?: string | null;
}

export interface RuleLike {
  kind?: string | null;
  checkType?: string | null;
  params?: RuleParams | null;
  collection?: string | null;
}

export interface NameLookups {
  jobs: Map<string, string>;
  courses: Map<string, string>;
  documents: Map<string, string>;
}

/** How a rule is checked, in a line: the check and its settings, or the query's collection. */
export function describeRuleCheck(rule: RuleLike, names: NameLookups) {
  if (rule.kind === SopRuleKind.QUERY) return `Data query on ${rule.collection ?? '?'}`;
  const params = rule.params ?? {};
  const parts: string[] = [];
  if (params.courseId) parts.push(names.courses.get(params.courseId) ?? 'a course');
  if (params.months) parts.push(`every ${params.months} months`);
  if (params.days) parts.push(`${params.days} days`);
  if (params.withinDays !== null && params.withinDays !== undefined) {
    parts.push(params.withinDays ? `within ${params.withinDays} days` : 'after it ends');
  }
  if (params.severity) parts.push(NcrSeverityNames[params.severity as NcrSeverityValue] ?? params.severity);
  if (params.documentId) parts.push(names.documents.get(params.documentId) ?? 'a document');
  const type = rule.checkType as SopCheckTypeValue;
  const jobs = (params.jobIds ?? []).filter(Boolean) as string[];
  if (SopCheckParams[type]?.includes('jobIds')) {
    parts.push(jobs.length ? jobs.map(id => names.jobs.get(id) ?? '?').join(', ') : 'all jobs');
  }
  const name = SopCheckTypeNames[type] ?? rule.checkType ?? '?';
  return `${name}: ${parts.join(', ')}`;
}
