import { Random } from 'meteor/random';

import type { HrAiModel, HrAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import type { LlmUsage } from 'meteor/idreesia-common/server/ai/llm-client';
import { AiUsageLogs, type AiQueryLogEntry } from 'meteor/idreesia-common/server/collections/hr';

import { aiError } from './errors';

/**
 * Token metering and budgets. Every AI request writes one ai-usage-logs record,
 * costed from the AI settings' price table (DO doesn't return a cost). The
 * monthly budgets are checked against those records before each request.
 */

export function costOf(usage: LlmUsage, model: HrAiModel | undefined) {
  if (!model) return 0;
  return (
    (usage.inputTokens * model.inputPricePerMillion + usage.outputTokens * model.outputPricePerMillion) /
    1_000_000
  );
}

export const findModel = (settings: HrAiSettings, modelId: string) =>
  settings.models.find(model => model.id === modelId);

export const startOfMonth = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), 1);

async function spendSince(since: Date, userId?: string) {
  const [row] = await AiUsageLogs.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: since }, ...(userId ? { userId } : {}) } },
    { $group: { _id: null, total: { $sum: '$costUsd' } } },
  ]);
  return row?.total ?? 0;
}

export interface BudgetStatus {
  monthSpendUsd: number;
  userMonthSpendUsd: number;
  /** Set when either budget has passed its warning threshold. */
  warning: string | null;
}

/** Throws BUDGET_EXCEEDED when this month's spend, overall or the user's, has reached its budget. */
export async function assertWithinBudget(settings: HrAiSettings, userId: string): Promise<BudgetStatus> {
  const since = startOfMonth();
  const [monthSpendUsd, userMonthSpendUsd] = await Promise.all([
    spendSince(since),
    spendSince(since, userId),
  ]);
  if (monthSpendUsd >= settings.monthlyBudgetUsd) {
    throw aiError(
      "This month's AI budget has been used up. An administrator can raise it in the AI settings.",
      'BUDGET_EXCEEDED'
    );
  }
  if (userMonthSpendUsd >= settings.userMonthlyBudgetUsd) {
    throw aiError(
      'You have used your AI budget for this month. An administrator can raise it in the AI settings.',
      'BUDGET_EXCEEDED'
    );
  }
  const threshold = settings.budgetWarningPercent / 100;
  let warning: string | null = null;
  if (userMonthSpendUsd >= settings.userMonthlyBudgetUsd * threshold) {
    warning = `You have used ${Math.round((userMonthSpendUsd / settings.userMonthlyBudgetUsd) * 100)}% of your AI budget for this month.`;
  } else if (monthSpendUsd >= settings.monthlyBudgetUsd * threshold) {
    warning = `${Math.round((monthSpendUsd / settings.monthlyBudgetUsd) * 100)}% of this month's AI budget has been used.`;
  }
  return { monthSpendUsd, userMonthSpendUsd, warning };
}

export interface UsageRecord {
  userId: string;
  feature: string;
  model: string;
  usage: LlmUsage;
  costUsd: number;
  latencyMs: number;
  conversationId?: string;
  succeeded: boolean;
  error?: string;
  queries?: AiQueryLogEntry[];
}

export async function logAiUsage(record: UsageRecord) {
  await AiUsageLogs.insertAsync({
    _id: Random.id(),
    userId: record.userId,
    feature: record.feature,
    model: record.model,
    inputTokens: record.usage.inputTokens,
    outputTokens: record.usage.outputTokens,
    reasoningTokens: record.usage.reasoningTokens,
    costUsd: record.costUsd,
    latencyMs: record.latencyMs,
    conversationId: record.conversationId,
    succeeded: record.succeeded,
    error: record.error,
    queries: record.queries ?? [],
    createdAt: new Date(),
  });
}

export interface UsageSummaryRow {
  key: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

export interface UsageSummary {
  month: string;
  totalCostUsd: number;
  totalRequests: number;
  byUser: UsageSummaryRow[];
  byFeature: UsageSummaryRow[];
}

/** Spend in one calendar month ("YYYY-MM"), by user and by feature, for the AI settings page. */
export async function getAiUsageSummary(month: string): Promise<UsageSummary> {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);
  if (!match) throw aiError('month must be in the format YYYY-MM.', 'BAD_USER_INPUT');
  const from = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  const to = new Date(Number(match[1]), Number(match[2]), 1);
  const group = (key: string) => [
    { $match: { createdAt: { $gte: from, $lt: to } } },
    {
      $group: {
        _id: `$${key}`,
        requests: { $sum: 1 },
        inputTokens: { $sum: '$inputTokens' },
        outputTokens: { $sum: '$outputTokens' },
        costUsd: { $sum: '$costUsd' },
      },
    },
    { $sort: { costUsd: -1 } },
  ];
  type Row = Omit<UsageSummaryRow, 'key'> & { _id: string };
  const toRows = (rows: Row[]) => rows.map(({ _id, ...rest }) => ({ key: _id, ...rest }));
  const [byUser, byFeature] = await Promise.all([
    AiUsageLogs.aggregate<Row>(group('userId')),
    AiUsageLogs.aggregate<Row>(group('feature')),
  ]);
  return {
    month,
    totalCostUsd: byFeature.reduce((sum, row) => sum + row.costUsd, 0),
    totalRequests: byFeature.reduce((sum, row) => sum + row.requests, 0),
    byUser: toRows(byUser),
    byFeature: toRows(byFeature),
  };
}
