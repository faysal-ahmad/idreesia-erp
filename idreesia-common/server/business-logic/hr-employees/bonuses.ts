import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  BONUS_BASES,
  BONUS_PAYMENT_MODES,
  BonusBasis,
  BonusPaymentMode,
  BonusRunStatus,
  type BonusRunStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Bonuses,
  BonusRuns,
  BonusTypes,
  Salaries,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { moveStatus } from '../purchasing/internal';
import { hrError } from '../hr-common/errors';
import { cleanText, parseHrDate, requireText } from '../hr-common/internal';
import { roundAmount } from './loan-ledger';
import {
  findPeopleEmployedInMonth,
  getMonthlySalaryOf,
  isEmployedInMonth,
} from './payroll-people';
import {
  addPayrollMonths,
  payrollMonthIndex,
  payrollMonthOf,
  requirePayrollMonth,
} from './payroll-months';
import { refreshSalaryRow } from './salary-rows';

/*
 * Bonuses, grouped in runs ("Eid ul Fitr 2027"). A run starts as a draft
 * with a line for everyone employed in its month; HR adjusts, adds or
 * removes lines, then someone with the approval permission approves it.
 *
 * A run is either paid separately (HR marks it paid and prints receipts) or
 * with salary: each line is added to the person's salary row for the run's
 * salary month, now if that row exists or when the month's salaries are
 * created. A with-salary run is paid once all its lines are on salary rows.
 */

interface UserRef {
  _id: string;
}

type RunDoc = NonNullable<Awaited<ReturnType<typeof BonusRuns.findOneAsync>>>;
type BonusDoc = NonNullable<Awaited<ReturnType<typeof Bonuses.findOneAsync>>>;

// The salary sheet lets HR edit this month's and last month's rows only.
const EDITABLE_SALARY_MONTHS = 2;

function requireNonNegative(value: unknown, what: string): number {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) {
    throw hrError('BAD_USER_INPUT', `${what} must be zero or more.`);
  }
  return roundAmount(amount);
}

async function audit(
  entityType: string,
  _id: string,
  operationType: string,
  user: UserRef,
  auditValues: Record<string, unknown>
) {
  await createAuditLog({
    entityId: _id,
    entityType,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });
}

// ---------------------------------------------------------------------------
// Bonus types
// ---------------------------------------------------------------------------

export interface BonusTypeValues {
  name: string;
  defaultBasis: string;
  defaultValue: number;
  isActive: boolean;
}

function cleanBonusType(values: BonusTypeValues) {
  if (!(BONUS_BASES as string[]).includes(values.defaultBasis)) {
    throw hrError('BAD_USER_INPUT', 'Please choose how the bonus is worked out.');
  }
  return {
    name: requireText(values.name, 'Name'),
    defaultBasis: values.defaultBasis,
    defaultValue: requireNonNegative(values.defaultValue, 'The value'),
    isActive: !!values.isActive,
  };
}

export async function createBonusType(values: BonusTypeValues, user: UserRef) {
  const doc = cleanBonusType(values);
  return runInTransaction(async () => {
    const date = new Date();
    const _id = await BonusTypes.insertAsync({
      ...doc,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_BONUS_TYPE, _id, OperationType.CREATE, user, doc);
    return BonusTypes.findOneAsync(_id);
  });
}

export async function updateBonusType(
  _id: string,
  values: BonusTypeValues,
  user: UserRef
) {
  const doc = cleanBonusType(values);
  return runInTransaction(async () => {
    if (!(await BonusTypes.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That bonus type was not found.');
    }
    await BonusTypes.updateAsync(_id, {
      $set: { ...doc, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_BONUS_TYPE, _id, OperationType.UPDATE, user, doc);
    return BonusTypes.findOneAsync(_id);
  });
}

export async function countBonusTypeUses(bonusTypeId: string) {
  return BonusRuns.find({ bonusTypeId }).countAsync();
}

/** Removes an unused bonus type; one in use can only be deactivated. */
export async function removeBonusType(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    if ((await countBonusTypeUses(_id)) > 0) {
      throw hrError(
        'CONFLICT',
        'This bonus type is used by bonus runs. Mark it inactive instead.'
      );
    }
    const removed = await BonusTypes.removeAsync(_id);
    if (removed) {
      await audit(EntityType.HR_BONUS_TYPE, _id, OperationType.DELETE, user, {});
    }
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Runs
// ---------------------------------------------------------------------------

async function requireRun(_id: string): Promise<RunDoc> {
  const run = await BonusRuns.findOneAsync(_id);
  if (!run) throw hrError('NOT_FOUND', 'That bonus run was not found.');
  return run;
}

async function requireDraftRun(_id: string): Promise<RunDoc> {
  const run = await requireRun(_id);
  if (run.status !== BonusRunStatus.DRAFT) {
    throw hrError(
      'CONFLICT',
      'This bonus run is no longer a draft, so it cannot be changed.'
    );
  }
  return run;
}

async function requireLine(_id: string): Promise<BonusDoc> {
  const line = await Bonuses.findOneAsync(_id);
  if (!line) throw hrError('NOT_FOUND', 'That bonus was not found.');
  return line;
}

export interface BonusRunValues {
  name: string;
  bonusTypeId: string;
  month: string;
  paymentMode: string;
  salaryMonth?: string | null;
  remarks?: string | null;
}

function cleanRunTerms(values: Omit<BonusRunValues, 'bonusTypeId' | 'month'>, month: string) {
  if (!(BONUS_PAYMENT_MODES as string[]).includes(values.paymentMode)) {
    throw hrError('BAD_USER_INPUT', 'Please choose how the bonus is paid.');
  }
  let salaryMonth: string | undefined;
  if (values.paymentMode === BonusPaymentMode.WITH_SALARY) {
    salaryMonth = values.salaryMonth
      ? requirePayrollMonth(values.salaryMonth, 'salary month')
      : addPayrollMonths(month, 1);
  }
  return {
    name: requireText(values.name, 'Name'),
    paymentMode: values.paymentMode,
    salaryMonth,
    remarks: cleanText(values.remarks),
  };
}

async function lineAmount(
  run: Pick<RunDoc, 'basis' | 'value' | 'month'>,
  personId: string
) {
  if (run.basis === BonusBasis.FIXED) {
    return { amount: run.value, basisSalary: undefined };
  }
  const basisSalary = await getMonthlySalaryOf(personId, run.month);
  return { amount: roundAmount(basisSalary * run.value), basisSalary };
}

/** One line for everyone employed in the run's month. */
async function generateLines(run: RunDoc, user: UserRef) {
  const people = await findPeopleEmployedInMonth(run.month);
  const date = new Date();
  for (const person of people) {
    await Bonuses.insertAsync({
      runId: run._id,
      personId: person._id,
      jobId: person.employeeData?.jobId ?? undefined,
      ...(await lineAmount(run, person._id)),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
  }
  return people.length;
}

export async function createBonusRun(values: BonusRunValues, user: UserRef) {
  return runInTransaction(async () => {
    const bonusType = await BonusTypes.findOneAsync(values.bonusTypeId);
    if (!bonusType) throw hrError('NOT_FOUND', 'That bonus type was not found.');
    if (!bonusType.isActive) {
      throw hrError('BAD_USER_INPUT', 'This bonus type is no longer in use.');
    }
    const month = requirePayrollMonth(values.month, 'month');
    const doc = {
      ...cleanRunTerms(values, month),
      // How it's worked out comes from its type; kept on the run so later
      // changes to the type don't change it.
      basis: bonusType.defaultBasis,
      value: bonusType.defaultValue,
      bonusTypeId: values.bonusTypeId,
      month,
      status: BonusRunStatus.DRAFT,
    };
    const date = new Date();
    const _id = await BonusRuns.insertAsync({
      ...doc,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    const run = (await BonusRuns.findOneAsync(_id))!;
    const lines = await generateLines(run, user);
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.CREATE, user, {
      ...doc,
      lines,
    });
    return run;
  });
}

async function bumpRun(_id: string, version: number, fields: Record<string, unknown>, user: UserRef) {
  const changed = await BonusRuns.updateAsync(
    { _id: { $eq: _id }, version: { $eq: version }, status: BonusRunStatus.DRAFT },
    {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
      $inc: { version: 1 },
    }
  );
  if (!changed) {
    throw hrError(
      'CONFLICT',
      'This bonus run was changed by someone else. Reload and try again.'
    );
  }
}

/**
 * Changes a draft's name, basis, value, payment and remarks. Line amounts
 * stay as they are until the run is regenerated.
 */
export async function updateBonusRun(
  _id: string,
  version: number,
  values: Omit<BonusRunValues, 'bonusTypeId' | 'month'>,
  user: UserRef
) {
  return runInTransaction(async () => {
    const run = await requireDraftRun(_id);
    const terms = cleanRunTerms(values, run.month);
    const fields = {
      ...terms,
      salaryMonth: terms.salaryMonth ?? null,
      remarks: terms.remarks ?? null,
    };
    await bumpRun(_id, version, fields, user);
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, fields);
    return BonusRuns.findOneAsync(_id);
  });
}

/** Rebuilds a draft's lines from scratch, dropping HR's edits. */
export async function regenerateBonusRun(_id: string, version: number, user: UserRef) {
  return runInTransaction(async () => {
    const run = await requireDraftRun(_id);
    await bumpRun(_id, version, {}, user);
    await Bonuses.removeAsync({ runId: _id });
    const lines = await generateLines(run, user);
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, {
      regenerated: lines,
    });
    return BonusRuns.findOneAsync(_id);
  });
}

export interface BonusLineValues {
  amount: number;
  remarks?: string | null;
}

/** Adds someone to a draft, e.g. for a one-off bonus. */
export async function addBonusLine(
  runId: string,
  personId: string,
  values: Partial<BonusLineValues>,
  user: UserRef
) {
  return runInTransaction(async () => {
    const run = await requireDraftRun(runId);
    const person = await People.findOneAsync(personId);
    if (!person || person.deletedAt || !isEmployedInMonth(person, run.month)) {
      throw hrError(
        'BAD_USER_INPUT',
        'Only someone employed in the run\'s month can get this bonus.'
      );
    }
    if (await Bonuses.findOneAsync({ runId, personId })) {
      throw hrError('CONFLICT', 'This person is already in the run.');
    }
    const computed = await lineAmount(run, personId);
    const amount =
      values.amount == null
        ? computed.amount
        : requireNonNegative(values.amount, 'The amount');
    const date = new Date();
    const _id = await Bonuses.insertAsync({
      runId,
      personId,
      jobId: person.employeeData?.jobId ?? undefined,
      amount,
      basisSalary: computed.basisSalary,
      remarks: cleanText(values.remarks),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_BONUS_RUN, runId, OperationType.UPDATE, user, {
      addedPersonId: personId,
      amount,
    });
    return Bonuses.findOneAsync(_id);
  });
}

export async function updateBonusLine(
  _id: string,
  values: BonusLineValues,
  user: UserRef
) {
  return runInTransaction(async () => {
    const line = await requireLine(_id);
    await requireDraftRun(line.runId);
    const fields = {
      amount: requireNonNegative(values.amount, 'The amount'),
      remarks: cleanText(values.remarks) ?? null,
    };
    await Bonuses.updateAsync(_id, {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_BONUS_RUN, line.runId, OperationType.UPDATE, user, {
      personId: line.personId,
      ...fields,
    });
    return Bonuses.findOneAsync(_id);
  });
}

export async function removeBonusLine(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    const line = await requireLine(_id);
    await requireDraftRun(line.runId);
    await Bonuses.removeAsync(_id);
    await audit(EntityType.HR_BONUS_RUN, line.runId, OperationType.UPDATE, user, {
      removedPersonId: line.personId,
    });
    return true;
  });
}

// ---------------------------------------------------------------------------
// Paying through salary
// ---------------------------------------------------------------------------

/** Moves an approved with-salary run to paid once every line is paid. */
async function syncBonusRunPaid(runId: string, user: UserRef) {
  const run = await BonusRuns.findOneAsync(runId);
  if (
    !run ||
    run.paymentMode !== BonusPaymentMode.WITH_SALARY ||
    run.status !== BonusRunStatus.APPROVED
  ) {
    return;
  }
  const unpaid = await Bonuses.find({
    runId,
    paidOn: { $exists: false },
  }).countAsync();
  if (unpaid === 0) {
    const date = new Date();
    await BonusRuns.updateAsync(
      { _id: runId, status: BonusRunStatus.APPROVED },
      {
        $set: { status: BonusRunStatus.PAID, paidOn: date, updatedAt: date, updatedBy: user._id },
        $inc: { version: 1 },
      }
    );
    await audit(EntityType.HR_BONUS_RUN, runId, OperationType.UPDATE, user, {
      status: BonusRunStatus.PAID,
    });
  }
}

async function addLineToSalary(line: BonusDoc, run: RunDoc, salaryId: string) {
  const date = new Date();
  await Salaries.updateAsync(salaryId, {
    $push: {
      bonuses: { bonusId: line._id, runId: run._id, name: run.name, amount: line.amount },
    },
  });
  await Bonuses.updateAsync(line._id, { $set: { salaryId, paidOn: date } });
  await refreshSalaryRow(salaryId);
}

/**
 * Adds the approved with-salary bonuses due in a salary row's month to it.
 * Called when a salary row is created, and for a run when it is approved.
 */
export async function attachBonusesToSalary(salaryId: string, user: UserRef) {
  const row = await Salaries.findOneAsync(salaryId);
  if (!row?.month) return;
  const runs = await BonusRuns.find({
    status: BonusRunStatus.APPROVED,
    paymentMode: BonusPaymentMode.WITH_SALARY,
    salaryMonth: row.month,
  }).fetchAsync();
  for (const run of runs) {
    const lines = await Bonuses.find({
      runId: run._id,
      personId: row.karkunId,
      paidOn: { $exists: false },
    }).fetchAsync();
    for (const line of lines) await addLineToSalary(line, run, salaryId);
    if (lines.length) await syncBonusRunPaid(run._id, user);
  }
}

/** Takes bonuses off salary rows that are being deleted. */
export async function detachBonusesFromSalaries(salaryIds: string[], user: UserRef) {
  const lines = await Bonuses.find({ salaryId: { $in: salaryIds } }).fetchAsync();
  const runIds = new Set(lines.map(line => line.runId));
  for (const line of lines) {
    await Bonuses.updateAsync(line._id, { $unset: { salaryId: '', paidOn: '' } });
  }
  for (const runId of runIds) {
    const changed = await BonusRuns.updateAsync(
      { _id: runId, status: BonusRunStatus.PAID, paymentMode: BonusPaymentMode.WITH_SALARY },
      {
        $set: { status: BonusRunStatus.APPROVED, updatedAt: new Date(), updatedBy: user._id },
        $unset: { paidOn: '' },
        $inc: { version: 1 },
      }
    );
    if (changed) {
      await audit(EntityType.HR_BONUS_RUN, runId, OperationType.UPDATE, user, {
        status: BonusRunStatus.APPROVED,
        reason: 'A salary row with its bonuses was deleted.',
      });
    }
  }
}

// ---------------------------------------------------------------------------
// Status moves
// ---------------------------------------------------------------------------

async function assertRunHasLines(_id: string) {
  if ((await Bonuses.find({ runId: _id }).countAsync()) === 0) {
    throw hrError('BAD_USER_INPUT', 'This bonus run has nobody in it.');
  }
}

/** Sends a draft for approval. It can't be changed until it comes back. */
export async function submitBonusRun(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    await requireRun(_id);
    await assertRunHasLines(_id);
    const fields = {
      status: BonusRunStatus.SUBMITTED,
      submittedAt: new Date(),
      submittedBy: user._id,
    };
    await moveStatus(BonusRuns as never, _id, [BonusRunStatus.DRAFT], fields, user, 'This bonus run');
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, fields);
    return BonusRuns.findOneAsync(_id);
  });
}

/** Takes a submitted run back to draft, to change it before it is approved. */
export async function withdrawBonusRun(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    await requireRun(_id);
    const fields = { status: BonusRunStatus.DRAFT };
    await moveStatus(BonusRuns as never, _id, [BonusRunStatus.SUBMITTED], fields, user, 'This bonus run');
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, fields);
    return BonusRuns.findOneAsync(_id);
  });
}

/** Sends a submitted run back to draft, saying what needs changing. */
export async function returnBonusRun(
  _id: string,
  returnReason: string | null | undefined,
  user: UserRef
) {
  return runInTransaction(async () => {
    await requireRun(_id);
    const reason = requireText(returnReason, 'The reason');
    const fields = {
      status: BonusRunStatus.DRAFT,
      returnedAt: new Date(),
      returnedBy: user._id,
      returnReason: reason,
    };
    await moveStatus(BonusRuns as never, _id, [BonusRunStatus.SUBMITTED], fields, user, 'This bonus run');
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, fields);
    return BonusRuns.findOneAsync(_id);
  });
}

/**
 * Approves a submitted run, which locks the lines. A with-salary run goes
 * onto existing salary rows now.
 */
export async function approveBonusRun(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    const run = await requireRun(_id);
    await assertRunHasLines(_id);
    const fields = {
      status: BonusRunStatus.APPROVED,
      approvedAt: new Date(),
      approvedBy: user._id,
    };
    await moveStatus(BonusRuns as never, _id, [BonusRunStatus.SUBMITTED], fields, user, 'This bonus run');
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, fields);
    if (run.paymentMode === BonusPaymentMode.WITH_SALARY && run.salaryMonth) {
      const approved = (await BonusRuns.findOneAsync(_id))!;
      const lines = await Bonuses.find({ runId: _id }).fetchAsync();
      for (const line of lines) {
        const row = await Salaries.findOneAsync(
          { karkunId: line.personId, month: run.salaryMonth },
          { sort: { updatedAt: -1 } }
        );
        if (row) await addLineToSalary(line, approved, row._id);
      }
      await syncBonusRunPaid(_id, user);
    }
    return BonusRuns.findOneAsync(_id);
  });
}

/** Records that a separately paid run was paid out. */
export async function markBonusRunPaid(
  _id: string,
  paidOn: string | number | Date | null | undefined,
  user: UserRef
) {
  return runInTransaction(async () => {
    const run = await requireRun(_id);
    if (run.paymentMode !== BonusPaymentMode.SEPARATE) {
      throw hrError(
        'BAD_USER_INPUT',
        'This run is paid with salary; it is marked paid when its bonuses are on salary rows.'
      );
    }
    const date = parseHrDate(paidOn ?? null) ?? new Date();
    const fields = { status: BonusRunStatus.PAID, paidOn: date };
    await moveStatus(BonusRuns as never, _id, [BonusRunStatus.APPROVED], fields, user, 'This bonus run');
    await Bonuses.updateAsync(
      { runId: _id, paidOn: { $exists: false } },
      { $set: { paidOn: date } },
      { multi: true }
    );
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, fields);
    return BonusRuns.findOneAsync(_id);
  });
}

/**
 * Pays one line of a with-salary run separately, for someone who has no
 * salary row in the run's salary month (e.g. they left).
 */
export async function payBonusLineSeparately(
  _id: string,
  paidOn: string | number | Date | null | undefined,
  user: UserRef
) {
  return runInTransaction(async () => {
    const line = await requireLine(_id);
    const run = await requireRun(line.runId);
    if (
      run.paymentMode !== BonusPaymentMode.WITH_SALARY ||
      run.status !== BonusRunStatus.APPROVED
    ) {
      throw hrError('CONFLICT', 'Only a bonus of an approved with-salary run can be paid this way.');
    }
    if (line.paidOn) throw hrError('CONFLICT', 'This bonus has already been paid.');
    const date = parseHrDate(paidOn ?? null) ?? new Date();
    await Bonuses.updateAsync(_id, {
      $set: { paidOn: date, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_BONUS_RUN, run._id, OperationType.UPDATE, user, {
      paidSeparatelyPersonId: line.personId,
      paidOn: date,
    });
    await syncBonusRunPaid(run._id, user);
    return Bonuses.findOneAsync(_id);
  });
}

/**
 * Cancels a draft, submitted or approved run. A with-salary run's bonuses come off the
 * salary rows they were added to, which is only allowed while those rows can
 * still be edited (this month and last), and not once any was paid separately.
 */
export async function cancelBonusRun(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    const run = await requireRun(_id);
    const lines = await Bonuses.find({ runId: _id }).fetchAsync();
    if (lines.some(line => line.paidOn && !line.salaryId)) {
      throw hrError('CONFLICT', 'Some bonuses in this run were already paid, so it cannot be cancelled.');
    }
    const onSalary = lines.filter(line => line.salaryId);
    if (onSalary.length) {
      const oldestEditable = payrollMonthIndex(payrollMonthOf(new Date())) - (EDITABLE_SALARY_MONTHS - 1);
      if (run.salaryMonth && payrollMonthIndex(run.salaryMonth) < oldestEditable) {
        throw hrError(
          'CONFLICT',
          'These bonuses are on salary rows that can no longer be changed, so the run cannot be cancelled.'
        );
      }
    }
    const fields = {
      status: BonusRunStatus.CANCELLED,
      cancelledAt: new Date(),
      cancelledBy: user._id,
    };
    await moveStatus(
      BonusRuns as never,
      _id,
      [BonusRunStatus.DRAFT, BonusRunStatus.SUBMITTED, BonusRunStatus.APPROVED] as BonusRunStatusValue[],
      fields,
      user,
      'This bonus run'
    );
    for (const line of onSalary) {
      await Salaries.updateAsync(line.salaryId!, { $pull: { bonuses: { bonusId: line._id } } });
      await Bonuses.updateAsync(line._id, { $unset: { salaryId: '', paidOn: '' } });
      await refreshSalaryRow(line.salaryId!);
    }
    await audit(EntityType.HR_BONUS_RUN, _id, OperationType.UPDATE, user, fields);
    return BonusRuns.findOneAsync(_id);
  });
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

export interface BonusRunFilter {
  bonusTypeId?: string | null;
  year?: string | number | null;
  statuses?: string[] | null;
  pageIndex?: string | number | null;
  pageSize?: string | number | null;
}

/** Bonus runs, newest month first, with paging. */
export async function searchBonusRuns(filter: BonusRunFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.bonusTypeId) selector.bonusTypeId = filter.bonusTypeId;
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.year) selector.month = { $regex: `-${Number(filter.year)}$` };
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const all = await BonusRuns.find(selector).fetchAsync();
  all.sort(
    (a, b) =>
      payrollMonthIndex(b.month) - payrollMonthIndex(a.month) ||
      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
  );
  return {
    data: all.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
    totalResults: all.length,
  };
}

/** Number of lines and total amount of each run. */
export async function getBonusRunTotals(runIds: string[]) {
  const totals = new Map<string, { employees: number; total: number }>(
    runIds.map(id => [id, { employees: 0, total: 0 }])
  );
  const lines = await Bonuses.find(
    { runId: { $in: runIds } },
    { fields: { runId: 1, amount: 1 } }
  ).fetchAsync();
  for (const line of lines) {
    const entry = totals.get(line.runId)!;
    entry.employees += 1;
    entry.total = roundAmount(entry.total + line.amount);
  }
  return totals;
}
