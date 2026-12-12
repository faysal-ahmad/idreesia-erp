# HR – Employees data dictionary (spike version)

MongoDB database of an organisation's HR – Employees module. All ids are strings
(Meteor style, e.g. "SC8XRzAD6KMfLaA6z"), not ObjectIds. Dates stored as BSON
dates are written in queries as `{"$date": "2026-01-01T00:00:00Z"}`. Some dates
are plain strings; each field says which.

## common-people

One document per person. The same collection also holds visitors and
volunteers ("karkuns"), so always filter.

- **Current employee:** `isEmployee: true` and `deletedAt` does not exist.
  Exited employees have `isEmployee: false` and `employeeData.employmentStatus: "exited"`.
- `sharedData.name` (string): the person's name.
- `sharedData.parentName` (string): father's or husband's name.
- `employeeData.jobId` (string): the employee's job, joins to `hr-jobs._id`.
- `employeeData.employmentStartDate` (date, may be null): when they joined.
- `employeeData.employmentEndDate` (date, may be null): when they left.
- `employeeData.employmentStatus` (string): `probation`, `confirmed` or `exited`.
  Older records may not have it; a current employee without it counts as confirmed.
- `userId` (string, optional): set when the person has an ERP user account.
- Withheld fields (never returned): CNIC, phone numbers, address, bank details,
  photos, salary and benefits.

## hr-jobs

- `name` (string), `description` (string).

## hr-employment-events

The employment history; one document per event.

- `personId` → `common-people._id`.
- `eventType` (string): `joined`, `confirmed`, `job-changed`, `exited`, `rejoined`, `pay-changed`.
- `effectiveDate` (date).
- `details` (object): e.g. `{ jobId }` for joined, `{ fromJobId, toJobId }` for
  job-changed, `{ reason }` for exited (`resigned`, `terminated`, `retired`, `deceased`, `other`).
- `remarks` (string). Many `joined` events were backfilled from the start date
  (`remarks: "Backfilled from the employment start date."`).

## hr-employee-day-attendances

One document per job per day: the roster of that job on that date.

- `jobId` → `hr-jobs._id`.
- `date` (string, `YYYY-MM-DD`). Compare as strings, e.g. `{ "date": { "$gte": "2026-12-01" } }`.
- `employees` (array): `{ employeeId, name, attendance, checkInAt, checkOutAt }`.
  `employeeId` → `common-people._id`. `attendance` is `present`, `late` or
  `absent`, and missing when it hasn't been marked. Use `$unwind: "$employees"`
  to count per employee.

## hr-leave-types

- `name`, `isPaid` (bool), `allowCarryForward` (bool), `annualEntitlementDays` (number), `isActive` (bool).

## hr-leave-requests

- `personId`, `leaveTypeId` → `hr-leave-types._id`.
- `fromDate`, `toDate` (strings, `YYYY-MM-DD`, both included), `halfDay`, `days` (working days).
- `status`: `submitted`, `approved`, `rejected`, `cancelled`.

## hr-ncrs (non-conformance reports)

- `ncrNo` (string), `title`, `description`, `raisedOn` (date), `personId`, `jobId`.
- `source`: `audit`, `appraisal`, `complaint`, `incident`, `grievance`, `other`.
- `severity`: `minor`, `major`, `critical`.
- `status`: `open`, `investigating`, `action-planned`, `implemented`, `verified`
  (all still open), `closed`, `cancelled`.

## hr-documents (controlled documents and SOPs)

- `documentNo`, `title`, `category`, `status`, `ownerPersonId`, `effectiveDate` (date),
  `reviewDueDate` (date), `currentRevisionId` → `hr-document-revisions._id`.

## Collections this user may not query

Payroll: `hr-salaries`, `hr-loans`, `hr-loan-transactions`, `hr-loan-write-offs`,
`hr-bonuses`, `hr-bonus-runs`.
