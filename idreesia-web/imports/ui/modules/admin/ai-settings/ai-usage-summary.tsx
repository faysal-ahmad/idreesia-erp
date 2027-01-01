import React, { useMemo, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@apollo/client/react';
import { DatePicker, Space, Spin, Statistic, Table } from 'antd';

import { CorrespondenceAiFeatureNames } from 'meteor/idreesia-common/constants/correspondence/ai';
import { HrAiFeatureNames } from 'meteor/idreesia-common/constants/hr/ai';
import { HrKarkunAiFeatureNames } from 'meteor/idreesia-common/constants/hr/karkun-ai';
import { SecurityAiFeatureNames } from 'meteor/idreesia-common/constants/security/ai';
import type { HrAiUsageSummaryQuery } from 'meteor/idreesia-common/types/client-operations';

import { HR_AI_USAGE_SUMMARY, HR_AI_USAGE_USER_NAMES } from './gql';

// The modules share one usage log, budget and spend.
const FEATURE_NAMES: Record<string, string> = {
  ...HrAiFeatureNames,
  ...HrKarkunAiFeatureNames,
  ...CorrespondenceAiFeatureNames,
  ...SecurityAiFeatureNames,
};

type Summary = NonNullable<HrAiUsageSummaryQuery['hrAiUsageSummary']>;
type Row = NonNullable<NonNullable<Summary['byUser']>[number]>;

export const formatUsd = (value?: number | null) => {
  const amount = value ?? 0;
  return `$${amount < 1 && amount > 0 ? amount.toFixed(4) : amount.toFixed(2)}`;
};

const formatTokens = (value?: number | null) => (value ?? 0).toLocaleString();

const columns = (keyTitle: string, keyLabel: (key: string) => string) => [
  { title: keyTitle, dataIndex: 'key', key: 'key', render: (key: string) => keyLabel(key) },
  { title: 'Requests', dataIndex: 'requests', key: 'requests', width: 100 },
  {
    title: 'Tokens in / out',
    key: 'tokens',
    width: 180,
    render: (row: Row) => `${formatTokens(row.inputTokens)} / ${formatTokens(row.outputTokens)}`,
  },
  { title: 'Cost', dataIndex: 'costUsd', key: 'costUsd', width: 110, render: formatUsd },
];

/** AI spend in one month, by user and by feature (from the usage log). */
const AiUsageSummary = () => {
  const [month, setMonth] = useState<Dayjs>(dayjs());
  const { data, loading } = useQuery(HR_AI_USAGE_SUMMARY, {
    variables: { month: month.format('YYYY-MM') },
    fetchPolicy: 'network-only',
  });
  const summary = data?.hrAiUsageSummary;
  const byUser = (summary?.byUser ?? []).filter(Boolean) as Row[];
  const byFeature = (summary?.byFeature ?? []).filter(Boolean) as Row[];
  const userIds = byUser.map(row => row.key as string);
  const { data: namesData } = useQuery(HR_AI_USAGE_USER_NAMES, {
    variables: { ids: userIds },
    skip: userIds.length === 0,
  });
  const userName = useMemo(() => {
    const names = new Map<string, string>();
    userIds.forEach((id, index) => names.set(id, namesData?.userNames?.[index] ?? id));
    return (id: string) => names.get(id) ?? id;
  }, [userIds, namesData]);

  return (
    <div className="ai-settings-usage">
      <Space size={32} align="end" wrap>
        <DatePicker
          picker="month"
          value={month}
          allowClear={false}
          onChange={value => value && setMonth(value)}
        />
        <Statistic title="Spend" value={formatUsd(summary?.totalCostUsd)} />
        <Statistic title="Requests" value={summary?.totalRequests ?? 0} />
      </Space>
      {loading ? (
        <div className="ai-settings-spin">
          <Spin />
        </div>
      ) : (
        <>
          <Table
            className="list-table"
            size="middle"
            bordered
            tableLayout="fixed"
            rowKey="key"
            pagination={false}
            dataSource={byFeature}
            columns={columns('Feature', key => FEATURE_NAMES[key] ?? key)}
            locale={{ emptyText: 'No AI requests this month' }}
          />
          <Table
            className="list-table"
            size="middle"
            bordered
            tableLayout="fixed"
            rowKey="key"
            pagination={false}
            dataSource={byUser}
            columns={columns('User', userName)}
            locale={{ emptyText: 'No AI requests this month' }}
          />
        </>
      )}
    </div>
  );
};

export default AiUsageSummary;
