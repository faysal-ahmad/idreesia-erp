import {
  BonusBasis,
  LoanStatus,
  LoanTransactionSource,
  LoanType,
} from 'meteor/idreesia-common/constants/hr/payments';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  Bonuses,
  BonusRuns,
  BonusTypes,
  Loans,
  LoanTransactions,
  LoanWriteOffs,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  LegacyLoanReasons,
  type LegacySalaryRow,
  orderLegacyRows,
  planPersonLoans,
} from './loan-migration-plan';

/*
 * Migration 11: indexes for loans and bonuses, the old salary-sheet loan
 * balances moved into loans and their ledger, and the default bonus types.
 */

interface UserRef {
  _id: string;
}

export async function ensurePaymentIndexes() {
  await Loans.rawCollection().createIndex({ personId: 1, status: 1 });
  await Loans.rawCollection().createIndex({ status: 1, createdAt: -1 });
  const transactions = LoanTransactions.rawCollection();
  await transactions.createIndex({ loanId: 1, month: 1 });
  await transactions.createIndex({ personId: 1, month: 1 });
  await transactions.createIndex({ salaryId: 1 });
  await LoanWriteOffs.rawCollection().createIndex({ loanId: 1 });
  await LoanWriteOffs.rawCollection().createIndex({ status: 1, createdAt: -1 });
  await BonusRuns.rawCollection().createIndex({ status: 1, salaryMonth: 1 });
  await Bonuses.rawCollection().createIndex({ runId: 1, personId: 1 }, { unique: true });
  await Bonuses.rawCollection().createIndex({ personId: 1 });
  await Bonuses.rawCollection().createIndex({ salaryId: 1 });
}

/** One salary row per person per month, from now on. */
export async function ensureUniqueSalaryRows() {
  try {
    await Salaries.rawCollection().createIndex(
      { karkunId: 1, month: 1 },
      { unique: true, name: 'karkunId_1_month_1_unique' }
    );
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Salary rows: could not add the one-row-per-person-per-month index.', error);
    await Salaries.rawCollection().createIndex({ karkunId: 1, month: 1 });
    return false;
  }
}

/** The first moment of a salary month, in Pakistan. */
const monthStart = (month: string) =>
  new Date(`${month.slice(3)}-${month.slice(0, 2)}-01T00:00:00+05:00`);

export interface LegacyLoanMigrationResult {
  people: number;
  loans: number;
  activeLoans: number;
  entries: number;
  breaks: number;
  emptyDuplicatesRemoved: number;
  fallbackPersonIds: string[];
  outstanding: number;
}

/**
 * Turns the running loan balances on old salary rows into loans and ledger
 * entries (see loan-migration-plan.ts). The rows' own loan figures are left
 * as they were, so old receipts reprint the same. Runs only once: it does
 * nothing if legacy loans already exist.
 */
export async function migrateLegacyLoans(user: UserRef): Promise<LegacyLoanMigrationResult> {
  const result: LegacyLoanMigrationResult = {
    people: 0,
    loans: 0,
    activeLoans: 0,
    entries: 0,
    breaks: 0,
    emptyDuplicatesRemoved: 0,
    fallbackPersonIds: [],
    outstanding: 0,
  };
  if (await Loans.findOneAsync({ isLegacy: true })) return result;

  const rows = (await Salaries.find(
    {},
    {
      fields: {
        karkunId: 1,
        month: 1,
        createdAt: 1,
        salary: 1,
        openingLoan: 1,
        newLoan: 1,
        loanDeduction: 1,
        closingLoan: 1,
        netPayment: 1,
      },
    }
  ).fetchAsync()) as (LegacySalaryRow & { karkunId: string })[];
  const byPerson = new Map<string, LegacySalaryRow[]>();
  for (const row of rows) {
    if (!row.month) continue;
    const list = byPerson.get(row.karkunId) ?? [];
    list.push(row);
    byPerson.set(row.karkunId, list);
  }

  // What the salary sheets say is owed: each person's latest closing loan.
  const expectedTotal =
    Math.round(
      [...byPerson.values()].reduce((sum, list) => {
        const ordered = orderLegacyRows(list).rows;
        return sum + Number(ordered[ordered.length - 1]?.closingLoan ?? 0);
      }, 0) * 100
    ) / 100;

  for (const [personId, personRows] of byPerson) {
    const plan = planPersonLoans(personRows);
    result.people++;
    result.breaks += plan.breaks;
    if (plan.fallback) result.fallbackPersonIds.push(personId);

    // One transaction per person: each person's history stands alone.
    await runInTransaction(async () => {
      if (plan.emptyDuplicateIds.length) {
        result.emptyDuplicatesRemoved += await Salaries.removeAsync({
          _id: { $in: plan.emptyDuplicateIds },
        });
      }
      const loanIds = new Map<number, string>();
      const date = new Date();
      for (const loan of plan.loans) {
        const given = monthStart(loan.month);
        const _id = await Loans.insertAsync({
          personId,
          loanType: LoanType.LOAN,
          amount: loan.amount,
          installmentAmount: loan.installmentAmount,
          startMonth: loan.startMonth,
          reason: LegacyLoanReasons[loan.kind],
          status: loan.status === 'settled' ? LoanStatus.SETTLED : LoanStatus.ACTIVE,
          approvedAt: given,
          disbursedOn: given,
          settledOn: loan.settledMonth ? monthStart(loan.settledMonth) : undefined,
          isLegacy: true,
          version: 1,
          createdAt: date,
          createdBy: user._id,
          updatedAt: date,
          updatedBy: user._id,
        });
        loanIds.set(loan.key, _id);
        result.loans++;
        if (loan.status === 'active') result.activeLoans++;
      }
      for (const entry of plan.entries) {
        await LoanTransactions.insertAsync({
          loanId: loanIds.get(entry.loanKey)!,
          personId,
          month: entry.month,
          date: monthStart(entry.month),
          amount: entry.amount,
          type: entry.type,
          source: entry.salaryId ? LoanTransactionSource.SALARY : LoanTransactionSource.MIGRATION,
          salaryId: entry.salaryId,
          remarks: entry.remarks,
          createdAt: date,
          createdBy: user._id,
        });
        result.entries++;
      }
      for (const [salaryId, lines] of Object.entries(plan.rowDeductions)) {
        await Salaries.updateAsync(salaryId, {
          $set: {
            loanDeductions: lines.map(line => ({
              loanId: loanIds.get(line.loanKey)!,
              amount: line.amount,
            })),
          },
        });
      }
    });
    result.outstanding = Math.round((result.outstanding + plan.outstanding) * 100) / 100;
  }

  if (result.outstanding !== expectedTotal) {
    throw new Error(
      `Loan migration: the loans add up to ${result.outstanding}, but the salary sheets say ${expectedTotal}.`
    );
  }
  return result;
}

const DEFAULT_BONUS_TYPES = ['Eid ul Fitr', 'Eid ul Adha'];

/** Seeds the Eid bonus types at one month's salary. Existing names are kept. */
export async function seedDefaultBonusTypes(user: UserRef) {
  const date = new Date();
  for (const name of DEFAULT_BONUS_TYPES) {
    if (await BonusTypes.findOneAsync({ name })) continue;
    await BonusTypes.insertAsync({
      name,
      defaultBasis: BonusBasis.SALARY_MULTIPLE,
      defaultValue: 1,
      isActive: true,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
  }
}
