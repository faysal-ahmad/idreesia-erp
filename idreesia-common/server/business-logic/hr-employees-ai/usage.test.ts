import { describe, expect, it } from 'vitest';

import { HR_AI_DEFAULTS } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import { AiUsageLogs } from 'meteor/idreesia-common/server/collections/hr';

import { assertWithinBudget, costOf, getAiUsageSummary, logAiUsage } from './usage';

const settings = { ...HR_AI_DEFAULTS, monthlyBudgetUsd: 10, userMonthlyBudgetUsd: 2, budgetWarningPercent: 80 };
const usage = (inputTokens: number, outputTokens: number) => ({ inputTokens, outputTokens, reasoningTokens: 0 });

const spend = (userId: string, costUsd: number, createdAt = new Date()) =>
  AiUsageLogs.insertAsync({
    _id: `${userId}-${costUsd}-${createdAt.getTime()}-${Math.random()}`,
    userId,
    feature: 'assistant',
    model: 'm',
    inputTokens: 0,
    outputTokens: 0,
    reasoningTokens: 0,
    costUsd,
    latencyMs: 0,
    succeeded: true,
    queries: [],
    createdAt,
  });

describe('costOf', () => {
  it('prices input and output tokens per million', () => {
    const model = { id: 'm', name: 'M', inputPricePerMillion: 0.14, outputPricePerMillion: 0.28 };
    expect(costOf(usage(1_000_000, 500_000), model)).toBeCloseTo(0.28);
    expect(costOf(usage(1000, 1000), undefined)).toBe(0);
  });
});

describe('assertWithinBudget', () => {
  it('passes under budget with no warning', async () => {
    await spend('u1', 0.5);
    expect((await assertWithinBudget(settings, 'u1')).warning).toBeNull();
  });

  it('warns near the user budget and refuses once it is used up', async () => {
    await spend('u1', 1.7);
    expect((await assertWithinBudget(settings, 'u1')).warning).toMatch(/85%/);
    await spend('u1', 0.3);
    await expect(assertWithinBudget(settings, 'u1')).rejects.toMatchObject({
      extensions: { code: 'BUDGET_EXCEEDED' },
    });
    // Others are unaffected.
    await expect(assertWithinBudget(settings, 'u2')).resolves.toBeTruthy();
  });

  it('refuses everyone once the overall budget is used up', async () => {
    await spend('u3', 10);
    await expect(assertWithinBudget(settings, 'u1')).rejects.toThrow(/budget has been used up/);
  });

  it('ignores earlier months', async () => {
    await spend('u1', 50, new Date(2020, 0, 15));
    expect((await assertWithinBudget(settings, 'u1')).monthSpendUsd).toBe(0);
  });
});

describe('getAiUsageSummary', () => {
  it('sums one month by user and by feature', async () => {
    const now = new Date();
    await logAiUsage({ userId: 'u1', feature: 'assistant', model: 'm', usage: usage(10, 5), costUsd: 1, latencyMs: 1, succeeded: true });
    await logAiUsage({ userId: 'u2', feature: 'drafting', model: 'm', usage: usage(20, 5), costUsd: 2, latencyMs: 1, succeeded: true });
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const summary = await getAiUsageSummary(month);
    expect(summary.totalCostUsd).toBe(3);
    expect(summary.totalRequests).toBe(2);
    expect(summary.byUser.map(r => r.key)).toEqual(['u2', 'u1']);
    expect(summary.byFeature.find(r => r.key === 'assistant')?.inputTokens).toBe(10);
    await expect(getAiUsageSummary('2026-13')).rejects.toThrow(/YYYY-MM/);
    await expect(getAiUsageSummary('bad')).rejects.toThrow(/YYYY-MM/);
  });
});
