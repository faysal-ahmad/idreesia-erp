# Duty Planning & Attendance

> This is the HR module's duty planning. The headless [Duties and Attendance](mehfil-headless-modules/duties-attendance-design-and-usage.md) module, owned by a mehfil, is separate: its duties, rosters and attendance live in their own collections.

Data model and rules for duty planning and duty attendance (HR - Karkuns → Duty Roster). Attendance is recorded only through the attendance kiosk (§3a); the Duty Roster page shows it read-only. Schemas live in `idreesia-common/server/schemas/hr/`; the business logic is in `idreesia-common/server/business-logic/hr-karkuns/duty-planning.ts`.

Planning is done per **duty location**: a non-mehfil duty plus one of its locations. Future days are planned with a team per shift and per-day changes. At the start of each day, that day's plan is written to a day attendance record and locked. From then on, only attendance can be recorded for it.

---

## 1. ER diagram

All collections are MongoDB, so foreign keys are enforced in application code only. `UQ` notes are unique indexes. Every collection also carries the `identifiable` and `timestamps` fields, which are left out of the diagram.

```mermaid
erDiagram
    COMMITTEE |o--o{ DUTY : "responsible for"
    COMMITTEE }o--o{ PERSON : "members[].karkunId"
    DUTY ||--o{ DUTY_SHIFT : "has"
    DUTY ||--o{ DUTY_LOCATION : "has"
    DUTY ||--o{ TEAM : "has"

    TEAM }o--o{ PERSON : "members[].karkunId"

    DUTY_LOCATION ||--o{ DUTY_TEAM_ASSIGNMENT : "planned at"
    DUTY_SHIFT ||--o{ DUTY_TEAM_ASSIGNMENT : "for"
    TEAM ||--o{ DUTY_TEAM_ASSIGNMENT : "assigned"

    DUTY_LOCATION ||--o{ DUTY_DAY_OVERRIDE : "at"
    DUTY_SHIFT ||--o{ DUTY_DAY_OVERRIDE : "for"
    DUTY_DAY_OVERRIDE }o--o{ PERSON : "added / absent ids"

    DUTY_LOCATION ||--o{ DUTY_DAY_ATTENDANCE : "at"
    DUTY_SHIFT ||--o{ DUTY_DAY_ATTENDANCE : "for"
    DUTY_DAY_ATTENDANCE }o--o{ PERSON : "karkuns[] with attendance"

    COMMITTEE {
        string _id PK
        string name
        string color
        object_array members "karkunId FK, isCoordinator"
    }
    DUTY {
        string _id PK
        string name
        bool isMehfilDuty "planning requires false"
        string committeeId FK "optional"
    }
    DUTY_SHIFT {
        string _id PK
        string dutyId FK
        string name
        string startTime
        string endTime
    }
    DUTY_LOCATION {
        string _id PK
        string dutyId FK
        string name
    }
    TEAM {
        string _id PK
        string dutyId FK
        string name
        string color
        object_array members "karkunId FK, isCoordinator, daysOfWeek"
    }
    PERSON {
        string _id PK
        bool isKarkun
        object sharedData "name, imageKey, imageThumbnailKey"
    }
    DUTY_TEAM_ASSIGNMENT {
        string _id PK
        string dutyId FK "UQ dutyId, locationId, shiftId"
        string locationId FK
        string shiftId FK
        string teamId FK
        string startDate "team applies from this date"
    }
    DUTY_DAY_OVERRIDE {
        string _id PK
        string dutyId FK "UQ dutyId, locationId, shiftId, date"
        string locationId FK
        string shiftId FK
        string date "future dates only"
        string_array addedKarkunIds FK
        string_array absentKarkunIds FK
    }
    DUTY_DAY_ATTENDANCE {
        string _id PK
        string dutyId FK "UQ dutyId, locationId, shiftId, date"
        string locationId FK
        string shiftId FK
        string shiftName "denormalized"
        string date "today or earlier"
        object_array karkuns "karkunId, name, teamId, teamName, addedForDay, attendance, checkInAt, checkOutAt, attendanceUpdatedAt, attendanceUpdatedBy"
    }
```

The planning collections store `dutyId` as well as `locationId`. That's redundant, since a location belongs to one duty, but it lets the code query a whole duty without first looking up its locations.

## 2. Collections

| Entity | Collection | Purpose |
| --- | --- | --- |
| Committee | `hr-committees` | A group of karkuns, some of them coordinators. A committee can be responsible for several duties. |
| Duty | `hr-duties` | A duty, optionally linked to the committee responsible for it. Planning only applies to non-mehfil duties. |
| DutyShift | `hr-duty-shifts` | Shifts belonging to a duty. |
| DutyLocation | `hr-duty-locations` | Locations belonging to a duty. |
| Team | `hr-teams` | A group of karkuns for one duty. Each member can be a coordinator and can be limited to certain weekdays. |
| DutyTeamAssignment | `hr-duty-team-assignments` | The team covering a shift at a duty location, from `startDate` onwards. |
| DutyDayOverride | `hr-duty-day-overrides` | Changes for one future day: karkuns added, or team members marked absent. |
| DutyDayAttendance | `hr-duty-day-attendances` | Who was on duty for a shift at a location on one day, with each karkun's attendance. |

### Team and committee members

Committees use the same shape as teams, without `daysOfWeek`: `members: Array<{ karkunId, isCoordinator? }>`.

```ts
members: Array<{
  karkunId: string;
  isCoordinator?: boolean;  // missing = false
  daysOfWeek?: DayOfWeek[]; // missing = every day; when present, at least one day
}>
```

MongoDB can't enforce one entry per karkun inside an array, so the team mutations guard it. Adding uses `$push` with `{ 'members.karkunId': { $ne: karkunId } }`. Changes use the positional `members.$`, and removal uses `$pull`.

### Day attendance karkuns

```ts
karkuns: Array<{
  karkunId: string;
  name: string;                  // name at the time
  teamId?: string;               // set when the karkun came from the assigned team
  teamName?: string;             // team name at the time
  addedForDay: boolean;          // added through the day's override
  attendance?: 'present' | 'late' | 'absent'; // missing = not marked
  checkInAt?: Date;              // set at the attendance kiosk
  checkOutAt?: Date;
  attendanceUpdatedAt?: Date;
  attendanceUpdatedBy?: string;
}>
```

A team member who was also added by hand has both `teamId` and `addedForDay: true`.

## 3. How a day works

Dates are `YYYY-MM-DD` strings compared in Karachi time (`todayInKarachi`).

- **Future dates (after today) are plannable.** Who is on duty is computed live:
  - start with the members of the assigned team who are available that weekday
  - remove the team members the override marks absent
  - add the karkuns the override adds

  A team only counts for dates on or after its assignment's `startDate`.
- **Today and earlier are locked.** Who is on duty is read from the DutyDayAttendance record. The server refuses plan changes for these dates by comparing dates, so the lock doesn't depend on the nightly job.
- **Creating day attendance records** (`lockDays`). A record is written for a date only when a plan applies to it, meaning a started team assignment or an override. The record's list can be empty. Inserts are safe to repeat because of the unique index. Records are written:
  - by the job `create-duty-day-attendances` ("Create Duty Day Attendances", 00:05) for today
  - when a locked date is read and has no record yet, for example because the job didn't run or the server's clock is behind Karachi
  - before a plan change that would alter locked days (see below)
- **Plan changes**
  - **Setting a shift's team:** the days the old team already covered are locked first. The new team starts tomorrow.
  - **Day overrides:** only accepted for dates after today.
  - **Team member changes** (add or remove a member, change their days): the days the team already covered are locked first, so the change only affects future days. Coordinator changes don't affect planning.
- **Attendance** is set on a karkun's entry in the day's record, so a mark can only exist for someone who was on duty that day. It is set only by the check-in job (§3a); there is no manual marking.
- **Delete guards**
  - A shift or location can't be deleted while it has a team assignment or an override dated after today.
  - A team can't be deleted, or moved to another duty, while it's assigned.
  - A committee can't be deleted while a duty names it as responsible.
  - Day attendance records are history and don't block deletes.
- **Person delete** removes the person from committee members, team members and day attendance records, and counts all three in the person's relation counts.

## 3a. Kiosk check-in and automatic attendance

The public `/attendance` page (an attendance kiosk) identifies a karkun by face photo (`POST /api/attendance/match`, which answers with a signed token for the karkun) and shows their month's attendance and today's duties. Its buttons call `/api/attendance/check-in` and `/check-out` with that token (the karkun id and a 2-minute expiry, signed with `ATTENDANCE_KIOSK_TOKEN_SECRET`; nothing is stored), which set `checkInAt` / `checkOutAt` on their entry in today's day record.

- **Check in** goes to the first of the karkun's duties today (by shift start time) that hasn't ended and has no check-in yet. **Check out** goes to the duty they checked in to most recently and haven't checked out of. Each time is set only once.
- The job `mark-duty-attendance-from-check-ins` ("Mark Duty Attendance From Check-Ins", 04:00) marks **yesterday's** records for every entry that has no attendance yet, from the check-in time and the shift's start time:
  - no check-in → `absent`
  - check-in up to 15 minutes after the start (or earlier) → `present`
  - check-in later than that → `late`
  - A shift with no start time: a check-in makes the karkun `present`; no check-in leaves them unmarked.
- An entry that already has a mark is never overwritten. The job stamps `attendanceUpdatedBy` with the system user.

**Employees** use the same kiosk. Face matching accepts a karkun or an employee, and a person who is both sees their duties and their job together. An employee's job for today is their entry in today's `hr-employee-day-attendances` record for their job (the kiosk locks today's roster first if the daily job hasn't). It shows as a duty with the job's name and the job's start / end time (jobs have `startTime` / `endTime`, stored like a duty shift's), and check in / out set `checkInAt` / `checkOutAt` on that entry by the same rules. The job `mark-employee-absences` (04:00) marks yesterday's unmarked employees the same way: present / late from the check-in and the job's start time, absent without one (except on full day leave); a job with no start time makes a check-in `present`. The month table shows the employee's attendance sheet rows for the month, one per job.

The job roster can't be changed by hand: approved leave is what takes an employee off it. On a full day leave they show as off with no attendance expected, and the kiosk has nothing for them to check in to; a half day leave still expects them. Approving a full day leave after its days were already marked removes those `absent` marks (present and late marks are kept). Cancelling an approved leave marks its past days (up to yesterday) from the employee's check-ins, as the daily job would have; today and later are left to the daily job.

## 4. Attendance report

The Attendance Report page shows monthly totals computed from the day attendance records. Nothing monthly is stored.

- **Selection:** a month and a duty, optionally narrowed to a location and then a shift.
- **Rows:** one per karkun, location and shift. Before reading, any planned past day in the month that has no record yet gets one, so the totals don't depend on the daily job having run.
- **Counts:**
  - Days on duty: the days the karkun appears in a record.
  - Present, Late, Absent, and Not marked.
  - Percentage = round((present + late) / days on duty × 100). Unmarked days count against it.
- **Cards:** printed cards are one per karkun. A karkun on several shifts gets their shift names joined, and a percentage over all their days. The barcode is `<karkunId>-<MMyyyy>` for the attendance month. Meeting cards are labelled for the 1st of the following month.
- **Karkun profile:** the "Attendance Sheets" tab shows the same monthly totals for one karkun across all duties, newest month first.

The old model has been removed: the monthly `hr-attendances` records, the `create-monthly-attendance` job, and `hr-karkun-duties`, which recorded each karkun's duties one by one. Migration 54 drops both collections. A karkun's duties now come from team membership. Karkun lists show "Duty - Team", and the karkun search's duty/shift filter matches team members (for a shift, members of the team assigned to it).

## 5. Open points

- **Editable dates differ.** The server accepts attendance for any locked date (today and earlier); the UI only edits today.
