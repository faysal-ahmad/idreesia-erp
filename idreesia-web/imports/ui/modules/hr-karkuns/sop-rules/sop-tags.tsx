import React from 'react';
import { Tag } from 'antd';

import { KarkunNcrSeverityNames, type KarkunNcrSeverityValue } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  KarkunSopCheckParams,
  KarkunSopCheckTypeNames,
  KarkunSopRuleKind,
  KarkunSopRuleStatusNames,
  type KarkunSopCheckTypeValue,
  type KarkunSopRuleStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';

const STATUS_COLORS: Record<KarkunSopRuleStatusValue, string> = {
  draft: 'blue',
  approved: 'green',
  retired: 'default',
};

export const KarkunSopRuleStatusTag = ({ value }: { value?: string | null }) =>
  value ? (
    <Tag color={STATUS_COLORS[value as KarkunSopRuleStatusValue]}>
      {KarkunSopRuleStatusNames[value as KarkunSopRuleStatusValue] ?? value}
    </Tag>
  ) : null;

export interface RuleParams {
  dutyIds?: Array<string | null> | null;
  documentId?: string | null;
  courseId?: string | null;
  months?: number | null;
  days?: number | null;
  severity?: string | null;
}

export interface RuleLike {
  kind?: string | null;
  checkType?: string | null;
  params?: RuleParams | null;
  collection?: string | null;
}

export interface NameLookups {
  duties: Map<string, string>;
  courses: Map<string, string>;
  documents: Map<string, string>;
}

/** How a rule is checked, in a line: the check and its settings, or the query's collection. */
export function describeRuleCheck(rule: RuleLike, names: NameLookups) {
  if (rule.kind === KarkunSopRuleKind.QUERY) return `Data query on ${rule.collection ?? '?'}`;
  const params = rule.params ?? {};
  const parts: string[] = [];
  if (params.courseId) parts.push(names.courses.get(params.courseId) ?? 'a course');
  if (params.months) parts.push(`every ${params.months} months`);
  if (params.days) parts.push(`${params.days} days`);
  if (params.severity) parts.push(KarkunNcrSeverityNames[params.severity as KarkunNcrSeverityValue] ?? params.severity);
  if (params.documentId) parts.push(names.documents.get(params.documentId) ?? 'a document');
  const type = rule.checkType as KarkunSopCheckTypeValue;
  const duties = (params.dutyIds ?? []).filter(Boolean) as string[];
  if (KarkunSopCheckParams[type]?.includes('dutyIds')) {
    parts.push(duties.length ? duties.map(id => names.duties.get(id) ?? '?').join(', ') : 'all duties');
  }
  const name = KarkunSopCheckTypeNames[type] ?? rule.checkType ?? '?';
  return `${name}: ${parts.join(', ')}`;
}
