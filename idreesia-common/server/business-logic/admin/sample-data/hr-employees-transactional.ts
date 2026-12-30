import { LoanType, BonusPaymentMode } from 'meteor/idreesia-common/constants/hr/payments';
import {
  AuditFindingResult,
  DisciplinaryType,
  InductionStatus,
  NcrSeverity,
  NcrSource,
  TrainingAttendance,
  TrainingResult,
} from 'meteor/idreesia-common/constants/hr/qms';
import { SopFindingRefType, SopFindingStatus, SopRuleStatus } from 'meteor/idreesia-common/constants/hr/sop-rules';
import { People, type PersonDocument } from 'meteor/idreesia-common/server/collections/common';
import {
  AppraisalTemplates,
  Appraisals,
  AuditChecklists,
  BonusRuns,
  BonusTypes,
  Competencies,
  DisciplinaryActions,
  EmployeeCompetences,
  EmployeeDayAttendances,
  HrAudits,
  HrDocuments,
  Inductions,
  Jobs,
  LeaveAdjustments,
  LeaveRequests,
  LeaveTypes,
  Loans,
  LoanWriteOffs,
  Ncrs,
  Salaries,
  SopFindings,
  SopRules,
  TrainingCourses,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

import { formatKarachiDate, karachiDateTime, karachiMinutesOfDay } from '../../hr-common/duty-planning-dates';
import {
  cancelAppraisal,
  closeAppraisal,
  createAppraisal,
  recordAppraisalAcknowledgement,
  returnAppraisal,
  reviewAppraisal,
  submitAppraisal,
  updateAppraisal,
} from '../../hr-employees/appraisals';
import {
  cancelHrAudit,
  completeHrAudit,
  createHrAudit,
  raiseNcrFromAuditFinding,
  recordAuditFinding,
  runAuditAutoChecks,
  startHrAudit,
} from '../../hr-employees/audits';
import {
  approveBonusRun,
  cancelBonusRun,
  createBonusRun,
  markBonusRunPaid,
  returnBonusRun,
  submitBonusRun,
} from '../../hr-employees/bonuses';
import { createMonthlySalaries } from '../../hr-employees/create-monthly-salaries';
import { closeDisciplinaryAction, createDisciplinaryAction } from '../../hr-employees/disciplinary';
import { getHrDocumentAudience, recordHrDocumentAcknowledgements } from '../../hr-employees/documents';
import { recordCompetence, verifyCompetence } from '../../hr-employees/employee-competences';
import {
  approvedLeaves,
  ensureEmployeeRosterIndexes,
  leaveOn,
  lockJobDays,
  type RosterEntry,
} from '../../hr-employees/employee-roster';
import { completeInductionItem } from '../../hr-employees/inductions';
import {
  approveLeaveRequest,
  cancelLeaveRequest,
  countLeaveDays,
  createLeaveAdjustment,
  createLeaveRequest,
  recordLeaveConfirmation,
  rejectLeaveRequest,
} from '../../hr-employees/leaves';
import {
  approveLoan,
  approveLoanWriteOff,
  cancelLoan,
  disburseLoan,
  recordManualRepayment,
  rejectLoan,
  rejectLoanWriteOff,
  requestLoan,
  requestLoanWriteOff,
  rescheduleLoan,
} from '../../hr-employees/loans';
import {
  addNcrAction,
  cancelNcr,
  closeNcr,
  completeNcrAction,
  createNcr,
  markNcrImplemented,
  planNcrActions,
  startNcrInvestigation,
  verifyNcr,
} from '../../hr-employees/ncrs';
import { addPayrollMonths } from '../../hr-employees/payroll-months';
import { updateSalary } from '../../hr-employees/salaries';
import {
  cancelTrainingSession,
  completeTrainingSession,
  createTrainingSession,
  recordTrainingEffectiveness,
} from '../../hr-employees/training';
import { checkSopRules, dismissSopFinding, raiseNcrFromSopFinding } from '../../hr-employees-ai/sop-rules';
import {
  addCalendarDays,
  assertRange,
  assertSampleDataAllowed,
  backdateAuditLogs,
  backdateRecord,
  createSampleRandom,
  daysBetween,
  karachiTime,
  monthsInRange,
  SampleDataSummary,
  todayInKarachi,
  type SampleDataResult,
  type SampleDataUser,
  type SampleRandom,
  type TransactionalRangeInput,
} from './common';

/*
 * HR - Employees transactional data for a date range: attendance, leave,
 * salaries, loans, bonuses, training, appraisals, NCRs and disciplinary
 * actions, audits, inductions and SOP findings, for the current employees.
 * Everything goes through the module's own business logic, except the
 * attendance marks (which come from kiosk check-ins in production) and the
 * backdating of each record's stamps to its business dates.
 *
 * Attendance marks and salary months exist once per day or month, so a
 * re-run over the same range adds none of them; everything else adds more.
 */

export const HR_EMPLOYEES_TRANSACTIONAL_OPTIONS = [
  'ATTENDANCE',
  'LEAVES',
  'SALARIES',
  'LOANS',
  'BONUSES',
  'TRAINING',
  'APPRAISALS',
  'NCRS',
  'AUDITS',
  'INDUCTIONS',
  'SOP_FINDINGS',
] as const;
export type HrEmployeesTransactionalOption = (typeof HR_EMPLOYEES_TRANSACTIONAL_OPTIONS)[number];

/** Future-dated items (upcoming leave, planned sessions) go at most this far past the range. */
const MAX_DAYS_AFTER_RANGE = 30;

const NCR_ACCESS = { canSeeRestricted: true };

type Employee = PersonDocument & { _id: string };

/** One run: its range, choices, people and what it made or failed to make. */
class Run {
  readonly summary = new SampleDataSummary();

  private failures = new Map<string, { count: number; first: string }>();

  /** The current employees, and the calendar date each started. */
  employees: Array<{ person: Employee; startDate: string }> = [];

  /** Every day of the range: how many runs of a kind to make per 30 days. */
  readonly scale: number;

  constructor(
    readonly user: SampleDataUser,
    readonly rnd: SampleRandom,
    readonly fromDate: string,
    readonly toDate: string,
    readonly today: string
  ) {
    this.scale = Math.max(1, Math.round((daysBetween(fromDate, toDate) + 1) / 30));
  }

  async attempt<T>(label: string, fn: () => Promise<T>): Promise<T | null> {
    try {
      return await fn();
    } catch (error) {
      const failure = this.failures.get(label) ?? { count: 0, first: (error as Error).message };
      failure.count += 1;
      this.failures.set(label, failure);
      return null;
    }
  }

  /** A random date from one date to another (both included); `to` when they cross. */
  dateBetween(from: string, to: string) {
    if (from >= to) return to;
    return addCalendarDays(from, this.rnd.between(0, daysBetween(from, to)));
  }

  /** A date at most `days` after `date`, never after today. */
  later(date: string, days: number) {
    const result = addCalendarDays(date, days);
    return result > this.today ? this.today : result;
  }

  /** Employees who were employed on a date. */
  employedOn(date: string) {
    return this.employees.filter(item => item.startDate <= date);
  }

  /** A random employee employed on a date, or null. */
  someoneOn(date: string) {
    const list = this.employedOn(date);
    return list.length ? this.rnd.pickOne(list) : null;
  }

  result(): SampleDataResult {
    this.failures.forEach(({ count, first }, label) => {
      this.summary.message(`${label}: ${count} could not be made (${first})`);
    });
    return this.summary.result();
  }
}

/** Moves a record's stamps (and extra workflow stamps) and its audit log entries. */
async function backdate(
  collection: Parameters<typeof backdateRecord>[0],
  _id: string,
  at: Date,
  fields: Record<string, Date | null | undefined> = {},
  updates: Date[] = []
) {
  await backdateRecord(collection, _id, at, fields);
  await backdateAuditLogs(_id, at, updates);
}

const yearOf = (date: string) => Number(date.slice(0, 4));

const monthOf = (date: string) => `${date.slice(5, 7)}-${date.slice(0, 4)}`;

/** The last day of a payroll month (MM-YYYY), as a calendar date. */
function lastDateOfMonth(month: string) {
  const year = Number(month.slice(3));
  const monthNumber = Number(month.slice(0, 2));
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return `${year}-${month.slice(0, 2)}-${String(lastDay).padStart(2, '0')}`;
}

async function loadEmployees() {
  const people = (await People.find({
    isEmployee: true,
    deletedAt: { $exists: false },
    'employeeData.jobId': { $exists: true, $ne: null },
  }).fetchAsync()) as Employee[];
  return people.map(person => ({
    person,
    startDate: person.employeeData?.employmentStartDate
      ? formatKarachiDate(new Date(person.employeeData.employmentStartDate))
      : '2000-01-01',
  }));
}

// ---------------------------------------------------------------------------
// Leaves
// ---------------------------------------------------------------------------

type LeavePlan = 'approved' | 'upcoming' | 'submitted' | 'rejected' | 'cancelled' | 'cancelled-approved';

const LEAVE_PLANS: LeavePlan[] = [
  'approved',
  'approved',
  'approved',
  'approved',
  'upcoming',
  'upcoming',
  'submitted',
  'submitted',
  'rejected',
  'cancelled',
  'cancelled-approved',
];

const LEAVE_REASONS = [
  'Family wedding',
  'Fever',
  'Visiting home village',
  'Child unwell',
  'Personal work',
  'Medical appointment',
];

/** Someone employed on `start` who works on these dates and has no other leave over them. */
async function freeForLeave(run: Run, start: string, end: string) {
  for (let tries = 0; tries < 5; tries += 1) {
    const employee = run.someoneOn(start);
    if (!employee) return null;
    const workingDays = (employee.person.employeeData?.workingDays ?? []).filter(Boolean) as string[];
    if (countLeaveDays(workingDays, start, end) === 0) continue;
    const overlapping = await LeaveRequests.findOneAsync({
      personId: employee.person._id,
      status: { $in: ['submitted', 'approved'] },
      fromDate: { $lte: end },
      toDate: { $gte: start },
    });
    if (!overlapping) return employee;
  }
  return null;
}

async function addLeaves(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  const leaveTypes = (await LeaveTypes.find({ isActive: true }).fetchAsync()) as Array<{ _id: string }>;
  if (!leaveTypes.length) {
    run.summary.message('Leaves were skipped: there are no leave types. Generate Setup in base data first.');
    return;
  }

  let adjustments = 0;
  for (let index = 0; index < 2 * run.scale; index += 1) {
    const date = run.dateBetween(fromDate, toDate);
    const employee = run.someoneOn(date);
    if (!employee) continue;
    const created = await run.attempt('Leave adjustments', () =>
      createLeaveAdjustment(
        {
          personId: employee.person._id,
          leaveTypeId: rnd.pickOne(leaveTypes)._id,
          year: yearOf(date),
          days: rnd.pickOne([-2, -1, 1, 1.5, 2, 3]),
          reason: rnd.pickOne(['Extra duty on Urs', 'Correction of last year', 'Compensatory leave']),
        },
        user
      )
    );
    if (created) {
      await backdate(LeaveAdjustments, created._id as string, karachiTime(date, 11));
      adjustments += 1;
    }
  }
  run.summary.add('Leave adjustments', adjustments);

  const counts: Record<string, number> = {};
  for (let round = 0; round < run.scale; round += 1) {
    for (const plan of LEAVE_PLANS) {
      let start =
        plan === 'upcoming'
          ? addCalendarDays(toDate, rnd.between(1, MAX_DAYS_AFTER_RANGE - 4))
          : run.dateBetween(fromDate, toDate);
      const halfDay = rnd.chance(0.15);
      let end = halfDay ? start : addCalendarDays(start, rnd.between(0, 3));
      if (plan !== 'upcoming' && end > toDate) end = toDate;
      if (yearOf(end) !== yearOf(start)) end = `${yearOf(start)}-12-31`;
      if (end < start) start = end;
      const employee = await freeForLeave(run, start, end);
      if (!employee) continue;
      const submittedOn = run.later(addCalendarDays(start, -rnd.between(1, 6)), 0);
      const decidedOn = run.later(submittedOn, rnd.between(0, 2));

      const made = await run.attempt('Leave requests', async () => {
        const request = await createLeaveRequest(
          {
            personId: employee.person._id,
            leaveTypeId: rnd.pickOne(leaveTypes)._id,
            fromDate: start,
            toDate: end,
            halfDay,
            reason: rnd.pickOne(LEAVE_REASONS),
          },
          user
        );
        const _id = request!._id as string;
        const submittedAt = karachiTime(submittedOn, 10);
        const decidedAt = karachiTime(decidedOn, 15);
        const updates: Date[] = [];
        let confirmedOn: Date | undefined;
        const reportsTo = employee.person.employeeData?.reportsToPersonId;
        if (reportsTo && plan !== 'cancelled' && rnd.chance(0.6)) {
          confirmedOn = karachiTime(decidedOn, 12);
          await recordLeaveConfirmation(
            _id,
            request!.version as number,
            { confirmedWithPersonId: reportsTo, confirmedOn, confirmationRemarks: 'Supervisor agreed' },
            user
          );
          updates.push(confirmedOn);
        }
        const fields: Record<string, Date | undefined> = { confirmedOn };
        if (plan === 'approved' || plan === 'upcoming' || plan === 'cancelled-approved') {
          await approveLeaveRequest(_id, user);
          fields.approvedAt = decidedAt;
          updates.push(decidedAt);
        }
        if (plan === 'rejected') {
          await rejectLeaveRequest(_id, 'Too many people on leave that week', user);
          fields.rejectedAt = decidedAt;
          updates.push(decidedAt);
        }
        if (plan === 'cancelled' || plan === 'cancelled-approved') {
          await cancelLeaveRequest(_id, user);
          const cancelledAt = karachiTime(run.later(decidedOn, 1), 16);
          fields.cancelledAt = cancelledAt;
          updates.push(cancelledAt);
        }
        await backdate(LeaveRequests, _id, submittedAt, fields, updates);
        return _id;
      });
      if (made) counts[plan] = (counts[plan] ?? 0) + 1;
    }
  }
  run.summary.add('Leave requests approved', (counts.approved ?? 0) + (counts.upcoming ?? 0));
  run.summary.add('Leave requests pending', counts.submitted ?? 0);
  run.summary.add('Leave requests rejected', counts.rejected ?? 0);
  run.summary.add(
    'Leave requests cancelled',
    (counts.cancelled ?? 0) + (counts['cancelled-approved'] ?? 0)
  );
}

// ---------------------------------------------------------------------------
// Attendance
// ---------------------------------------------------------------------------

/**
 * Locks each job's roster for the range, then marks the day records' unmarked
 * entries as the kiosk and the daily job would: a check-in before the grace
 * period ends is present, after it late, none absent. Full day leave is left
 * unmarked. Direct writes: in production marks come from check-ins.
 */
async function addAttendance(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  const jobs = (await Jobs.find({}, { fields: { _id: 1, startTime: 1 } }).fetchAsync()) as Array<{
    _id: string;
    startTime?: string | null;
  }>;
  if (!jobs.length || !run.employees.length) {
    run.summary.message('Attendance was skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  await ensureEmployeeRosterIndexes();
  for (const job of jobs) {
    await run.attempt('Roster days', () => lockJobDays(job._id, fromDate, toDate));
  }
  const startMinutes = new Map(jobs.map(job => [job._id, karachiMinutesOfDay(job.startTime)]));
  const records = (await EmployeeDayAttendances.rawCollection()
    .find({ date: { $gte: fromDate, $lte: toDate } })
    .toArray()) as unknown as Array<{ _id: string; jobId: string; date: string; employees: RosterEntry[] }>;
  const leaves = await approvedLeaves(
    [...new Set(records.flatMap(record => record.employees.map(entry => entry.employeeId)))],
    fromDate,
    toDate
  );

  const counts = { present: 0, late: 0, absent: 0 };
  for (const record of records) {
    const start = startMinutes.get(record.jobId) ?? null;
    const markedAt = karachiTime(addCalendarDays(record.date, 1), 0, rnd.between(5, 30));
    let changed = false;
    const employees = record.employees.map(entry => {
      if (entry.attendance) return entry;
      if (leaveOn(leaves, entry.employeeId, record.date) === 'full') return entry;
      const roll = rnd.random();
      let attendance: 'present' | 'late' | 'absent' = 'absent';
      if (roll < 0.85) attendance = 'present';
      else if (roll < 0.94) attendance = 'late';
      changed = true;
      counts[attendance] += 1;
      if (attendance === 'absent') {
        return { ...entry, attendance, attendanceUpdatedAt: markedAt, attendanceUpdatedBy: user._id };
      }
      const shiftStart = start ?? 9 * 60;
      const offset = attendance === 'present' ? -rnd.between(0, 25) : rnd.between(16, 90);
      const checkInAt = karachiDateTime(record.date, shiftStart + offset);
      const checkOutAt = new Date(checkInAt.getTime() + rnd.between(7 * 60, 9 * 60) * 60000);
      return {
        ...entry,
        attendance,
        attendanceUpdatedAt: markedAt,
        attendanceUpdatedBy: user._id,
        checkInAt,
        checkOutAt,
      };
    });
    if (!changed) continue;
    await EmployeeDayAttendances.rawCollection().updateOne(
      { _id: record._id },
      {
        $set: {
          employees,
          createdAt: karachiTime(record.date, 0, 1),
          updatedAt: markedAt,
          updatedBy: user._id,
        },
      }
    );
  }
  run.summary.add('Attendance marked present', counts.present);
  run.summary.add('Attendance marked late', counts.late);
  run.summary.add('Attendance marked absent', counts.absent);
}

// ---------------------------------------------------------------------------
// Loans
// ---------------------------------------------------------------------------

type LoanDoc = { _id: string; version: number; amount: number; installmentAmount: number; startMonth?: string };

async function addLoans(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  if (!run.employees.length) {
    run.summary.message('Loans were skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  const counts: Record<string, number> = {};
  const count = (label: string) => {
    counts[label] = (counts[label] ?? 0) + 1;
  };
  // Loans start early enough in the range to be paid out and repaid in it.
  const lastStart = addCalendarDays(toDate, -Math.min(6, daysBetween(fromDate, toDate)));

  const newLoan = async (
    requestedOn: string,
    loanType: string = LoanType.LOAN
  ): Promise<{ loan: LoanDoc; requestedAt: Date } | null> => {
    const employee = run.someoneOn(requestedOn);
    if (!employee) return null;
    const salaryAdvance = loanType === LoanType.SALARY_ADVANCE;
    const amount = salaryAdvance ? rnd.between(10, 40) * 500 : rnd.between(20, 100) * 1000;
    const loan = (await requestLoan(
      {
        personId: employee.person._id,
        loanType,
        amount,
        installmentAmount: salaryAdvance ? null : Math.max(500, Math.round(amount / rnd.between(4, 10) / 500) * 500),
        reason: rnd.pickOne(['House repair', 'Medical treatment', 'Daughter wedding', 'School fees', 'Motorcycle']),
      },
      user
    )) as LoanDoc;
    return { loan, requestedAt: karachiTime(requestedOn, 11) };
  };

  for (let round = 0; round < run.scale; round += 1) {
    // Still waiting, rejected, cancelled and approved but not paid out.
    for (const plan of ['requested', 'rejected', 'cancelled', 'approved']) {
      const requestedOn = run.dateBetween(addCalendarDays(toDate, -10) < fromDate ? fromDate : addCalendarDays(toDate, -10), toDate);
      const done = await run.attempt('Loans', async () => {
        const made = await newLoan(requestedOn);
        if (!made) return null;
        const { loan, requestedAt } = made;
        const decidedAt = karachiTime(run.later(requestedOn, 1), 15);
        const fields: Record<string, Date> = {};
        if (plan === 'rejected') {
          await rejectLoan(loan._id, 'Already has an outstanding loan', user);
          fields.rejectedAt = decidedAt;
        } else if (plan === 'cancelled') {
          await cancelLoan(loan._id, user);
          fields.cancelledAt = decidedAt;
        } else if (plan === 'approved') {
          await approveLoan(loan._id, user);
          fields.approvedAt = decidedAt;
        }
        await backdate(Loans, loan._id, requestedAt, fields, Object.values(fields));
        return loan._id;
      });
      if (done) count(plan);
    }

    // Paid out: repaid through salary from the month of payout; one also by
    // hand, one rescheduled; write-offs approved, rejected and waiting.
    const plans = ['repaid-manually', 'rescheduled', 'advance', 'write-off-pending'] as const;
    for (const plan of plans) {
      const requestedOn = run.dateBetween(fromDate, lastStart);
      const done = await run.attempt('Loans', async () => {
        const made = await newLoan(requestedOn, plan === 'advance' ? LoanType.SALARY_ADVANCE : LoanType.LOAN);
        if (!made) return null;
        const { loan, requestedAt } = made;
        const approvedOn = run.later(requestedOn, 1);
        const disbursedOn = run.later(requestedOn, 2);
        await approveLoan(loan._id, user);
        await disburseLoan(
          loan._id,
          { disbursedOn: karachiTime(disbursedOn, 0), startMonth: monthOf(disbursedOn) },
          user
        );
        const approvedAt = karachiTime(approvedOn, 15);
        const disbursedAt = karachiTime(disbursedOn, 12);
        const updates = [approvedAt, disbursedAt];
        const writeOffOn = run.later(disbursedOn, rnd.between(1, 5));

        if (plan === 'repaid-manually') {
          const repaidOn = run.later(disbursedOn, rnd.between(2, 10));
          await recordManualRepayment(
            loan._id,
            { amount: loan.installmentAmount, date: karachiTime(repaidOn, 0), remarks: 'Paid in cash' },
            user
          );
          updates.push(karachiTime(repaidOn, 13));
          await addWriteOff(run, loan, writeOffOn, 'approved');
          count('write-off approved');
        } else if (plan === 'rescheduled') {
          const current = (await Loans.findOneAsync(loan._id)) as LoanDoc;
          await rescheduleLoan(
            loan._id,
            current.version,
            {
              installmentAmount: Math.max(500, Math.round(current.installmentAmount / 2 / 500) * 500),
              startMonth: addPayrollMonths(current.startMonth ?? monthOf(disbursedOn), 1),
            },
            user
          );
          updates.push(karachiTime(run.later(disbursedOn, 3), 14));
          await addWriteOff(run, loan, writeOffOn, 'rejected');
          count('write-off rejected');
        } else if (plan === 'write-off-pending') {
          await addWriteOff(run, loan, writeOffOn, 'requested');
          count('write-off requested');
        }
        await backdate(Loans, loan._id, requestedAt, { approvedAt, disbursedOn: karachiTime(disbursedOn, 0) }, updates);
        return loan._id;
      });
      if (done) count('active');
    }
  }
  run.summary.add('Loans requested', counts.requested ?? 0);
  run.summary.add('Loans rejected', counts.rejected ?? 0);
  run.summary.add('Loans cancelled', counts.cancelled ?? 0);
  run.summary.add('Loans approved (not paid out)', counts.approved ?? 0);
  run.summary.add('Loans paid out', counts.active ?? 0);
  run.summary.add('Loan write-offs approved', counts['write-off approved'] ?? 0);
  run.summary.add('Loan write-offs rejected', counts['write-off rejected'] ?? 0);
  run.summary.add('Loan write-offs requested', counts['write-off requested'] ?? 0);
}

async function addWriteOff(run: Run, loan: LoanDoc, date: string, outcome: 'approved' | 'rejected' | 'requested') {
  const { user } = run;
  const amount = Math.max(500, Math.round((loan.amount * 0.2) / 500) * 500);
  const writeOff = await requestLoanWriteOff(
    loan._id,
    { amount: Math.min(amount, loan.amount - loan.installmentAmount || amount), reason: 'Hardship: family emergency' },
    user
  );
  const requestedAt = karachiTime(date, 10);
  const decidedAt = karachiTime(run.later(date, 1), 16);
  const fields: Record<string, Date> = {};
  if (outcome === 'approved') {
    await approveLoanWriteOff(writeOff!._id, user);
    fields.approvedAt = decidedAt;
  } else if (outcome === 'rejected') {
    await rejectLoanWriteOff(writeOff!._id, 'Can be repaid from salary', user);
    fields.rejectedAt = decidedAt;
  }
  await backdate(LoanWriteOffs, writeOff!._id, requestedAt, fields, Object.values(fields));
}

// ---------------------------------------------------------------------------
// Bonuses
// ---------------------------------------------------------------------------

type BonusPlan = 'draft' | 'submitted' | 'returned' | 'approved' | 'paid' | 'with-salary' | 'cancelled';

async function addBonuses(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  const types = (await BonusTypes.find({ isActive: true }).fetchAsync()) as Array<{ _id: string; name: string }>;
  if (!types.length) {
    run.summary.message('Bonuses were skipped: there are no bonus types. Generate Setup in base data first.');
    return;
  }
  if (!run.employees.length) {
    run.summary.message('Bonuses were skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  const months = monthsInRange(fromDate, toDate);
  const plans: BonusPlan[] = ['draft', 'submitted', 'returned', 'approved', 'paid', 'with-salary', 'cancelled'];
  const counts: Record<string, number> = {};
  for (const plan of plans) {
    // The with-salary run is paid with the first month's salaries.
    const month = plan === 'with-salary' ? months[0] : rnd.pickOne(months);
    const type = rnd.pickOne(types);
    const monthFirst = `${month.slice(3)}-${month.slice(0, 2)}-01`;
    const createdOn = run.dateBetween(monthFirst < fromDate ? fromDate : monthFirst, toDate);
    const done = await run.attempt('Bonus runs', async () => {
      const created = await createBonusRun(
        {
          name: `${type.name} ${month}`,
          bonusTypeId: type._id,
          month,
          paymentMode: plan === 'with-salary' ? BonusPaymentMode.WITH_SALARY : BonusPaymentMode.SEPARATE,
          salaryMonth: plan === 'with-salary' ? month : null,
          remarks: 'Sample data',
        },
        user
      );
      const _id = created!._id as string;
      const createdAt = karachiTime(createdOn, 10);
      const submittedAt = karachiTime(run.later(createdOn, 1), 11);
      const decidedAt = karachiTime(run.later(createdOn, 2), 15);
      const fields: Record<string, Date> = {};
      const updates: Date[] = [];
      if (plan !== 'draft' && plan !== 'cancelled') {
        await submitBonusRun(_id, user);
        fields.submittedAt = submittedAt;
        updates.push(submittedAt);
      }
      if (plan === 'returned') {
        await returnBonusRun(_id, 'Please leave out staff on probation.', user);
        fields.returnedAt = decidedAt;
        updates.push(decidedAt);
      }
      if (plan === 'approved' || plan === 'paid' || plan === 'with-salary') {
        await approveBonusRun(_id, user);
        fields.approvedAt = decidedAt;
        updates.push(decidedAt);
      }
      if (plan === 'paid') {
        const paidOn = karachiTime(run.later(createdOn, 4), 0);
        await markBonusRunPaid(_id, paidOn, user);
        fields.paidOn = paidOn;
        updates.push(paidOn);
      }
      if (plan === 'cancelled') {
        await cancelBonusRun(_id, user);
        fields.cancelledAt = decidedAt;
        updates.push(decidedAt);
      }
      await backdate(BonusRuns, _id, createdAt, fields, updates);
      return _id;
    });
    if (done) counts[plan] = (counts[plan] ?? 0) + 1;
  }
  run.summary.add('Bonus runs in draft', (counts.draft ?? 0) + (counts.returned ?? 0));
  run.summary.add('Bonus runs submitted', counts.submitted ?? 0);
  run.summary.add('Bonus runs approved', counts.approved ?? 0);
  run.summary.add('Bonus runs paid', counts.paid ?? 0);
  run.summary.add('Bonus runs with salary', counts['with-salary'] ?? 0);
  run.summary.add('Bonus runs cancelled', counts.cancelled ?? 0);
}

// ---------------------------------------------------------------------------
// Salaries
// ---------------------------------------------------------------------------

async function addSalaries(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  if (!run.employees.length) {
    run.summary.message('Salaries were skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  const startedAt = new Date(Date.now() - 1000);
  let rows = 0;
  const createdRows: string[] = [];
  for (const month of monthsInRange(fromDate, toDate)) {
    const made = await run.attempt('Salary months', () => createMonthlySalaries(month, user));
    rows += made ?? 0;
    // Salary sheets are made at the end of the month (or on the last day of the range).
    let sheetDate = lastDateOfMonth(month);
    if (sheetDate > run.today) sheetDate = run.today;
    const created = (await Salaries.find(
      { month, createdAt: { $gte: startedAt } },
      { fields: { _id: 1 } }
    ).fetchAsync()) as Array<{ _id: string }>;
    for (const row of created) {
      await backdateRecord(Salaries, row._id, karachiTime(sheetDate, 18));
      createdRows.push(row._id);
    }
  }
  run.summary.add('Salary rows', rows);

  let adjusted = 0;
  for (const rowId of rnd.pickSome(createdRows, Math.min(3 * run.scale, createdRows.length))) {
    const done = await run.attempt('Salary adjustments', () =>
      updateSalary(
        rowId,
        {
          arrears: rnd.chance(0.6) ? rnd.between(1, 8) * 500 : 0,
          otherDeduction: rnd.chance(0.5) ? rnd.between(1, 4) * 250 : 0,
        },
        user
      )
    );
    if (done) adjusted += 1;
  }
  run.summary.add('Salary adjustments', adjusted);
}

// ---------------------------------------------------------------------------
// Training and competences
// ---------------------------------------------------------------------------

const passOrFail = (rnd: SampleRandom) =>
  rnd.chance(0.8) ? TrainingResult.PASS : TrainingResult.FAIL;

async function addTraining(run: Run) {
  const { rnd, user, fromDate, toDate, today } = run;
  const courses = (await TrainingCourses.find({ isActive: true }).fetchAsync()) as Array<{ _id: string; title: string }>;
  if (!courses.length) {
    run.summary.message('Training was skipped: there are no training courses. Generate Quality setup in base data first.');
    return;
  }
  if (!run.employees.length) {
    run.summary.message('Training was skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  const counts = { completed: 0, cancelled: 0, planned: 0, effectiveness: 0 };
  const attendeesOn = (date: string) =>
    rnd.pickSome(run.employedOn(date), rnd.between(4, 6)).map(item => item.person._id);
  const trainer = () => rnd.pickOne(['Dr. Asad Mehmood', 'Rescue 1122 team', 'Engr. Naveed Akhtar', 'HR team']);

  for (let round = 0; round < run.scale; round += 1) {
    for (let index = 0; index < 2; index += 1) {
      const date = run.dateBetween(fromDate, toDate);
      const attendees = attendeesOn(date);
      if (!attendees.length) continue;
      const course = rnd.pickOne(courses);
      const done = await run.attempt('Training sessions', async () => {
        const session = await createTrainingSession(
          {
            courseId: course._id,
            scheduledOn: karachiTime(date, 0),
            trainerName: trainer(),
            venue: rnd.pickOne(['Training hall', 'Langar khana', 'Main office']),
            attendeePersonIds: attendees,
          },
          user
        );
        const _id = session!._id as string;
        const results = attendees.map(personId => {
          const present = rnd.chance(0.85);
          return {
            personId,
            attendance: present ? TrainingAttendance.PRESENT : TrainingAttendance.ABSENT,
            result: present ? passOrFail(rnd) : null,
            score: present ? rnd.between(45, 98) : null,
          };
        });
        await completeTrainingSession(_id, session!.version as number, results, user);
        const completedAt = karachiTime(date, 17);
        const evaluatedOn = run.later(date, rnd.between(14, 30));
        for (const result of results) {
          if (result.attendance !== TrainingAttendance.PRESENT || !rnd.chance(0.7)) continue;
          const recorded = await run.attempt('Training effectiveness', () =>
            recordTrainingEffectiveness(
              _id,
              result.personId,
              { rating: rnd.between(2, 5), evaluatedOn: karachiTime(evaluatedOn, 0), remarks: 'Applies it on the job' },
              user
            )
          );
          if (recorded) counts.effectiveness += 1;
        }
        await backdate(
          TrainingSessions,
          _id,
          karachiTime(addCalendarDays(date, -10), 10),
          { completedAt },
          [completedAt, karachiTime(evaluatedOn, 12)]
        );
        const granted = (await EmployeeCompetences.find(
          { trainingSessionId: _id },
          { fields: { _id: 1 } }
        ).fetchAsync()) as Array<{ _id: string }>;
        for (const record of granted) await backdate(EmployeeCompetences, record._id, completedAt);
        return _id;
      });
      if (done) counts.completed += 1;
    }

    const cancelDate = run.dateBetween(fromDate, toDate);
    const cancelled = await run.attempt('Training sessions', async () => {
      const session = await createTrainingSession(
        {
          courseId: rnd.pickOne(courses)._id,
          scheduledOn: karachiTime(cancelDate, 0),
          trainerName: trainer(),
          attendeePersonIds: attendeesOn(cancelDate),
        },
        user
      );
      const _id = session!._id as string;
      await cancelTrainingSession(_id, 'Trainer not available', user);
      const createdAt = karachiTime(addCalendarDays(cancelDate, -10), 10);
      const cancelledAt = karachiTime(addCalendarDays(cancelDate, -1), 15);
      await backdate(TrainingSessions, _id, createdAt, { cancelledAt }, [cancelledAt]);
      return _id;
    });
    if (cancelled) counts.cancelled += 1;
  }

  // Planned just after the range.
  for (const offset of [rnd.between(3, 10), rnd.between(12, MAX_DAYS_AFTER_RANGE)]) {
    const date = addCalendarDays(toDate, offset);
    const planned = await run.attempt('Training sessions', async () => {
      const session = await createTrainingSession(
        {
          courseId: rnd.pickOne(courses)._id,
          scheduledOn: karachiTime(date, 0),
          trainerName: trainer(),
          venue: 'Training hall',
          attendeePersonIds: attendeesOn(toDate),
        },
        user
      );
      await backdate(TrainingSessions, session!._id as string, karachiTime(toDate, 10));
      return session!._id;
    });
    if (planned) counts.planned += 1;
  }
  run.summary.add('Training sessions completed', counts.completed);
  run.summary.add('Training sessions cancelled', counts.cancelled);
  run.summary.add('Training sessions planned', counts.planned);
  run.summary.add('Training effectiveness ratings', counts.effectiveness);

  // Competences recorded by hand: some verified, some expiring, some expired.
  const competencies = (await Competencies.find({ isActive: true }).fetchAsync()) as Array<{ _id: string }>;
  const jobRequirements = new Map(
    ((await Jobs.find({}, { fields: { _id: 1, requirements: 1 } }).fetchAsync()) as Array<{
      _id: string;
      requirements?: Array<{ competencyId: string; requiredLevel: number }>;
    }>).map(job => [job._id, job.requirements ?? []])
  );
  const competenceCounts = { recorded: 0, verified: 0, expiring: 0, expired: 0 };
  for (let index = 0; index < 6 * run.scale && competencies.length; index += 1) {
    const achieved = run.dateBetween(fromDate, toDate);
    const employee = run.someoneOn(achieved);
    if (!employee) continue;
    const required = jobRequirements.get(employee.person.employeeData?.jobId ?? '') ?? [];
    const requirement = required.length ? rnd.pickOne(required) : null;
    const competencyId = requirement?.competencyId ?? rnd.pickOne(competencies)._id;
    const kind = rnd.pickOne(['verified', 'verified', 'plain', 'expiring', 'expired'] as const);
    let expiresOn: Date | undefined;
    if (kind === 'expiring') expiresOn = karachiTime(addCalendarDays(today, rnd.between(5, 25)), 0);
    if (kind === 'expired') {
      const span = daysBetween(achieved, today);
      if (span >= 2) expiresOn = karachiTime(addCalendarDays(achieved, rnd.between(1, span - 1)), 0);
    }
    const done = await run.attempt('Competence records', async () => {
      const record = await recordCompetence(
        {
          personId: employee.person._id,
          competencyId,
          level: requirement ? Math.min(4, requirement.requiredLevel + rnd.between(-1, 1) || 1) : rnd.between(1, 4),
          achievedOn: karachiTime(achieved, 0),
          expiresOn,
          remarks: 'Certificate seen',
        },
        user
      );
      const _id = record!._id as string;
      const fields: Record<string, Date> = {};
      if (kind === 'verified') {
        await verifyCompetence(_id, user);
        fields.verifiedAt = karachiTime(run.later(achieved, 3), 12);
      }
      await backdate(EmployeeCompetences, _id, karachiTime(achieved, 11), fields, Object.values(fields));
      return _id;
    });
    if (!done) continue;
    competenceCounts.recorded += 1;
    if (kind === 'verified') competenceCounts.verified += 1;
    if (kind === 'expiring') competenceCounts.expiring += 1;
    if (kind === 'expired' && expiresOn) competenceCounts.expired += 1;
  }
  run.summary.add('Competence records', competenceCounts.recorded);
  run.summary.add('Competence records verified', competenceCounts.verified);
  run.summary.add('Competence records expiring soon', competenceCounts.expiring);
  run.summary.add('Competence records expired', competenceCounts.expired);
}

// ---------------------------------------------------------------------------
// Appraisals
// ---------------------------------------------------------------------------

type AppraisalPlan = 'draft' | 'returned' | 'submitted' | 'reviewed' | 'acknowledged' | 'closed' | 'cancelled';

const APPRAISAL_PLANS: AppraisalPlan[] = ['draft', 'returned', 'submitted', 'reviewed', 'acknowledged', 'closed', 'cancelled'];

async function addAppraisals(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  const annual = (await AppraisalTemplates.findOneAsync({ type: 'annual', isActive: true })) as
    | { _id: string }
    | undefined;
  const probation = (await AppraisalTemplates.findOneAsync({ type: 'probation', isActive: true })) as
    | { _id: string }
    | undefined;
  if (!annual && !probation) {
    run.summary.message('Appraisals were skipped: there are no active appraisal templates. Generate Quality setup in base data first.');
    return;
  }
  if (!run.employees.length) {
    run.summary.message('Appraisals were skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  const counts: Record<string, number> = {};

  const appraise = async (
    employee: { person: Employee; startDate: string },
    templateId: string,
    periodFrom: string,
    periodTo: string,
    plan: AppraisalPlan
  ) => {
    const createdOn = run.dateBetween(fromDate, toDate);
    const appraisal = await createAppraisal(
      {
        personId: employee.person._id,
        templateId,
        periodFrom: karachiTime(periodFrom, 0),
        periodTo: karachiTime(periodTo, 0),
      },
      user
    );
    const _id = appraisal!._id as string;
    const ratings = (appraisal!.ratings as Array<{ criterionId: string }>).map((item, index) => ({
      criterionId: item.criterionId,
      // A draft is left part-way through.
      rating: plan === 'draft' && index % 2 ? null : rnd.between(2, 5),
      comments: rnd.chance(0.4) ? rnd.pickOne(['Consistent', 'Can improve', 'Very good', 'Needs guidance']) : null,
    }));
    await updateAppraisal(
      _id,
      appraisal!.version as number,
      {
        periodFrom: karachiTime(periodFrom, 0),
        periodTo: karachiTime(periodTo, 0),
        ratings,
        strengths: 'Punctual and willing to help.',
        improvements: rnd.pickOne(['Record keeping', 'Communication with visitors', 'Time management']),
      },
      user
    );
    const steps: Date[] = [karachiTime(createdOn, 12)];
    const fields: Record<string, Date> = {};
    const step = (days: number, hour: number) => karachiTime(run.later(createdOn, days), hour);
    if (plan === 'cancelled') {
      await cancelAppraisal(_id, 'Employee moved to another job', user);
      fields.cancelledAt = step(1, 14);
      steps.push(fields.cancelledAt);
    } else if (plan !== 'draft') {
      await submitAppraisal(_id, user);
      fields.submittedAt = step(1, 11);
      steps.push(fields.submittedAt);
      if (plan === 'returned') {
        await returnAppraisal(_id, 'Please add comments for each rating.', user);
        fields.returnedAt = step(2, 15);
        steps.push(fields.returnedAt);
      } else if (plan !== 'submitted') {
        await reviewAppraisal(_id, 'Agreed with the ratings.', user);
        fields.reviewedAt = step(3, 15);
        steps.push(fields.reviewedAt);
        if (plan === 'acknowledged' || plan === 'closed') {
          const acknowledged = karachiTime(run.later(createdOn, 5), 0);
          await recordAppraisalAcknowledgement(_id, acknowledged, 'Thank you', user);
          steps.push(acknowledged);
        }
        if (plan === 'closed') {
          await closeAppraisal(_id, user);
          fields.closedAt = step(6, 16);
          steps.push(fields.closedAt);
        }
      }
    }
    await backdate(Appraisals, _id, karachiTime(createdOn, 10), fields, steps);
    return _id;
  };

  // Probation reviews for those on probation, in various states.
  if (probation) {
    const onProbation = run.employees.filter(
      item => item.person.employeeData?.employmentStatus === 'probation' && item.startDate <= toDate
    );
    const probationPlans: AppraisalPlan[] = ['draft', 'submitted', 'reviewed', 'acknowledged'];
    for (const [index, employee] of rnd.pickSome(onProbation, 4).entries()) {
      const end = employee.person.employeeData?.probationEndDate
        ? formatKarachiDate(new Date(employee.person.employeeData.probationEndDate))
        : toDate;
      const periodTo = end < employee.startDate ? employee.startDate : end;
      const done = await run.attempt('Probation reviews', () =>
        appraise(employee, probation._id, employee.startDate, periodTo, probationPlans[index])
      );
      if (done) counts.probation = (counts.probation ?? 0) + 1;
    }
  }

  if (annual) {
    const confirmed = run.employees.filter(
      item => item.person.employeeData?.employmentStatus !== 'probation' && item.startDate <= fromDate
    );
    for (let round = 0; round < run.scale; round += 1) {
      for (const [index, employee] of rnd.pickSome(confirmed, APPRAISAL_PLANS.length).entries()) {
        const plan = APPRAISAL_PLANS[index];
        const periodFrom = addCalendarDays(toDate, -364) < employee.startDate ? employee.startDate : addCalendarDays(toDate, -364);
        const done = await run.attempt('Appraisals', () => appraise(employee, annual._id, periodFrom, toDate, plan));
        if (done) counts[plan] = (counts[plan] ?? 0) + 1;
      }
    }
  }
  run.summary.add('Probation reviews', counts.probation ?? 0);
  run.summary.add('Appraisals in draft', (counts.draft ?? 0) + (counts.returned ?? 0));
  run.summary.add('Appraisals submitted', counts.submitted ?? 0);
  run.summary.add('Appraisals reviewed', counts.reviewed ?? 0);
  run.summary.add('Appraisals acknowledged', counts.acknowledged ?? 0);
  run.summary.add('Appraisals closed', counts.closed ?? 0);
  run.summary.add('Appraisals cancelled', counts.cancelled ?? 0);
}

// ---------------------------------------------------------------------------
// NCRs and disciplinary actions
// ---------------------------------------------------------------------------

type NcrPlan = 'open' | 'investigating' | 'action-planned' | 'implemented' | 'verified' | 'closed' | 'cancelled';

const NCR_PLANS: NcrPlan[] = ['open', 'investigating', 'action-planned', 'implemented', 'verified', 'closed', 'cancelled'];

const NCR_TOPICS = [
  { title: 'Kitchen left unclean after langar', source: NcrSource.COMPLAINT },
  { title: 'Late for duty three days in a row', source: NcrSource.OTHER },
  { title: 'Vehicle logbook not kept', source: NcrSource.INCIDENT },
  { title: 'Store issue without a signed form', source: NcrSource.INCIDENT },
  { title: 'Rude to a visitor at the gate', source: NcrSource.COMPLAINT },
  { title: 'Grievance about shift allocation', source: NcrSource.GRIEVANCE },
  { title: 'Weak ratings in last appraisal', source: NcrSource.APPRAISAL },
];

async function addNcrs(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  if (!run.employees.length) {
    run.summary.message('NCRs were skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  const counts: Record<string, number> = {};
  for (let round = 0; round < run.scale; round += 1) {
    for (const [index, plan] of NCR_PLANS.entries()) {
      const raised = run.dateBetween(fromDate, addCalendarDays(toDate, -Math.min(5, daysBetween(fromDate, toDate))));
      const employee = run.someoneOn(raised);
      if (!employee) continue;
      const topic = NCR_TOPICS[index % NCR_TOPICS.length];
      const done = await run.attempt('NCRs', async () => {
        const ncr = await createNcr(
          {
            title: topic.title,
            raisedOn: karachiTime(raised, 0),
            personId: employee.person._id,
            jobId: employee.person.employeeData?.jobId ?? null,
            source: topic.source,
            severity: rnd.pickOne([NcrSeverity.MINOR, NcrSeverity.MINOR, NcrSeverity.MAJOR, NcrSeverity.CRITICAL]),
            description: `${topic.title}. Reported to HR (sample data).`,
            rootCause: plan === 'open' ? null : 'Procedure not explained during induction.',
            isRestricted: plan === 'investigating' && rnd.chance(0.5),
          },
          NCR_ACCESS,
          user
        );
        const _id = ncr!._id as string;
        const steps: Date[] = [];
        const fields: Record<string, Date> = {};
        const at = (days: number, hour: number) => karachiTime(run.later(raised, days), hour);
        if (plan === 'cancelled') {
          await cancelNcr(_id, 'Raised twice', NCR_ACCESS, user);
          fields.cancelledAt = at(1, 12);
          steps.push(fields.cancelledAt);
        } else if (plan !== 'open') {
          await startNcrInvestigation(_id, NCR_ACCESS, user);
          steps.push(at(1, 11));
          if (plan !== 'investigating') {
            const owner = employee.person.employeeData?.reportsToPersonId ?? employee.person._id;
            for (const description of ['Explain the procedure again', 'Supervisor to check weekly for a month']) {
              await addNcrAction(
                _id,
                { description, ownerPersonId: owner, dueDate: karachiTime(addCalendarDays(raised, rnd.between(7, 21)), 0) },
                NCR_ACCESS,
                user
              );
              steps.push(at(2, 11));
            }
            await planNcrActions(_id, NCR_ACCESS, user);
            steps.push(at(2, 12));
            const actions = ((await Ncrs.findOneAsync(_id))?.actions ?? []) as Array<{ _id: string }>;
            const toComplete = plan === 'action-planned' ? actions.slice(0, 1) : actions;
            for (const action of toComplete) {
              await completeNcrAction(_id, action._id, karachiTime(run.later(raised, 4), 0), 'Done', NCR_ACCESS, user);
              steps.push(at(4, 15));
            }
            if (plan !== 'action-planned') {
              await markNcrImplemented(_id, NCR_ACCESS, user);
              steps.push(at(4, 16));
            }
            if (plan === 'verified' || plan === 'closed') {
              await verifyNcr(_id, true, karachiTime(run.later(raised, 5), 0), 'No repeat seen', NCR_ACCESS, user);
              steps.push(at(5, 12));
            }
            if (plan === 'closed') {
              await closeNcr(_id, NCR_ACCESS, user);
              fields.closedAt = at(5, 15);
              steps.push(fields.closedAt);
            }
          }
        }
        await backdate(Ncrs, _id, karachiTime(raised, 10), fields, steps);
        return _id;
      });
      if (done) counts[plan] = (counts[plan] ?? 0) + 1;
    }
  }
  NCR_PLANS.forEach(plan => run.summary.add(`NCRs ${plan.replace('-', ' ')}`, counts[plan] ?? 0));

  // Disciplinary actions: open and closed.
  let open = 0;
  let closed = 0;
  for (let index = 0; index < 4 * run.scale; index += 1) {
    const issued = run.dateBetween(fromDate, toDate);
    const employee = run.someoneOn(issued);
    if (!employee) continue;
    const close = index % 2 === 0;
    const done = await run.attempt('Disciplinary actions', async () => {
      const action = await createDisciplinaryAction(
        employee.person._id,
        {
          type: rnd.pickOne([
            DisciplinaryType.VERBAL_WARNING,
            DisciplinaryType.WRITTEN_WARNING,
            DisciplinaryType.SHOW_CAUSE,
            DisciplinaryType.FINAL_WARNING,
          ]),
          issuedOn: karachiTime(issued, 0),
          reason: rnd.pickOne(['Repeated late arrival', 'Absent without leave', 'Misconduct with a colleague']),
        },
        user
      );
      const _id = action!._id as string;
      const fields: Record<string, Date> = {};
      if (close) {
        const closedOn = karachiTime(run.later(issued, rnd.between(2, 10)), 0);
        await closeDisciplinaryAction(_id, 'Employee apologised; no repeat.', closedOn, user);
        fields.closedOn = closedOn;
      }
      await backdate(DisciplinaryActions, _id, karachiTime(issued, 11), {}, Object.values(fields));
      return _id;
    });
    if (done && close) closed += 1;
    else if (done) open += 1;
  }
  run.summary.add('Disciplinary actions open', open);
  run.summary.add('Disciplinary actions closed', closed);
}

// ---------------------------------------------------------------------------
// Audits
// ---------------------------------------------------------------------------

type AuditPlan = 'completed-ncr' | 'completed' | 'in-progress' | 'planned' | 'cancelled';

async function addAudits(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  const checklists = (await AuditChecklists.find({ isActive: true }).fetchAsync()) as Array<{
    _id: string;
    name: string;
  }>;
  if (!checklists.length) {
    run.summary.message('Audits were skipped: there are no audit checklists. Generate Quality setup in base data first.');
    return;
  }
  const jobs = (await Jobs.find({}, { fields: { _id: 1 } }).fetchAsync()) as Array<{ _id: string }>;
  const counts: Record<string, number> = {};
  const plans: AuditPlan[] = ['completed-ncr', 'completed', 'in-progress', 'planned', 'cancelled'];
  for (const plan of plans) {
    const date =
      plan === 'planned'
        ? addCalendarDays(toDate, rnd.between(5, MAX_DAYS_AFTER_RANGE))
        : run.dateBetween(fromDate, toDate);
    const checklist = rnd.pickOne(checklists);
    const auditor = run.someoneOn(toDate);
    const done = await run.attempt('Audits', async () => {
      const audit = await createHrAudit(
        checklist._id,
        {
          title: `${checklist.name} ${monthOf(date)}`,
          auditDate: karachiTime(date, 0),
          auditorPersonId: auditor?.person._id ?? null,
          jobIds: jobs.length ? rnd.pickSome(jobs, rnd.between(1, Math.min(3, jobs.length))).map(job => job._id) : [],
        },
        user
      );
      const _id = audit!._id as string;
      const createdAt = karachiTime(plan === 'planned' ? toDate : addCalendarDays(date, -7), 10);
      const fields: Record<string, Date> = {};
      const steps: Date[] = [];
      if (plan === 'cancelled') {
        await cancelHrAudit(_id, 'Postponed to next quarter', user);
        fields.cancelledAt = karachiTime(addCalendarDays(date, -1), 12);
        steps.push(fields.cancelledAt);
      } else if (plan !== 'planned') {
        await startHrAudit(_id, user);
        fields.startedAt = karachiTime(date, 9);
        steps.push(fields.startedAt);
        await runAuditAutoChecks(_id, user);
        steps.push(karachiTime(date, 10));
        const current = await HrAudits.findOneAsync(_id);
        const open = (current?.findings ?? []).filter(finding => !finding.result);
        const recordCount = plan === 'in-progress' ? Math.ceil(open.length / 2) : open.length;
        for (const [index, finding] of open.slice(0, recordCount).entries()) {
          let result: string = rnd.chance(0.8) ? AuditFindingResult.CONFORM : AuditFindingResult.OBSERVATION;
          if (plan === 'completed-ncr' && index === 0) result = AuditFindingResult.NONCONFORM;
          await recordAuditFinding(
            _id,
            finding._id,
            result,
            result === AuditFindingResult.CONFORM ? null : 'Not followed on the day of the audit.',
            user
          );
          steps.push(karachiTime(date, 11));
        }
        if (plan === 'completed-ncr') {
          const latest = await HrAudits.findOneAsync(_id);
          const nonconform = (latest?.findings ?? []).find(
            finding => finding.result === AuditFindingResult.NONCONFORM && !finding.ncrId
          );
          if (nonconform) {
            const ncr = await raiseNcrFromAuditFinding(_id, nonconform._id, { severity: NcrSeverity.MAJOR }, NCR_ACCESS, user);
            steps.push(karachiTime(date, 14));
            if (ncr) {
              await backdate(Ncrs, ncr._id as string, karachiTime(date, 14));
              counts.ncrs = (counts.ncrs ?? 0) + 1;
            }
          }
        }
        if (plan.startsWith('completed')) {
          await completeHrAudit(_id, user);
          fields.completedAt = karachiTime(date, 16);
          steps.push(fields.completedAt);
        }
      }
      await backdate(HrAudits, _id, createdAt, fields, steps);
      return _id;
    });
    if (done) counts[plan] = (counts[plan] ?? 0) + 1;
  }
  run.summary.add('Audits completed', (counts.completed ?? 0) + (counts['completed-ncr'] ?? 0));
  run.summary.add('Audits in progress', counts['in-progress'] ?? 0);
  run.summary.add('Audits planned', counts.planned ?? 0);
  run.summary.add('Audits cancelled', counts.cancelled ?? 0);
  run.summary.add('NCRs raised from audits', counts.ncrs ?? 0);
}

// ---------------------------------------------------------------------------
// Inductions and acknowledgements
// ---------------------------------------------------------------------------

async function addInductions(run: Run) {
  const { rnd, user, fromDate, toDate } = run;
  if (!run.employees.length) {
    run.summary.message('Inductions were skipped: there are no employees. Generate Employees in base data first.');
    return;
  }
  const employeeIds = run.employees.map(item => item.person._id);
  const inductions = (await Inductions.find({
    personId: { $in: employeeIds },
    status: InductionStatus.OPEN,
  }).fetchAsync()) as Array<{
    _id: string;
    startedOn: Date;
    items: Array<{ _id: string; completedOn?: Date | null }>;
  }>;
  let items = 0;
  let completed = 0;
  for (const induction of inductions) {
    const started = formatKarachiDate(new Date(induction.startedOn));
    if (started > toDate) continue;
    const pending = induction.items.filter(item => !item.completedOn);
    const roll = rnd.random();
    // Half finish, a third get part-way, the rest stay as they are.
    let take = 0;
    if (roll < 0.5) take = pending.length;
    else if (roll < 0.85) take = Math.ceil(pending.length / 2);
    const first = started > fromDate ? started : fromDate;
    const dates = pending
      .slice(0, take)
      .map(() => run.dateBetween(first, toDate))
      .sort();
    let done = 0;
    for (const [index, item] of pending.slice(0, take).entries()) {
      const ok = await run.attempt('Induction items', () =>
        completeInductionItem(induction._id, item._id, karachiTime(dates[index], 0), null, user)
      );
      if (ok) done += 1;
    }
    items += done;
    if (done && done === pending.length) {
      completed += 1;
      await backdateRecord(Inductions, induction._id, induction.startedOn, {
        completedAt: karachiTime(dates[dates.length - 1], 15),
      });
    }
  }
  run.summary.add('Induction items completed', items);
  run.summary.add('Inductions completed', completed);

  // Acknowledgements of the current revision of each document.
  const documents = (await HrDocuments.find({
    status: 'active',
    currentRevisionId: { $exists: true },
  }).fetchAsync()) as Array<{ _id: string; effectiveDate?: Date | null }>;
  let acknowledgements = 0;
  for (const document of documents) {
    const effective = document.effectiveDate ? formatKarachiDate(new Date(document.effectiveDate)) : fromDate;
    const first = effective > fromDate ? effective : fromDate;
    if (first > toDate) continue;
    const audience = await getHrDocumentAudience(document._id);
    const chosen = rnd.pickSome(audience, Math.ceil(audience.length * 0.6));
    for (let index = 0; index < chosen.length; index += 5) {
      const date = run.dateBetween(first, toDate);
      const added = await run.attempt('Document acknowledgements', () =>
        recordHrDocumentAcknowledgements(document._id, chosen.slice(index, index + 5), karachiTime(date, 0), user)
      );
      acknowledgements += added ?? 0;
    }
  }
  run.summary.add('Document acknowledgements', acknowledgements);
}

// ---------------------------------------------------------------------------
// SOP findings
// ---------------------------------------------------------------------------

/**
 * Checks the approved SOP rules, as the nightly job does (standard checks need
 * no AI), then dismisses one finding and raises an NCR from another. Findings
 * reflect the data as it is now, not the range.
 */
async function addSopFindings(run: Run) {
  const { user } = run;
  const approved = await SopRules.find({ status: SopRuleStatus.APPROVED }).countAsync();
  if (!approved) {
    run.summary.message('SOP findings were skipped: there are no approved SOP rules. Generate SOP rules in base data first.');
    return;
  }
  const result = await run.attempt('SOP rule checks', () => checkSopRules(user));
  if (!result) return;
  run.summary.add('SOP rules checked', result.rules);
  run.summary.add('SOP findings', result.findings);
  if (result.failed) {
    run.summary.message(`${result.failed} SOP rule(s) could not be checked; see each rule's last error.`);
  }
  const open = (await SopFindings.find(
    { status: SopFindingStatus.OPEN, ncrId: { $exists: false } },
    { limit: 10 }
  ).fetchAsync()) as Array<{ _id: string; refType: string }>;
  const forNcr = open.find(finding => finding.refType === SopFindingRefType.PERSON) ?? open[0];
  if (forNcr) {
    const ncr = await run.attempt('NCRs from SOP findings', () =>
      raiseNcrFromSopFinding(forNcr._id, { severity: NcrSeverity.MINOR }, NCR_ACCESS, user)
    );
    run.summary.add('NCRs raised from SOP findings', ncr ? 1 : 0);
  }
  const toDismiss = open.find(finding => finding._id !== forNcr?._id);
  if (toDismiss) {
    const dismissed = await run.attempt('SOP findings dismissed', () =>
      dismissSopFinding(toDismiss._id, 'Accepted exception: on approved leave', user)
    );
    run.summary.add('SOP findings dismissed', dismissed ? 1 : 0);
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export async function addHrEmployeesTransactionalData(
  input: TransactionalRangeInput<HrEmployeesTransactionalOption>,
  user: SampleDataUser,
  options?: { seed?: number; today?: string }
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const today = options?.today ?? todayInKarachi();
  assertRange(input.fromDate, input.toDate, today);
  const include = new Set(input.include ?? []);
  const run = new Run(user, createSampleRandom(options?.seed), input.fromDate, input.toDate, today);
  run.employees = await loadEmployees();

  // Leave comes before attendance, so approved full day leave is left
  // unmarked; loans and bonuses before salaries, so the month's salary rows
  // deduct the installments and pay the with-salary bonuses.
  if (include.has('LEAVES')) await addLeaves(run);
  if (include.has('ATTENDANCE')) await addAttendance(run);
  if (include.has('LOANS')) await addLoans(run);
  if (include.has('BONUSES')) await addBonuses(run);
  if (include.has('SALARIES')) await addSalaries(run);
  if (include.has('TRAINING')) await addTraining(run);
  if (include.has('APPRAISALS')) await addAppraisals(run);
  if (include.has('NCRS')) await addNcrs(run);
  if (include.has('AUDITS')) await addAudits(run);
  if (include.has('INDUCTIONS')) await addInductions(run);
  if (include.has('SOP_FINDINGS')) await addSopFindings(run);

  return run.result();
}
