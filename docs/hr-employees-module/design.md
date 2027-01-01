# HR - Employees Module: Technical Design

Audience: developers and maintainers. End users should read the [user manual](user-manual.md).

The HR - Employees module (menu: **381-A Operations > HR - Employees**, path `/hr-employees`) manages the organisation's paid employees. It covers:

- **Core HR:** the employee record, jobs, the employment lifecycle (hire, confirm, change job, change pay, exit, rejoin) and its history.
- **Time and attendance:** the job roster, kiosk attendance, the monthly attendance report and leave.
- **Payroll:** monthly salary sheets, benefits, loans and salary advances (with write-offs), bonus runs and printed receipts.
- **Quality (QMS):** competences and the skills matrix, training, controlled documents, induction checklists, appraisals, corrective actions (NCRs), disciplinary records, internal audits and a KPI dashboard with a "needs attention" list.

It is a sibling of **HR - Karkuns** (`/hr-karkuns`). Both modules work on the shared `common-people` collection, but each has its own permissions, user groups, audit log and screens. Migration 10 split the old single HR module into the two (`business-logic/hr-common/split-hr-module.ts`).

## Contents

- [Design principles](#design-principles)
- [Who is an employee](#who-is-an-employee)
- [Module shell and navigation](#module-shell-and-navigation)
- [Core HR](#core-hr)
- [Time and attendance](#time-and-attendance)
- [Leave](#leave)
- [Payroll](#payroll)
- [Quality management (QMS)](#quality-management-qms)
- [HR files](#hr-files)
- [Settings](#settings)
- [Scheduled jobs](#scheduled-jobs)
- [Permissions](#permissions)
- [Audit logs](#audit-logs)
- [Reports and exports](#reports-and-exports)
- [Migrations and indexes](#migrations-and-indexes)
- [Testing](#testing)
- [Where things live](#where-things-live)
- [Known limitations](#known-limitations)

## Design principles

1. **Permissions decide who; business logic decides what is valid.** Business logic checks data integrity only: legal status moves, amounts, dates, uniqueness. It never has a "who" rule such as "the requester cannot approve". Duties are separated by giving permissions to different users and groups.
2. **Every change has a history.** Employment changes write append-only `hr-employment-events`. Workflow documents (leave, loans, write-offs, bonus runs, document revisions, appraisals, NCRs, audits) move status through `moveStatus()` (`business-logic/purchasing/internal.ts`), guarded by a `version` field, and write an audit log. A stale move fails with `CONFLICT` ("changed by someone else. Reload and try again").
3. **Computed, never stored.** Leave balances, loan outstanding amounts, competence gaps, the skills matrix, acknowledgement status and dashboard figures are worked out when read. Only snapshots meant for printing are stored, such as a salary row's opening and closing loan balance.
4. **A loan or bonus belongs to the person, not the job.** A job id on a salary row or bonus line is only a snapshot, so a job change never resets a loan.
5. **Layering follows `docs/api-design-guidelines.md`.** Collections, then business logic (plain functions that throw `GraphQLError`), then thin resolvers that only check access and call one business-logic function. Multi-document writes use `runInTransaction`.
6. **Files go to object storage.** Every QMS file is stored in the private `hr-files` folder through presigned URLs, never in Mongo and never in the DMS.

## Who is an employee

Employees are people (`common-people`) with an `employeeData` sub-document (`schemas/people/employee.ts`).

- `HR_EMPLOYEE_SELECTOR` (`business-logic/hr-common/hr-person-roles.ts`) is `isEmployee: true` **or** a non-empty `employeeData.employmentStatus`. It therefore also matches former employees, because exiting clears `isEmployee` but keeps `employeeData`.
- `assertHrPersonRole()` (`hr-common/hr-people.ts`) throws `NOT_FOUND` ("Employee not found.") for a person outside the module's role. This keeps karkun-only records out of HR - Employees, and the reverse.
- Every employee is also a karkun: hire and rejoin set `isKarkun: true`, and exit never clears it.
- **Multan only.** The employees list (`searchHrEmployees`) and the HR pickers limit people to the city location named Multan (`findMultanCityLocation()` in `business-logic/common/people/picker-people.ts`). This covers candidates, current employees, reports-to, auditors and leave check-with. The Permissions page's karkun picker is the exception: it has no city filter.
- Records with no `employmentStatus` (from before the lifecycle existed) count as `confirmed` if `isEmployee`, otherwise as `exited` if they have a start date (`getEmploymentStatus`).

`employeeData` fields:

| Field | Notes |
|---|---|
| `jobId` | The current job. It is changed only through `changeEmployeeJob`. |
| `employmentStatus` | `probation` / `confirmed` / `exited` |
| `employmentStartDate` | The start of the **current** period. Earlier periods live in the events. |
| `employmentEndDate`, `probationEndDate`, `confirmationDate` | |
| `workingDays[]` | `Sat`…`Fri`. Missing or null means every day, and choosing all seven is stored as null. |
| `reportsToPersonId` | A Multan karkun other than the employee. It tells HR whom to check with and grants nothing. |
| `salary`, `benefits[{benefitTypeId, amount}]` | The current pay. History is in `joined` / `rejoined` / `pay-changed` events. |
| `bankAccountDetails` | |
| `cardBarcodeId`, `cardBarcodeGeneratedAt` | The employee card. Exit unsets both. |

## Module shell and navigation

- `ModuleNames.hrEmployees = 'HR - Employees'`, `ModulePaths.hrEmployees = '/hr-employees'`. The module sits under the **381-A Operations** group of the header (`main-layout/header-content.tsx`).
- `isModuleAccessible` shows the module to any user whose effective permissions include one that starts with `hr-employees`. Effective permissions are the user's own, plus their user groups', plus their committees' (`admin/users/effective-access.ts`, resolved in `get-user.ts`).
- `main-content.tsx` and `sidebar-content.tsx` lazy-load `modules/hr-employees/router` and `sidebar`. Exports are in `modules/hr-employees/index.ts`. The router has no index route, so a bare `/hr-employees` shows an empty page.
- Paths are in `submodule-paths.ts`, sidebar names in `submodule-names.ts`, and routes in `router.tsx`.

Sidebar (`sidebar.tsx`):

| Group | Items |
|---|---|
| (top) | Employees |
| Time & Attendance | Job Roster, Attendance Report, Leaves |
| Payroll | Loans, Write-offs, Bonuses, Salary Sheets |
| Quality | Dashboard, Skills Matrix, Expiring Competences, Training, Documents, Appraisals, Corrective Actions, Audits |
| Setup | Jobs, Leave Types, Bonus Types, Benefit Types, Competencies, Training Courses, Induction Templates, Appraisal Templates, Audit Checklists |
| Administration | Audit Logs, Permissions |

The sidebar shows every item to everyone who can open the module. Pages and buttons are hidden by permission-aware hooks: `use-leave-access.ts`, `common/payments/payments-display.ts` (`usePaymentsAccess`) and `common/qms/qms-display.ts` (`useQmsAccess`). The GraphQL directives are the real check.

**Transcribe tool.** The layout (`main-layout/logged-in-route.tsx`) shows a **Transcribe** button (only a microphone icon) on every page, before Help. It is shared with other modules (`modules/common/transcription/`), and dictation runs in the browser (see the Correspondence [design](../correspondence-module/design.md)). Nothing is saved. Translating goes through the module's own `translateHrText` mutation (`hr-employees-ai/translate-text.ts`, `HR_USE_AI_ASSISTANT`), with its assistant's model and output limit and the shared budgets, and is logged as `translation`.

## Core HR

### Employees

GraphQL is in `graphql-api/hr-employees/employee/`:
- `pagedHrEmployees(filter: HrEmployeeFilter)`, `hrEmployeeById`, `hrEmployeesById`, `hrJobEmployees(jobId)`, all gated by view or manage;
- `pagedHrEmployeeCandidateKarkuns`, gated by manage;
- `updateHrEmployee`, `setHrEmployeeEmploymentInfo`, `setHrEmployeeProfileImage` and `add/removeHrEmployeeAttachment`, gated by manage.

`HrEmployeeFilter` takes name, CNIC, phone, blood group, job, `employmentStatus`, `probationEndingWithinDays` and `withoutProbationAppraisal`.

- **The list shows current employees only.** The search ORs on `isEmployee: true`. Former employees open by URL and appear in the Add Employee picker, which rejoins them.
- **List status filter:**
  - Probation;
  - Probation ending in 30 days, which includes overdue ones;
  - Probation ending in 30 days with no appraisal (`filterWithoutProbationAppraisal`);
  - Confirmed.
- **Gear menu:** Print Selected (`/employees/print-list`) and Download Selected (`downloadReport('Karkuns', ids)`, the shared karkun export).
- **Add Employee** opens a `PersonPickerDrawer` of Multan karkuns who are not employees. Picking one opens `StartEmploymentModal`, which hires or rejoins depending on whether the person was employed before.
- **Edit page** (`employees/edit/edit-form.tsx`), with URL-synced tabs (`?default-active-tab=`):

| Tab | Key | Contents |
|---|---|---|
| General Info | `general` | personal, contact, ehad and education details; picture |
| Employment Info | `employment` | status, job and dates (read-only) with the lifecycle buttons; Salary & Benefits; Schedule & Reporting (working days, reports to); Dates & Bank Details |
| History | `history` | timeline of `employmentEventsByPersonId` |
| Leaves | `leaves` | balances, requests and adjustments |
| Loans & Bonuses | `loans` | the person's loans and bonus lines |
| Quality | `competence` | shown only when `useQmsAccess().canView`; see [QMS](#employee-page-quality-tab) |
| Salary Sheets | `salaries` | `pagedSalariesByKarkun` |
| File Attachments | `attachments` | the person's general attachments |

`setEmployeeInfo` (`employee-info.ts`) makes plain corrections: dates, bank details, working days and reports-to. It cannot change status or job. It writes no event, and it locks today's roster first when working days or dates change.

### Jobs

`hr-jobs` (`schemas/hr/job.ts`):
- `name`, `urduName`, `description`;
- `startTime` and `endTime` (Karachi time; `startTime` decides present or late);
- `responsibilities`;
- `requirements[{competencyId, requiredLevel 1–4, isMandatory}]`.

There are no separate job shifts.

- **Logic** (`jobs.ts`):
  - `createJob` and `updateJob`;
  - `countJobEmployees`, which counts everyone who ever had the job;
  - `removeJob`, refused while anyone has the job or the job has roster history.
- **Requirements:** `setJobRequirements(jobId, requirements, responsibilities)`, in `competencies.ts`.
- **API:** `allJobs` and `jobById` are gated by view, manage or view setup. The mutations need `HR_MANAGE_EMPLOYEES_SETUP_DATA`.
- **UI:** Setup → Jobs is a single table with:
  - the Edit Job modal;
  - a Requirements modal, which also holds the Responsibilities text;
  - an expandable row listing current employees (`employees-panel.tsx`);
  - the Employment Settings gear.

### Employment lifecycle

The functions are in `employment-lifecycle.ts`, plus `changeEmployeePay` in `employee-pay.ts`. Each one runs in `runInTransaction`: it updates the person through the person-update path, so person-change tracking still works, and appends one event to `hr-employment-events`. Events are never edited or deleted.

| Function | Allowed from | Effect | Event |
|---|---|---|---|
| `hireEmployee` | never employed (an exited person must rejoin) | `isEmployee`, `isKarkun` true; job, start date, pay; status `probation` (end date defaults to start + `defaultProbationMonths`) or `confirmed` (confirmation date = start) | `joined` |
| `rejoinEmployee` | `exited` | as hire; the start date can't be before the previous end date; cancels an unfinished induction | `rejoined` |
| `confirmEmployee` | `probation` | `confirmed`, `confirmationDate` ≥ start | `confirmed` |
| `changeEmployeeJob` | probation, confirmed | new `jobId`; locks today's roster for both jobs, so the move shows from tomorrow | `job-changed` `{fromJobId, toJobId}` |
| `changeEmployeePay` | any employment record | pay from the first day of the chosen month; re-syncs salary rows from that month; returns skipped approved months | `pay-changed` |
| `exitEmployee` | probation, confirmed | `isEmployee` false, `exited`, end date ≥ start, card barcode unset; locks today's roster | `exited` with `exitReason` |

- **Exit reasons:** `resigned`, `terminated`, `retired`, `deceased`, `other` (`constants/hr/employment.ts`).
- **API:** `graphql-api/hr-employees/employment/`. The mutations need `HR_MANAGE_EMPLOYEES`. `employmentEventsByPersonId` needs view or manage, and `pagedHrReportsToKarkuns` needs manage.
- **Induction:** hire and rejoin call `startInductionForNewEmployee` in the same transaction (see [Induction](#induction-checklists)).
- **Warnings that never block:**
  - The confirm modal warns about an unfinished induction and shows the probation appraisal, or warns that there is none. It reads `hrEmployeeConfirmationInfo` (`HR_MANAGE_EMPLOYEES`): the count of open induction items and the appraisal's period, status, overall rating and rating label. It doesn't read the induction or appraisal queries, so it needs no quality permission.
  - The exit modal warns about an outstanding loan balance. It reads `hrEmployeeExitInfo` (`HR_MANAGE_EMPLOYEES`), which returns only the total owed, not the loan queries.
- **Pay history:** `getPayForMonth` rebuilds pay for any month from the joined, rejoined and pay-changed events, and payroll uses it. Migration 12 backfilled pay events from the salary-sheet history.

## Time and attendance

### Roster

`hr-employee-day-attendances` (`schemas/hr/employee-day-attendance.ts`) holds one document per job per date, with a unique `{jobId, date}` index created at runtime by `ensureEmployeeRosterIndexes`. Each `employees[]` entry has `employeeId`, `name`, `attendance` (`present | late | absent`), `attendanceUpdatedAt/By`, `checkInAt` and `checkOutAt`.

- An employee is on their job's roster on days they are employed and that are among their working days.
- **Locking:**
  - a day's roster is written ("locked") at the start of the day by the `create-employee-day-attendances` job;
  - it is also locked on demand when read, and before any change to a job, working days, dates or an exit (`lockTodayForJobs`).
  - Future days are computed live; `getJobRosterDays` returns at most 14 days.
- Approved full-day leave takes the person off the day. Half-day leave keeps them expected.
- **No manual edits.** Migration 13 dropped manual day overrides.

### Attendance

1. The attendance kiosk (`business-logic/hr-karkuns/attendance-kiosk.ts`, REST in `setup-attendance-endpoints.ts`, face identification) sets `checkInAt` and `checkOutAt` on today's entry, once each.
2. `mark-employee-absences` (04:00) marks yesterday's unmarked entries:
   - present when the check-in is at or before the job start + 15 minutes (`LATE_GRACE_MINUTES`), or when the job has no start time;
   - late when the check-in is after that;
   - absent when there was no check-in, unless the person was on full-day leave.
3. **Leave hooks:**
   - approving a leave clears absences on its full-day dates (`clearAbsencesForLeave`);
   - cancelling an approved leave re-marks past days from check-ins (`markCancelledLeaveDays`).
4. `getEmployeeAttendanceSheet({month, jobId?})` returns, per employee and job:
   - days on roster, present, late, absent, unmarked;
   - leave days, where a half day counts as 0.5;
   - the percentage: (present + late) ÷ (rostered days not on full-day leave).

API (`graphql-api/hr-employees/employee-roster/`): `jobRosterDays` and `employeeAttendanceSheet`, gated by `HR_VIEW_TIME_ATTENDANCE`, `HR_MANAGE_LEAVES` or `HR_APPROVE_LEAVES`. There are no mutations. HR can't mark attendance by hand.

UI:
- **Job Roster:** a job, a start date, and a 3-day or week view.
- **Attendance Report:** a job filter and a month, with a print menu (employees list, or the attendance sheet at `/attendance-report/print-attendance-sheet`).

## Leave

Collections:
- `hr-leave-types`: `name`, `annualEntitlementDays` (0–366), `isPaid`, `allowCarryForward`, `maxCarryForwardDays` (empty means no limit), `isActive`.
- `hr-leave-requests`:
  - `personId`, `leaveTypeId`, `fromDate`/`toDate` (inclusive, within one calendar year), `halfDay`, `days` (fixed at creation), `reason`, `status`;
  - the optional check-with record: `confirmedWithPersonId`, `confirmedOn`, `confirmationRemarks`;
  - approve, reject and cancel stamps, and `version`.
- `hr-leave-adjustments`: `personId`, `leaveTypeId`, `year`, `days` (±, whole or half, non-zero), `reason`.

Statuses: `submitted → approved | rejected`, and `submitted | approved → cancelled`. Recording the check does not change the status.

Logic (`leaves.ts`):
- `countLeaveDays` counts only the employee's working days. There is no holiday calendar, because the organisation operates every day. A half day must be a single day.
- `createLeaveRequest`:
  - current employees and active types only;
  - no crossing a year boundary;
  - more than 0 days;
  - no overlap with the person's submitted or approved requests.
- **Balance** (`getLeaveBalances`):
  - entitlement: the annual days, pro-rated from the current employment start in the joining year and rounded to 0.5;
  - plus carry-forward: last year's remainder, capped, when allowed;
  - plus adjustments;
  - minus approved days.
  - Submitted days show separately as pending.
- **Over-balance:** for paid types only, it **warns, never blocks** (`balanceWarning`, which counts pending requests). The warning shows on the request and again on approval.
- `recordLeaveConfirmation` works on submitted requests only and needs a Multan karkun.
- Types and adjustments write audit logs. A used leave type can't be removed, only deactivated.

API (`graphql-api/hr-employees/leave/`):
- **Reads:** need any leave permission. Leave types can also be read with the setup permission.
- `leaveDaysCount` and the pickers need `HR_MANAGE_LEAVES`.
- Create, record check, cancel and adjustments need `HR_MANAGE_LEAVES`. Approve and reject need `HR_APPROVE_LEAVES`. Reading leave types needs a leave permission or view or manage setup data; changing them needs `HR_MANAGE_EMPLOYEES_SETUP_DATA`.

UI:
- the Leaves list (defaults to Submitted), a New Leave Request modal with a live working-day count, and a request page with Record Check, Approve, Reject and Cancel Leave;
- the employee Leaves tab, with balances by year, requests and adjustments;
- Setup → Leave Types.

## Payroll

Payroll months are `MM-yyyy` strings (`payroll-months.ts`, Karachi time). `isEmployedInMonth` counts anyone whose employment overlaps the month, so people who join or leave mid-month are included (`payroll-people.ts`).

### Salary sheets

`hr-salaries` (`schemas/hr/salary.ts`) has one row per person per month, with a unique `{karkunId, month}` index.

- **Fields:**
  - `karkunId` and `jobId` (a snapshot);
  - `month`, `salary`;
  - `benefits[{benefitTypeId, amount}]`;
  - `arrears`, `otherDeduction`;
  - `loanDeductions[{loanId, amount}]`;
  - `bonuses[{bonusId, runId, name, amount}]`;
  - `netPayment`.
- **Worked out:** `loanDeduction` (the total of `loanDeductions`), plus the snapshots `openingLoan`, `newLoan` and `closingLoan`, taken from the ledger (`getPersonLoanSnapshot`). Legacy rows keep the loan figures entered by hand.
- **`netPayment`** (`salary-rows.ts`, `computeNetPayment`) = salary + arrears + with-salary benefits + bonuses − loanDeduction − otherDeduction, rounded to 2 decimals. Benefits paid separately are not included.

**Creating rows** (`create-monthly-salaries.ts`): `createMonthlySalaries(month)`.
- Runs on the 1st at 02:00 for the current month, and from the **Create Missing Salaries** action for the selected month.
- Each person employed in the month who has a job gets a row in one transaction. People who already have a row are skipped, and existing rows are never changed.
- Pay comes from `getPayForMonth`.
- **Loan deductions** come from `getDueLoanDeductions`: active loans whose `startMonth` ≤ the month, oldest disbursement first, each deducting min(installment, outstanding). They are posted as `repayment` / `salary` ledger entries with `salaryId`, then `syncLoanSettlement` runs.
- Approved with-salary bonuses for the month are attached (`attachBonusesToSalary`).

**Editing** (`salaries.ts`, `updateSalary`):
- Arrears and other deduction must be ≥ 0.
- **Changing salary or a benefit on a row changes the employee's pay from that month on.** It calls `changeEmployeePay`, which records a `pay-changed` event remarked "Changed on the salary sheet." If the new values already equal that month's pay, it only brings the row in line.
- **Loan deductions:**
  - each loan appears once and must belong to the person;
  - only active loans, unless the loan was already on the row;
  - each is capped at outstanding + what this row already deducted;
  - the old repayments are replaced.
- Every edit clears `approvedOn` / `approvedBy`.

**Deleting** (`deleteSalaries`, `deleteAllSalaries`, both `@superAdminOnly`):
- removes the rows' loan repayments, which can reopen a settled loan;
- detaches with-salary bonuses, which moves a paid run back to approved;
- refreshes the person's later rows.

API (`graphql-api/hr-employees/salary/`):

| Operation | Permission |
|---|---|
| `pagedSalariesByKarkun`, `salariesByMonth`, `salariesByIds` | `HR_VIEW_PAYROLL` / `HR_MANAGE_PAYROLL` |
| `createSalaries`, `updateSalary` | `HR_MANAGE_PAYROLL` |
| `deleteSalaries`, `deleteAllSalaries` | super admin only |

UI (`salary-sheets/`):
- **Controls:** a job and month selector, and a table that highlights values that changed from last month.
- **Actions menu:**
  - Create Missing Salaries;
  - Download as CSV (built in the browser);
  - Print Salary Receipts (selected rows);
  - Print Benefit Receipts (one entry per separately paid benefit type);
  - Delete Selected and Delete All (current month only).
- **Update Salary modal:** salary, one field per benefit, other deduction, arrears, bonuses (read-only) and one deduction per deductible loan.
- **Receipts:** four per page, and rows with a zero amount are skipped.

### Benefits

`hr-benefit-types`: `name` (unique), `payment` (`separate` = its own receipt, `with-salary` = part of net pay), `isActive`.

- Benefit lines sit on `employeeData.benefits` (the current pay) and on salary rows (the monthly snapshot).
- A used type can't be removed, only deactivated.
- The API (`graphql-api/hr-employees/benefit-type/`) reads with view, manage or setup, and writes with the setup permission.
- Migration 12 seeded **Rashan Madad** (paid separately) and moved the old `rashanMadad` salary field into benefit lines.

### Loans and salary advances

Collections:
- `hr-loans`:
  - `personId`, `loanType` (`loan | salary-advance`), `amount`, `installmentAmount`, `startMonth`, `reason`, `status`;
  - stamps for each step, `isLegacy` and `version`;
  - **no stored balance**.
- `hr-loan-transactions`: the ledger and the **only** source of balances.
  - `loanId`, `personId`, `month`, `date`, `amount`;
  - `type` (`disbursement | repayment | adjustment | write-off`);
  - `source` (`salary | manual | migration`), `salaryId`, `writeOffId`, `remarks`.
  - Outstanding = disbursements + adjustments (signed) − repayments − write-offs (`loan-ledger.ts`).
- `hr-loan-write-offs`: `loanId`, `personId`, `amount`, `reason`, `status` (`requested → approved | rejected | cancelled`), stamps and `version`.

Loan lifecycle (`loans.ts`):

| Function | From | Effect |
|---|---|---|
| `requestLoan` | none | `requested`. Current employees only. An advance has installment = amount. Several open loans are allowed; the UI warns with the current outstanding. |
| `updateLoanRequest` | requested | edit |
| `approveLoan` / `rejectLoan` | requested | `approved` / `rejected` (reason) |
| `cancelLoan` | requested, approved | `cancelled` |
| `disburseLoan` | approved | `active`; `disbursement` entry; `startMonth` defaults to the month after payout and can't be earlier than it |
| `recordManualRepayment` | active | `repayment` / `manual`, at most the outstanding |
| `rescheduleLoan` | active | new installment and/or start month (a later month pauses deductions) |
| `syncLoanSettlement` (automatic) | active ↔ settled | settles at 0, reopens if the balance rises again (e.g. a salary row deleted) |

Write-offs:
- `requestLoanWriteOff` needs an active loan, has at most one request pending per loan, and takes an amount no more than the outstanding.
- `approveLoanWriteOff` checks the balance again: if deductions have since brought it below the write-off amount, it fails until the amount is changed. It writes a `write-off` entry. A full write-off moves the loan to `written-off`; a partial one leaves it active.

API (`graphql-api/hr-employees/loan/`):
- **Reads:** `pagedHrLoans`, `hrLoanById`, `hrLoansByPersonId`, `pagedHrLoanWriteOffs` and `hrLoanWriteOffById` need any loan permission, and so does `hrPersonLoanSummary`.
- **Request, edit, cancel, disburse, repay, reschedule**, and requesting, editing or cancelling a write-off, need `HR_MANAGE_PAYROLL`.
- **Approve and reject:** `HR_APPROVE_LOANS` for loans, `HR_APPROVE_LOAN_WRITE_OFFS` for write-offs.

UI:
- the Loans list (defaults to all statuses) and the loan page, with sections for details, the ledger and write-offs, plus buttons for each step;
- the Write-offs list (defaults to Requested) and the write-off page;
- the employee page's Loans & Bonuses tab;
- the exit modal's warning.

Migration 11 turned the running loan balances on old salary rows into `isLegacy` loans with ledger entries (`loan-migration.ts`, planned by the pure `loan-migration-plan.ts`). A person whose history didn't reconcile fell back to a single "Balance carried over" loan.

### Bonuses

Collections:
- `hr-bonus-types`: `name`, `defaultBasis` (`salary-multiple | fixed`), `defaultValue`, `isActive`. Seeded with Eid ul Fitr and Eid ul Adha at 1× salary.
- `hr-bonus-runs`:
  - `name`, `bonusTypeId`, `month` (decides who is eligible);
  - `basis` and `value`, copied from the type;
  - `paymentMode` (`separate | with-salary`) and `salaryMonth`;
  - `remarks`, `status` (`draft → approved → paid`, or `cancelled`), stamps and `version`.
- `hr-bonuses` (the lines): `runId`, `personId` (unique per run), `amount`, `basisSalary` and `jobId` (snapshots), `remarks`, `salaryId`, `paidOn`.

Logic (`bonuses.ts`):
- **`createBonusRun`:** a draft with a line for everyone employed in the run month. The amount is that month's pay × value, or the fixed value. A with-salary run's salary month defaults to the next month.
- **Draft edits:** `updateBonusRun` (name, payment mode, salary month, remarks), `regenerateBonusRun`, and `add/update/removeBonusLine`.
- **`submitBonusRun`:** draft → submitted; needs at least one line. A submitted run can't be edited. **`withdrawBonusRun`** (payroll staff) and **`returnBonusRun`** (approver, with a required `returnReason`, kept with `returnedAt` / `returnedBy`) take it back to draft.
- **`approveBonusRun`:** only from submitted; needs at least one line and locks the lines. A with-salary run also adds each line to the person's existing salary row for `salaryMonth`. Rows created later pick lines up through `attachBonusesToSalary`.
- **Paid:**
  - a separate run moves through `markBonusRunPaid`;
  - a with-salary run becomes paid automatically once every line is on a salary row (`syncBonusRunPaid`);
  - `payBonusLineSeparately` handles a line whose person has no salary row.
- **`cancelBonusRun`:** from draft, submitted or approved. It is blocked if any line was paid separately, or if a with-salary run's salary month is older than last month (`EDITABLE_SALARY_MONTHS = 2`). Otherwise it pulls the lines off the salary rows.

API (`graphql-api/hr-employees/bonus/`):
- **Reads:** any bonus permission.
- **Run changes:** `HR_MANAGE_PAYROLL`; **approval:** `HR_APPROVE_BONUSES`; **bonus types:** the setup permission.

UI: the Bonuses list, the New Bonus Run modal, the run page with lines, Submit for Approval, Withdraw, Return, Approve, Mark Paid, Pay separately and Cancel, and printed receipts for runs paid separately. With-salary bonuses print on the salary receipt.

## Quality management (QMS)

The QMS work was built in four phases, A–D; `_plan_documents/hr-qms-plan.md` describes it as built. Constants are in `constants/hr/qms.ts`. Two rules hold throughout:
- An employee can acknowledge a document or a reviewed appraisal for themselves in the mobile app: `method` / `ackMethod: 'self'`. When HR records it for them, it is `'hr-recorded'`. Both go through the same business-logic function (`recordHrDocumentAcknowledgements` and `recordAppraisalAcknowledgement` take the method).
- Numbered QMS documents use `nextHrNumber(type, date)` (`numbering.ts`, `hr-counters`, one counter per prefix and year). Numbers look like `NCR-2026-0007` and `AUD-2026-0001`. No payroll document is numbered.

### Competences and the skills matrix

- **`hr-competencies`:** `name`, `category` (`skill | qualification | certification | training | behaviour`), `description`, `validityMonths` (empty means it never expires), `isActive`.
  - A competency in use by a job, a course or a record can't be removed, only deactivated.
- **Job requirements:** the job's `requirements` list, with levels **1 Basic, 2 Working, 3 Proficient, 4 Expert**.
- **`hr-employee-competences`:**
  - `personId`, `competencyId`, `level`, `achievedOn`, `expiresOn` (worked out from `validityMonths`), `source` (`manual | training`), `trainingSessionId`, `remarks`, `verifiedAt/By`;
  - `isCurrent`: renewing replaces the current record, and old records stay as history.
  - Logic: `employee-competences.ts`.
- **Gap status** (`getCompetenceGaps`, `getSkillsMatrix`): `met`, `below-level`, `missing`, `expiring` (within `expiryWarningDays`), `expired`, `not-required`. Never stored.
- **API:**
  - `employeeCompetencesByPersonId`, `competenceGaps`, `skillsMatrix(jobIds)` and `pagedExpiringCompetences(withinDays, jobId)`;
  - competence mutations need `HR_MANAGE_QMS`;
  - the competency catalogue needs the setup permission.
- **UI:**
  - Setup → Competencies, with the Quality Settings button;
  - Quality → Skills Matrix, with a job filter, coloured status tags and an Excel export;
  - Quality → Expiring Competences.

### Training

- **`hr-training-courses`:** `title`, `description`, `competencies[{competencyId, level}]` (what passing gives), `durationHours`, `deliveryType` (`internal | external`), `isActive`. There is no refresher field: the competency's validity decides when a refresher is due.
- **`hr-training-sessions`:**
  - `courseId`, `title`, `scheduledOn`, `endsOn`, `trainer` (a person or free text), `venue`, `remarks`;
  - `status` (`planned → completed | cancelled`), stamps, `cancellationReason`, `version`;
  - `attendees[{personId, attendance, result, score, remarks, effectiveness}]`, where `attendance` is `present | absent`, `result` is `pass | fail | n/a` ("Not Assessed"), and `effectiveness` is `{rating 1–5, remarks, evaluatedOn, evaluatedBy}`.
- **Logic** (`training.ts`):
  - **`completeSession`:** in one transaction, writes or renews a competence record for every active competency the course gives, for each attendee who was present and passed (`source: 'training'`). `achievedOn` is the session's last day, never later than today. The level never drops below a still-valid current record. People who have left get nothing.
  - **`getTrainingNeeds({jobId})`:** people with gaps, grouped by a course that closes them. It also lists people whose appraisal recommended the course, until they pass it.
  - **`recordTrainingEffectiveness`:** completed sessions only, attendees who were present only. It falls due `trainingEffectivenessDays` after completion (`effectivenessDueDate`). `pagedTrainingSessions(effectivenessDue: true)` finds the sessions waiting for it.
- **Permission:** `HR_MANAGE_QMS`. Courses use the setup permission.

### Controlled documents

- **`hr-documents`:**
  - `documentNo` (unique, ignoring case), `title`, `category` (`policy | sop | code-of-conduct | job-description | form | other`), `description`, `ownerPersonId`;
  - `reviewIntervalMonths` (1–120, default 12);
  - `currentRevisionId`, `effectiveDate`, `reviewDueDate`, `lastReviewedAt/By`;
  - `status` (`active | obsolete`), `version`.
- **`hr-document-revisions`:**
  - `revisionNo`, `changeSummary`;
  - `status`: `draft → submitted → approved`, then `superseded`; or `withdrawn`;
  - a submitted revision can be **returned** to draft with `returnReason`;
  - its text is Markdown only (no files): `englishContent` (required to submit) and `urduContent` (optional), each up to `MAX_HR_DOCUMENT_CONTENT_LENGTH`. `englishUpdatedAt` and `urduUpdatedAt` move only when that language's text changes, so the page can warn when the Urdu text is older than the English;
  - the text can change only while the revision is a draft. `saveHrDocumentRevisionContent` saves both languages under one version check;
  - a new revision starts from the current revision's text in both languages, with their updated times;
  - English is the reference version: the AI assistant's `search_sops` / `get_sop` tools and SOP rule extraction read only `englishContent`. A future RAG index should also use the English text only.
- **`hr-document-assignments`:** `targetType` (`job | person`) and `targetId`. The whole set is replaced on save. A document applies to current employees in the assigned jobs and to each assigned person.
- **`hr-document-acknowledgements`:** `revisionId`, `personId`, `acknowledgedAt`, `method`, `recordedBy`, unique per revision and person.
- **Logic** (`documents.ts`):
  - one open revision per document;
  - approval sets the effective and review dates, supersedes the previous revision and moves `currentRevisionId`, in one transaction;
  - `recordHrDocumentReview` pushes the review date on by one interval;
  - acknowledgements are recorded for the current revision only, for people the document applies to, and not before the effective date;
  - a new revision means everyone must acknowledge again.
- **Permissions:**
  - `HR_MANAGE_QMS`: documents, revisions, assignments, acknowledgements;
  - `HR_APPROVE_DOCUMENTS`: approve or return a revision;
  - either one can record a review.
- **AI on the revision page** (`hr-employees-ai/document-chat.ts`, `drafting.ts`; REST in `setup-hr-ai-endpoints.ts`), all metered as the `drafting` feature:
  - **Draft with AI:** `POST /api/hr-ai/document-chat` with a `language` (`en` or `ur`). The prompt writes the document in that language. The page keeps one chat per language;
  - **Update the other language:** `POST /api/hr-ai/document-translate` with `from`, `source` and the other language's current `target`. The model rewrites the whole target to say exactly what the source says, keeping target wording that still matches. The result goes into the other language's editor (with Undo); nothing is saved;
  - **Review with AI:** `reviewHrDocumentContent(documentId, content, language)`. Urdu text also gets checks on its Urdu; the suggestions are in English.

### Induction checklists

- **`hr-induction-templates`:** `name`, `jobIds` (empty means the default for any other job), `items[{title, documentId?, courseId?}]`, `isActive`. Each job has at most one active template, and there is at most one active default.
- **`hr-inductions`:** a copy of the template's items with `completedOn/By` and `remarks`, plus `status` (`open | completed | cancelled`) and `version`.
- **Logic** (`inductions.ts`):
  - hire and rejoin start one automatically when a template applies;
  - `startInduction` starts one for someone hired earlier;
  - items are ticked and unticked by hand; the induction completes when every item is done;
  - document and course items are **not** ticked automatically by acknowledgements or training.
- **Permissions:** starting and ticking need `HR_MANAGE_QMS`; templates need the setup permission.

### Appraisals

- **`hr-appraisal-templates`:** `name`, `type` (`probation | annual | other`), `ratingLabels` (five; by default Unsatisfactory, Needs improvement, Meets expectations, Exceeds expectations, Outstanding), `criteria[{title, description?, weight?}]`, `isActive`. Migration 17 seeds an inactive "Probation review" template.
- **`hr-appraisals`:**
  - `personId`, the template copy, `periodFrom`/`periodTo`, `reviewerPersonId` (defaults to reports-to; for information only);
  - `ratings`, `overallRating`: the weighted average, where an empty weight counts as 1, stored on submit, which needs every criterion rated;
  - `strengths`, `improvements`, `recommendedCourseIds`;
  - `status`: `draft → submitted → reviewed → acknowledged → closed`. A reviewer can return a submitted appraisal to draft; anything before closed can be cancelled;
  - the acknowledgement records `ackMethod: 'hr-recorded'` and the employee's comments.
- **Probation link:**
  - `getProbationAppraisal(personId)` finds the latest non-cancelled probation appraisal of the current employment;
  - it feeds the confirm modal;
  - `filterWithoutProbationAppraisal` feeds the employees filter.
- **Permissions:** `HR_MANAGE_QMS` creates, edits, submits, records acknowledgement and cancels. `HR_REVIEW_APPRAISALS` returns, reviews and closes. The GraphQL type is `HrAppraisalType`.

### Corrective actions (NCRs)

- **`hr-ncrs`:**
  - `ncrNo`, `title`, `raisedOn`, `personId?`, `jobId?`;
  - `source` (`audit | appraisal | complaint | incident | grievance | other`) and `sourceRefId`;
  - `severity` (`minor | major | critical`), `description`, `rootCause`, `isRestricted`;
  - `actions[{description, ownerPersonId?, dueDate, completedOn?, remarks?}]`;
  - `verifications[]`: every check made, not just the last one;
  - `version`.
- **Status:** `open → investigating → action-planned → implemented → verified → closed`. Anything before closed can be cancelled.
- **Step rules:**
  - `planNcrActions` needs a root cause and at least one action;
  - `markNcrImplemented` needs every action done;
  - `verifyNcr(effective: false)` needs remarks and sends the NCR back to action-planned;
  - `closeNcr` works only from verified.
  - Actions can be changed only before implemented, and marked done only while action-planned.
- **Restricted NCRs:** every function takes `NcrAccess {canSeeRestricted}`.
  - Without `HR_VIEW_RESTRICTED_CAPA`, restricted NCRs are invisible everywhere: lists, reads, moves, files, and the NCR fields on disciplinary records and audit findings.
  - Only users who can see restricted NCRs can restrict one.
  - The audit log of a restricted NCR records no details.
- **Permissions:** `HR_MANAGE_QMS`; `HR_VIEW_QMS` can read.

### Disciplinary records

- **`hr-disciplinary-actions`:** `personId`, `type` (verbal warning, written warning, show cause notice, final warning, suspension, other), `issuedOn` (not in the future), `reason`, `outcome`, `ncrId?`, `status` (`open | closed`), `closedOn/By`. Files are HR files with owner `disciplinary`.
- **Logic** (`disciplinary.ts`): create for employees only; edit and delete while open; close with an outcome.
- **Access:** `HR_MANAGE_DISCIPLINARY` for **both reading and writing**. `HR_VIEW_QMS` alone shows nothing. Entries are audit-logged but kept out of the module's audit log list.

### Internal audits

- **`hr-audit-checklists`:** `name`, `items[{title, guidance?, autoCheck?}]`, `isActive`.
- **`hr-audits`:**
  - `auditNo`, `title`, the checklist copy, `auditDate`, `auditorPersonId` (a Multan karkun), `jobIds` (empty means every job);
  - `status`: `planned → in-progress → completed`, or `cancelled`;
  - `findings[{title, guidance, autoCheck, result, notes, affectedPersonIds, ncrId}]`.
- **Automatic checks** (`runAuditAutoChecks`, using `quality-checks.ts`):
  - a mandatory competence missing;
  - a competence expired;
  - a document not acknowledged;
  - an induction open more than 30 days (`INDUCTION_OVERDUE_DAYS`);
  - probation ended or ending with no appraisal.

  A finding is conform when nobody is affected, and nonconform otherwise, with the people listed.
- **NCRs from findings:** `raiseNcrFromAuditFinding` raises one from a nonconformity or an observation, once per finding, while the audit is in progress. The NCR gets `source: 'audit'`, plus the job when the audit covers a single job.
- **Completing:** `completeHrAudit` needs a result on every finding.
- **Permissions:** `HR_MANAGE_QMS`; checklists need the setup permission.

### Dashboard and alerts

- **`getQmsDashboard({jobId})`** (`qms-dashboard.ts`) returns:
  - headcount;
  - competence coverage, missing, expiring and expired, overall and per job;
  - training this year;
  - appraisal coverage over 12 months;
  - document acknowledgement % and reviews due;
  - open NCRs, those awaiting closure, and overdue actions;
  - exits, turnover % and probation pass rate, from employment events;
  - the current alerts.
- **UI:** Quality → Dashboard shows Card + Statistic tiles that link to the filtered lists, a "Needs attention" list with icon and text, a "Competence by job" table, and an Excel button.
- **`getQmsAlerts()`** lists: competences expired or expiring, documents due for review, overdue NCR actions, effectiveness checks due, overdue inductions, and probation without an appraisal.
- **No notifications:** the alerts are only shown on the dashboard, worked out when it loads. Nothing is sent to anyone. If notifications are added later, each alert should go to the holders of the permission for its area (users, user groups and committees), not to one chosen committee.

### Employee page Quality tab

The tab keeps the key `competence` for links. Its sections are:
- competence gaps and records, with files for each record;
- training history;
- documents and their acknowledgement status;
- induction;
- appraisals;
- disciplinary records, collapsed by default and shown only with `HR_MANAGE_DISCIPLINARY`.

## HR files

`business-logic/hr-employees/hr-files.ts`, `graphql-api/hr-employees/hr-file/`, UI `common/qms/files-panel.tsx` (`HrFilesPanel`).

1. `createHrFileUpload` writes a `pending` record and returns a presigned PUT URL, valid for 15 minutes.
2. The browser PUTs the file to `hr-files/<ownerType>/<ownerId>/<fileId>.<ext>` (`StorageFolders.HrFiles`, private).
3. `completeHrFileUpload` checks the stored object and marks the record `ready`. `abortHrFileUpload` cancels the upload.
4. `hrFileDownload` returns a presigned URL valid for 5 minutes.

Limits: 10 MB; PDF, images, plain text, CSV, Word and Excel. File names are at most 255 characters and contain no slashes. Every action writes an `hr-file` audit entry. Deleting an owner deletes its files after commit.

| Owner type | View | Manage | When files can change |
|---|---|---|---|
| `competence` | view QMS, manage competence or training | manage competence | always |
| `training-session` | view QMS, manage training | manage training | always |
| `appraisal` | view QMS, manage or review appraisals | manage appraisals | not closed or cancelled |
| `ncr` | view QMS, manage CAPA | manage CAPA | NCR not closed or cancelled; restricted NCRs hidden without the restricted permission |
| `disciplinary` | manage disciplinary only | manage disciplinary | always |
| `audit` | view QMS, manage CAPA | manage CAPA | not completed or cancelled |

The rules are in `HR_FILE_PERMISSIONS` (`hr-file/access.ts`) and the `OWNERS` table in `hr-files.ts`. Each resolver calls both `assertCanAccessHrFiles` and `assertCanSeeHrFileOwner`.

## Settings

Settings are stored in `system-settings` (`business-logic/admin/system-settings.ts`). A missing document means the defaults apply.

| Group | Key | Default | Edited from | Permission |
|---|---|---|---|---|
| `hr-employment` | `defaultProbationMonths` (1–24) | 3 | Setup → Jobs → Employment Settings | setup data |
| `hr-qms` | `expiryWarningDays` | 30 | Setup → Competencies → Quality Settings | setup data |
| `hr-qms` | `trainingEffectivenessDays` | 90 | same | setup data |

## Scheduled jobs

These are Agenda jobs in `business-logic/jobs/job-definitions-registry.ts`. Each runs as the `erp-system` user.

| Job | Cron | Does |
|---|---|---|
| `create-employee-day-attendances` | `5 0 * * *` | Locks today's job rosters |
| `mark-employee-absences` | `0 4 * * *` | Marks yesterday present, late or absent from kiosk check-ins |
| `create-monthly-salaries` | `0 2 1 * *` | Creates the current month's salary rows |

## Permissions

There are 25 permissions, all prefixed `hr-employees-`. Each one is listed in four places:
- `constants/permissions.ts`;
- the `Permission` enum in `graphql-api/_directives/permission.ts`;
- `HrEmployeesPermissionCatalog` (`constants/hr/permission-catalog.ts`, used by the module's Permissions page);
- `HrEmployeesPermissionsData` (the Admin picker).

After adding one, run `yarn codegen` and update the authorization-matrix snapshot.

| Constant | Value | Allows |
|---|---|---|
| `HR_VIEW_EMPLOYEES` | `hr-employees-view` | See employees and their history |
| `HR_MANAGE_EMPLOYEES` | `hr-employees-manage` | Edit employees, lifecycle and pay |
| `HR_VIEW_EMPLOYEES_SETUP_DATA` | `hr-employees-view-setup-data` | See all Setup lists and the module settings ("View Setup Data") |
| `HR_MANAGE_EMPLOYEES_SETUP_DATA` | `hr-employees-manage-setup-data` | Everything in View Setup Data, plus add, edit and remove Setup lists and change the module settings ("Manage Setup Data"). Every setup read accepts it |
| `HR_VIEW_TIME_ATTENDANCE` | `…-view-time-attendance` | See the job roster, the attendance report and leave |
| `HR_MANAGE_LEAVES` / `HR_APPROVE_LEAVES` | `…-manage-leaves` / `…-approve-leaves` | Enter, check, cancel, adjust / approve, reject; either one also sees the roster, the attendance report and leave |
| `HR_VIEW_PAYROLL` / `HR_MANAGE_PAYROLL` | `…-view-payroll` / `…-manage-payroll` | See loans, write-offs, bonus runs and salary sheets / request, pay out, repay, reschedule loans, request write-offs, create, edit, submit, withdraw, pay, cancel bonus runs, and create and edit salary rows |
| `HR_APPROVE_LOANS` / `HR_APPROVE_LOAN_WRITE_OFFS` | `…-approve-loans` / `…-approve-loan-write-offs` | Approve, reject loans / write-offs |
| `HR_APPROVE_BONUSES` | `…-approve-bonuses` | Approve or return submitted bonus runs |
| `HR_VIEW_QMS` | `…-view-qms` | Read every QMS feature except restricted NCRs and disciplinary records |
| `HR_MANAGE_QMS` | `…-manage-qms` | Create and change every QMS record: competences, training sessions and inductions, the document register, appraisals, NCRs and audits ("Manage Quality Records") |
| `HR_APPROVE_DOCUMENTS` | `…-approve-documents` | Approve or return document revisions |
| `HR_REVIEW_APPRAISALS` | `…-review-appraisals` | Review, return and close appraisals |
| `HR_VIEW_RESTRICTED_CAPA` | `…-view-restricted-capa` | See (and set) restricted NCRs |
| `HR_MANAGE_DISCIPLINARY` | `…-manage-disciplinary` | Disciplinary records, read and write |
| `HR_EMPLOYEES_VIEW_AUDIT_LOGS` | `…-view-audit-logs` | The Audit Logs page |
| `HR_EMPLOYEES_MANAGE_PERMISSIONS` | `…-manage-permissions` | The Permissions page |

Enforcement:
1. `@checkPermissions` on every Query and Mutation. The authorization-matrix snapshot and `unprotected-fields` tests fail on anything unprotected.
2. Extra checks inside resolvers: the restricted-NCR check (`hasOnePermission`) and the HR file owner checks.
3. `/generate-report` entries in `rest-api/report-access.ts`.

UI hooks only hide buttons. Super admins hold every permission.

### Permissions page

`permissions/` has two tabs, Permissions and User Groups, both gated by `HR_EMPLOYEES_MANAGE_PERMISSIONS`. Business logic is in `business-logic/hr-common/` (`permissions.ts`, `user-groups.ts`, `hr-modules.ts`); API is in `graphql-api/hr-employees/permission/` and `user-group/`.

- **Holders:** a permission can be given to users (resolved from a karkun, through `Users.personId`), to the module's user groups, or to committees. Locked accounts and super admins are left out and can't be added.
- **Groups:** rows of the shared `user-groups` collection with `moduleName = 'HR - Employees'`. Names are unique across all groups, ignoring case. A group with members can't be deleted.
- **Logging:** every change writes a `PERMISSIONS_CHANGED` security log.
- **Scope:** only permissions in the module's catalog can be changed here (`assertHrPermission`).

## Audit logs

- **Query:** `pagedHrEmployeesAuditLogs`, gated by `HR_EMPLOYEES_VIEW_AUDIT_LOGS`. It searches the module's entity types, plus person changes of the module's own people (`personEntitySelector: HR_EMPLOYEE_SELECTOR`).
- **Entity types:**
  - employee and employment event;
  - leave type, request and adjustment;
  - loan and write-off;
  - bonus type and run;
  - benefit type and job;
  - competency, employee competence, training course and session;
  - HR file;
  - document, revision and acknowledgement;
  - induction template and induction;
  - appraisal template and appraisal;
  - NCR (shown as "Corrective Action"), audit checklist and audit.
- `hr-disciplinary-action` is logged but left out of the list on purpose.
- Salary rows have no audit entity. Pay changes show as `pay-changed` events instead.

## Reports and exports

| Export | Where | Gate |
|---|---|---|
| `HrSkillsMatrix` | `/generate-report`, `qms-exporters.ts`; argument: comma-separated job ids | `HR_VIEW_QMS` or `HR_MANAGE_QMS` |
| `HrQmsDashboard` | `/generate-report`, `qms-exporters.ts`; argument: a job id or empty; one row per figure, then per job, then per alert | `HR_VIEW_QMS` or `HR_MANAGE_QMS` |
| Salary sheet CSV | built in the browser on Salary Sheets | page access |
| Selected employees | `Karkuns` report (shared with HR - Karkuns) | `HR_VIEW_KARKUNS` |
| Printouts | employee form and list, attendance sheet, salary, benefit and bonus receipts | page access |

The QMS exporters are kept out of the business-logic barrel because they need `exceljs`. There are no Excel reports for salaries, loans or bonuses.

## Migrations and indexes

The migrations are in `idreesia-web/imports/startup/server/migrations/` and run at startup (`migrateTo('latest')`).

| # | File | Purpose |
|---|---|---|
| 4 | `4-create-people-hr-indexes.ts` | People indexes (`isEmployee`, `employeeData.*`), salary indexes |
| 9 | `9-create-employment-history.ts` | Event indexes; backfills joined and exited events and statuses (`employment-backfill.ts`) |
| 10 | `10-create-leaves.ts` | Leave indexes; seeds Casual, Sick, Annual (carry forward) and Unpaid at 0 days; splits HR into the two modules |
| 11 | `11-create-loans-and-bonuses.ts` | Payment indexes; legacy loan migration; unique `{karkunId, month}` salary rows; seeds Eid bonus types |
| 12 | `12-create-benefits.ts` | Benefit indexes; Rashan Madad type and migration; backfills employee pay |
| 13 | `13-drop-employee-day-overrides.ts` | Drops manual roster overrides |
| 15 | `15-create-qms-indexes.ts` | Competence, training and HR file indexes (`qms-indexes.ts`) |
| 16 | `16-create-document-indexes.ts` | Document, revision, assignment, acknowledgement and induction indexes |
| 17 | `17-create-appraisals.ts` | Appraisal indexes; seeds the inactive "Probation review" template |
| 18 | `18-create-capa-indexes.ts` | NCR, disciplinary, checklist and audit indexes |

Roster indexes are created at runtime (`ensureEmployeeRosterIndexes`).

## Testing

- **Vitest** uses an in-memory Mongo replica set. The business-logic tests in `business-logic/hr-employees/` cover:
  - appraisals, audits, disciplinary, documents, inductions, ncrs, training, employee-competences, hr-files, qms-dashboard;
  - leaves, employment-lifecycle, employment-backfill, employee-info, employee-pay;
  - employee-roster, employee-absences, employee-attendance-sheet, jobs;
  - loans, loan-migration, bonuses, benefit-migration, salaries, salary-search, create-monthly-salaries.
- **Related tests:**
  - `hr-common`: hr-people, permissions, user-groups, split-hr-module;
  - `jobs/job-definitions-registry.test.ts`.
- **CI gates:** `authorization-matrix.test.ts` (snapshot), `unprotected-fields.test.ts`, `reference-reads-gated.test.ts`, `rest-guards-coverage.test.ts` and `rest-api/report-access.test.ts`.
- Run targeted test files during development. After changes, run the full `yarn run lint` (as CI does) and the typechecks.

## Where things live

| Piece | Location |
|---|---|
| Collections and schemas | `idreesia-common/server/collections/hr/`, `…/schemas/hr/`, `…/schemas/people/employee.ts` |
| Business logic | `idreesia-common/server/business-logic/hr-employees/`; shared people, permissions and groups in `…/hr-common/` |
| QMS exporters | `…/business-logic/hr-employees/qms-exporters.ts` |
| GraphQL | `idreesia-common/server/graphql-api/hr-employees/<feature>/` |
| Data loaders | `idreesia-common/server/data-loaders/hr/` (`jobs`, `payments`, `qms`, `karkun-teams`) |
| Constants | `idreesia-common/constants/hr/` (`employment`, `payments`, `qms`, `permission-catalog`, `blood-groups`); permissions in `constants/permissions.ts` |
| Settings | `…/business-logic/admin/system-settings.ts` |
| Jobs | `…/business-logic/jobs/job-definitions-registry.ts` |
| Migrations | `idreesia-web/imports/startup/server/migrations/` |
| UI | `idreesia-web/imports/ui/modules/hr-employees/` |
| Plans | `_plan_documents/hr-module-expansion-plan.md`, `_plan_documents/hr-qms-plan.md` |

## Employee self-service (mobile)

The mobile app's **My Employment Info** module shows only when `User.isCurrentEmployee` is true. It works only on the signed-in user's own person.
- **Who counts as an employee:** `getCurrentEmployeePerson(user)` in `self-service.ts`. It returns `Users.personId` → the person, when `isEmployee` is set and the person isn't deleted. Every reader and action goes through it.
  - A user who isn't a current employee gets `null` or an empty list.
  - Actions throw `FORBIDDEN`.
- **API:** `graphql-api/hr-employees/self-service/`.
  - The `my…` queries and mutations take no person id and carry no `@checkPermissions`. Each is allowlisted in `unprotected-fields.test.ts`.
  - Their `My…Type`s expose only what the employee may see. Bank details and the card are never returned.
- **Business logic:**
  - `self-service.ts`: employment, attendance, leave. `applyForMyLeave` calls `createLeaveRequest` and needs a reason. `withdrawMyLeaveRequest` calls `cancelLeaveRequest`, only for the employee's own submitted request.
  - `self-service-pay.ts`: current pay, salary rows by year, loans with what is owed. Every salary row is shown, because salary approval is unused. The current month is flagged as possibly still changing.
  - `self-service-documents.ts`: the documents that apply to the employee, through `getPersonHrDocuments`. `myHrDocument` returns the current revision's `englishContent` and `urduContent`, which the app shows with an English / Urdu switch. Acknowledging uses method `'self'`.
  - `self-service-development.ts`: competences against the job (`getCompetenceGaps`) plus any others the employee holds; training sessions they attended (not cancelled ones); appraisals once reviewed. Acknowledging an appraisal uses method `'self'`.

## Known limitations

- **Mobile is partial.** Employees use **My Employment Info**, which is read-only except for these:
  - applying for and withdrawing leave
  - acknowledging documents and appraisals

  Approvers use **HR - Employees** for approvals and a read-only employee lookup. Everything else is web only.
- **Attendance:** it comes only from the kiosk. HR can't mark or correct attendance, and the roster can't be edited by hand.
- **Holidays:** there is no holiday calendar, so every working day counts for leave.
- **The salary editable window is enforced only in the UI.** The row actions show for the current and previous month, and the delete actions for the current month only. The ERP doesn't check the month on `updateSalary` or `createSalaries`. dayjs month differences also show these actions on future months.
- **Salary approval is unused.** `approvedOn` / `approvedBy` exist and are cleared on every edit, but nothing sets them.
- **Loan deductions are fixed when a month's rows are created.** A loan paid out or rescheduled afterwards needs a manual row edit.
- **Induction ticking:** document and course items are not ticked automatically when an acknowledgement or a training result is recorded.
- **Exports:** there are no payroll Excel reports or payroll numbering. The only payroll export is the browser CSV.
- **Former employees** never appear on the Employees list. Open them by URL, or through the Add Employee picker to rejoin them.
