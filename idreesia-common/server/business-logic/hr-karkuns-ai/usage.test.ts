import { describe, expect, it } from 'vitest';

import { HR_AI_DEFAULTS } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import { AiUsageLogs } from 'meteor/idreesia-common/server/collections/hr';

import { assertWithinBudget, costOf, logAiUsage } from './usage';

const settings = { ...HR_AI_DEFAULTS, monthlyBudgetUsd: 10, userMonthlyBudgetUsd: 2, budgetWarningPercent: 80 };
const usage = (inputTokens: number, outputTokens: number) => ({ inputTokens, outputTokens, reasoningTokens: 0 });

const spend = (userId: string, costUsd: number, feature = 'karkun-assistant', createdAt = new Date()) =>
  AiUsageLogs.insertAsync({
    _id: `${userId}-${costUsd}-${createdAt.getTime()}-${Math.random()}`,
    userId,
    feature,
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

  it('counts HR - Employees spend too: the budget is shared', async () => {
    await spend('u1', 1, 'assistant');
    await spend('u1', 0.7);
    expect((await assertWithinBudget(settings, 'u1')).warning).toMatch(/85%/);
    await spend('u1', 0.3, 'drafting');
    await expect(assertWithinBudget(settings, 'u1')).rejects.toMatchObject({
      extensions: { code: 'BUDGET_EXCEEDED' },
    });
    // Others are unaffected.
    await expect(assertWithinBudget(settings, 'u2')).resolves.toBeTruthy();
  });

  it('refuses everyone once the overall budget is used up', async () => {
    await spend('u3', 10, 'assistant');
    await expect(assertWithinBudget(settings, 'u1')).rejects.toThrow(/budget has been used up/);
  });

  it('ignores earlier months', async () => {
    await spend('u1', 50, 'karkun-assistant', new Date(2020, 0, 15));
    expect((await assertWithinBudget(settings, 'u1')).monthSpendUsd).toBe(0);
  });
});

describe('logAiUsage', () => {
  it('writes to the shared usage log', async () => {
    await logAiUsage({ userId: 'u1', feature: 'karkun-drafting', model: 'm', usage: usage(10, 5), costUsd: 1, latencyMs: 1, succeeded: true });
    expect(await AiUsageLogs.findOneAsync({ userId: 'u1' })).toMatchObject({ feature: 'karkun-drafting', inputTokens: 10 });
  });
});
