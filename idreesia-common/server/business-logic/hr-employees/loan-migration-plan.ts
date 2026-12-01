/*
 * Works out, from a person's old salary rows, the loans and ledger entries
 * that replace the running loan balance kept on those rows. Pure: no
 * database access, so it can be tested on its own and dry-run on real data.
 *
 * The rows only hold a balance, so loans are reconstructed:
 * - a balance on the first row is a loan from before the ERP;
 * - each newLoan is a loan given that month;
 * - a balance that jumps up between months is an unrecorded loan, and one
 *   that drops is an adjustment against the oldest open loans;
 * - each loanDeduction repays the oldest open loans first.
 * If the result doesn't end at the person's last closing balance, the
 * person falls back to one loan for that balance.
 */

export interface LegacySalaryRow {
  _id: string;
  month: string;
  createdAt?: Date | null;
  salary?: number | null;
  openingLoan?: number | null;
  newLoan?: number | null;
  loanDeduction?: number | null;
  closingLoan?: number | null;
  netPayment?: number | null;
}

export type LegacyLoanKind = 'opening-balance' | 'new-loan' | 'unrecorded' | 'carried-over';

export const LegacyLoanReasons: Record<LegacyLoanKind, string> = {
  'opening-balance': 'Opening balance (before ERP)',
  'new-loan': 'Loan (from salary sheets)',
  unrecorded: 'Unrecorded loan (balance adjusted)',
  'carried-over': 'Balance carried over',
};

export interface PlannedLoan {
  key: number;
  kind: LegacyLoanKind;
  amount: number;
  month: string;
  installmentAmount: number;
  startMonth?: string;
  status: 'active' | 'settled';
  settledMonth?: string;
}

export interface PlannedEntry {
  loanKey: number;
  month: string;
  type: 'disbursement' | 'repayment' | 'adjustment';
  // Signed for adjustments, positive otherwise.
  amount: number;
  salaryId?: string;
  remarks?: string;
}

export interface PersonLoanPlan {
  loans: PlannedLoan[];
  entries: PlannedEntry[];
  // The loanDeductions each salary row gets, by row id (loan keys).
  rowDeductions: Record<string, { loanKey: number; amount: number }[]>;
  // Duplicate rows that are all zero, to delete.
  emptyDuplicateIds: string[];
  breaks: number;
  fallback: boolean;
  fallbackReason?: string;
  outstanding: number;
}

const round = (value: number) => Math.round(value * 100) / 100;
const num = (value?: number | null) => Number(value ?? 0) || 0;

export const monthIndex = (month: string) =>
  Number(month.slice(3)) * 12 + Number(month.slice(0, 2)) - 1;

const monthFromIndex = (index: number) =>
  `${String((index % 12) + 1).padStart(2, '0')}-${Math.floor(index / 12)}`;

const isEmptyRow = (row: LegacySalaryRow) =>
  !num(row.salary) &&
  !num(row.openingLoan) &&
  !num(row.newLoan) &&
  !num(row.loanDeduction) &&
  !num(row.closingLoan) &&
  !num(row.netPayment);

/** Orders rows by month and drops all-zero duplicates of a month. */
export function orderLegacyRows(rows: LegacySalaryRow[]) {
  const sorted = [...rows].sort(
    (a, b) =>
      monthIndex(a.month) - monthIndex(b.month) ||
      new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime()
  );
  const emptyDuplicateIds: string[] = [];
  const kept: LegacySalaryRow[] = [];
  for (const row of sorted) {
    const sameMonth = sorted.filter(other => other.month === row.month);
    if (sameMonth.length > 1 && isEmptyRow(row) && sameMonth.some(other => !isEmptyRow(other))) {
      emptyDuplicateIds.push(row._id);
    } else {
      kept.push(row);
    }
  }
  return { rows: kept, emptyDuplicateIds };
}

function fallbackPlan(
  rows: LegacySalaryRow[],
  emptyDuplicateIds: string[],
  breaks: number,
  reason: string
): PersonLoanPlan {
  const last = rows[rows.length - 1];
  const balance = round(num(last?.closingLoan));
  const loans: PlannedLoan[] = [];
  const entries: PlannedEntry[] = [];
  if (balance > 0) {
    const deduction = round(num(last.loanDeduction));
    loans.push({
      key: 0,
      kind: 'carried-over',
      amount: balance,
      month: last.month,
      installmentAmount: deduction,
      startMonth: monthFromIndex(monthIndex(last.month) + 1),
      status: 'active',
    });
    entries.push({ loanKey: 0, month: last.month, type: 'disbursement', amount: balance });
  }
  return {
    loans,
    entries,
    rowDeductions: {},
    emptyDuplicateIds,
    breaks,
    fallback: true,
    fallbackReason: reason,
    outstanding: balance,
  };
}

/** The plan for one person, from all their salary rows. */
export function planPersonLoans(allRows: LegacySalaryRow[]): PersonLoanPlan {
  const { rows, emptyDuplicateIds } = orderLegacyRows(allRows);
  const loans: (PlannedLoan & { remaining: number; lastDeduction: number })[] = [];
  const entries: PlannedEntry[] = [];
  const rowDeductions: PersonLoanPlan['rowDeductions'] = {};
  let breaks = 0;
  let previousClosing: number | null = null;
  let previousMonth = '';

  const open = () => loans.filter(loan => loan.remaining > 0);
  const total = () => round(loans.reduce((sum, loan) => sum + loan.remaining, 0));
  const lend = (kind: LegacyLoanKind, amount: number, month: string) => {
    const key = loans.length;
    loans.push({
      key,
      kind,
      amount,
      month,
      installmentAmount: 0,
      status: 'active',
      remaining: amount,
      lastDeduction: 0,
    });
    entries.push({ loanKey: key, month, type: 'disbursement', amount });
  };
  // Takes an amount off the oldest open loans first.
  const takeOff = (amount: number, apply: (loanKey: number, part: number) => void) => {
    let left = amount;
    for (const loan of open()) {
      if (left <= 0) break;
      const part = round(Math.min(loan.remaining, left));
      loan.remaining = round(loan.remaining - part);
      left = round(left - part);
      apply(loan.key, part);
    }
    return left;
  };

  for (const row of rows) {
    const opening = round(num(row.openingLoan));
    if (previousClosing === null) {
      if (opening > 0) lend('opening-balance', opening, row.month);
    } else if (opening !== previousClosing) {
      breaks++;
      const difference = round(opening - previousClosing);
      if (difference > 0) {
        lend('unrecorded', difference, row.month);
      } else {
        const remarks = `Balance changed from ${previousClosing} (${previousMonth}) to ${opening} (${row.month}) on the salary sheet.`;
        const left = takeOff(-difference, (loanKey, part) =>
          entries.push({ loanKey, month: row.month, type: 'adjustment', amount: -part, remarks })
        );
        if (left > 0) return fallbackPlan(rows, emptyDuplicateIds, breaks, `balance dropped below zero in ${row.month}`);
      }
    }

    const newLoan = round(num(row.newLoan));
    if (newLoan > 0) lend('new-loan', newLoan, row.month);

    const deduction = round(num(row.loanDeduction));
    if (deduction > 0) {
      const lines: { loanKey: number; amount: number }[] = [];
      const left = takeOff(deduction, (loanKey, part) => {
        entries.push({ loanKey, month: row.month, type: 'repayment', amount: part, salaryId: row._id });
        lines.push({ loanKey, amount: part });
        loans[loanKey].lastDeduction = part;
      });
      if (left > 0) return fallbackPlan(rows, emptyDuplicateIds, breaks, `deduction larger than the balance in ${row.month}`);
      rowDeductions[row._id] = lines;
    }

    for (const loan of loans) {
      if (loan.remaining <= 0 && loan.status === 'active') {
        loan.status = 'settled';
        loan.settledMonth = row.month;
      }
    }

    if (total() !== round(num(row.closingLoan))) {
      return fallbackPlan(rows, emptyDuplicateIds, breaks, `balance doesn't match the closing loan in ${row.month}`);
    }
    previousClosing = round(num(row.closingLoan));
    previousMonth = row.month;
  }

  // Running loans keep being repaid as before: the latest monthly deduction
  // goes to the oldest loan first, and each later loan starts once the ones
  // before it are expected to be paid off.
  const last = rows[rows.length - 1];
  const nextIndex = last ? monthIndex(last.month) + 1 : 0;
  const monthly = round(num(last?.loanDeduction));
  let startIndex = nextIndex;
  for (const loan of open()) {
    loan.installmentAmount = monthly;
    loan.startMonth = monthFromIndex(startIndex);
    if (monthly > 0) startIndex += Math.ceil(loan.remaining / monthly);
  }

  return {
    loans: loans.map(({ remaining: _remaining, lastDeduction: _last, ...loan }) => loan),
    entries,
    rowDeductions,
    emptyDuplicateIds,
    breaks,
    fallback: false,
    outstanding: total(),
  };
}
