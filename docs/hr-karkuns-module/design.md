# HR - Karkuns Module: Technical Design

Audience: developers and maintainers. End users should read the [user manual](user-manual.md).

The HR - Karkuns module (menu: **381-A Operations > HR - Karkuns**, path `/hr-karkuns`) manages the organisation's karkuns (volunteers) of Multan. It covers:

- **Karkuns:** the karkun record (shared person data plus `karkunData`), adding people as karkuns, printouts and an Excel export.
- **Duty setup:** duties, their shifts and locations, and teams of karkuns with a coordinator and available weekdays.
- **Duty planning and attendance:** the duty roster per duty location (a team per shift, per-day changes, daily locking), kiosk check-in and check-out, automatic present/late/absent marking and the monthly attendance report.
- **Quality (QMS):** competences and duty requirements, roster warnings, training, controlled documents, induction checklists, corrective actions (NCRs), duty readiness audits, a dashboard with a "needs attention" list, and a computed service record per karkun.

It is a sibling of **HR - Employees** (`/hr-employees`, [design](../hr-employees-module/design.md)). Both modules work on the shared `common-people` collection, but each has its own permissions, user groups, audit log and screens. Migration 10 split the old single HR module into the two (`business-logic/hr-common/split-hr-module.ts`). The attendance kiosk is shared: its logic lives in this module and serves employees too.

## Contents

- [Design principles](#design-principles)
- [Who is a karkun](#who-is-a-karkun)
- [Module shell and navigation](#module-shell-and-navigation)
- [Karkuns](#karkuns)
- [Duties, shifts, locations and teams](#duties-shifts-locations-and-teams)
- [Duty planning and attendance](#duty-planning-and-attendance)
- [Quality management (QMS)](#quality-management-qms)
- [Karkun files](#karkun-files)
- [AI features](#ai-features)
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

1. **Permissions decide who; business logic decides what is valid.** Business logic checks data integrity only: legal status moves, dates, uniqueness, and that people are karkuns. It has no "who" rule.
2. **A karkun's duties come from team membership.** A karkun is on a duty because they are a member of one of its teams. There is no per-karkun duty record (the old `hr-karkun-duties` collection is gone).
3. **Plan the future, lock the past.** Days after today (Karachi) are planned and computed live. Today and earlier are written to a day attendance record and locked; only check-in times and attendance marks change after that. The lock is enforced by comparing dates, not by the nightly job.
4. **Attendance comes only from the kiosk.** Nobody marks attendance by hand. Check-ins set times; a nightly job turns them into present, late or absent.
5. **The karkun QMS is separate from the employee QMS.** It has its own `hr-karkun-*` collections, `karkun-*` business logic and GraphQL, `HR_KARKUNS_*` permissions, `hr-karkun-qms` settings group, `hr-karkun-files` storage folder and UI. The employee code was copied and adapted, never imported; nothing is shared, not even the competency catalogue. The only shared code is generic: `hr-common` helpers (`hrError`, `requireText`, `parseHrDate`), `moveStatus()` from `business-logic/purchasing/internal.ts`, the audit log and the file storage client.
6. **The duty replaces the job; volunteers, not staff.** Competence requirements are set on duties. There are no appraisals (a computed service record takes their place), no training effectiveness checks and no disciplinary register (conduct concerns are restricted NCRs). Karkuns have no hire event, so HR starts every induction.
7. **Warn, never block.** An unmet competence shows as a warning on the duty roster. It never stops a karkun being planned.
8. **Every QMS change has a history.** Workflow documents (training sessions, documents and revisions, inductions, NCRs, audits) carry a `version` field. Status moves go through `moveStatus()`, and edits check the version, so a stale change fails with `CONFLICT` ("changed by someone else. Reload and try again"). Every QMS change writes an audit log.
9. **Computed, never stored.** Attendance totals, gap statuses, the skills matrix, roster warnings, training needs, acknowledgement status, dashboard figures and the service record are worked out when read.
10. **Layering follows `docs/api-design-guidelines.md`.** Collections, then business logic (plain functions that throw `GraphQLError` or `Error`), then thin resolvers that check access and call business logic. Multi-document writes use `runInTransaction`. The `createDuty` and `updateDuty` resolvers still write to `hr-duties` directly; shifts, locations and duty deletes go through `duty-setup.ts`.
11. **Files go to object storage.** Every karkun QMS file is stored in the private `hr-karkun-files` folder through presigned URLs, never in Mongo, Attachments or the DMS. General karkun attachments still use the shared Attachments (`karkunData.attachmentIds`).

## Who is a karkun

Karkuns are people (`common-people`) with `isKarkun: true` and a `karkunData` sub-document (`schemas/people/karkun.ts`).

- `HR_KARKUN_SELECTOR` (`business-logic/hr-common/hr-person-roles.ts`) is `{ isKarkun: true }`. It is used by the karkun reads, the export and the audit log.
- `assertHrPersonRole(personId, 'karkun')` (`hr-common/hr-people.ts`) throws `NOT_FOUND` for a person outside the role. `updateHrPerson`, `setHrPersonImage` and `add/removeHrPersonAttachment` use it, so HR - Karkuns can't edit employee-only records, and the reverse.
- The QMS uses `CURRENT_KARKUN_SELECTOR`: `isKarkun: true` and not deleted.
- **Every employee is also a karkun** (hire and rejoin set `isKarkun`), so employees of Multan appear on the Karkuns list.
- **Multan only.** The Karkuns list (`pagedHrKarkuns`) forces `cityLocationId` to the Multan city under Pakistan (`findMultanCityLocation`). The team, day-override and QMS pickers (`searchHrPickerKarkuns`) also search Multan karkuns only. The Add Karkun candidate picker has no city filter. The Permissions page picker (`searchHrPermissionKarkuns`) searches Multan karkuns with an unlocked user account.
  - Writes enforce it: `createHrKarkun`, `updateHrKarkun` (`hr-karkun-mutations.ts`) and `promoteToKarkun` call `requireMultanKarkunLocation` (`hr-karkun-location.ts`). It refuses any city other than Multan and any mehfil that is not a mehfil under Multan (`BAD_USER_INPUT`).
  - The Add Karkun and General Info City/Mehfil pickers only let Multan and its mehfils be picked; other cities and mehfils are shown greyed out (`karkuns/common/multan-locations.ts`, the `isSelectable` prop of `LocationPickerField`).
  - Older karkuns of other cities still exist in the data. No screen of this module lists or manages them.
- **Deleted karkuns** (`deletedAt` set) are left out of the list, of `hrKarkunById` / `hrKarkunsById`, of the pickers and of days still being planned.
- `ensureKarkuns(ids, {excludeDeleted?})` (`hr-karkuns/ensure-karkuns.ts`) is the planning check: every id must be a person with `isKarkun` ("Please select a valid karkun."). With `excludeDeleted` (adding a team member, adding a karkun to a day), deleted people are refused too.

`karkunData` fields:

| Field | Notes |
|---|---|
| `cityLocationId`, `mehfilLocationId` | Org locations (type `city` / `mehfil`). The mehfil must be in the city. They replace the legacy `cityId` / `cityMehfilId`. |
| `ehadKarkun`, `ehadPermissionDate`, `lastTarteebDate`, `mehfilRaabta`, `msRaabta`, `msLastVisitDate` | |
| `attachmentIds[]` | General attachments (shared Attachments collection) |
| `cardBarcodeId`, `cardBarcodeGeneratedAt` | The current card, generated in the Security module (`business-logic/security/security-cards.ts`) |
| `karkunId` | Id from the legacy `hr-karkuns` collection, for imported records |

The GraphQL `karkunData.teams` field (`graphql-api/common/person/resolvers.ts`) returns the teams the karkun is a member of, through the `hr.karkunTeams` data loader (`data-loaders/hr/karkun-teams.ts`), sorted by name.

## Module shell and navigation

- `ModuleNames.hrKarkuns = 'HR - Karkuns'`, `ModulePaths.hrKarkuns = '/hr-karkuns'`. The module sits under the **381-A Operations** group of the header (`main-layout/header-content.tsx`).
- `isModuleAccessible` shows the module to any user whose effective permissions include one that starts with `hr-karkuns` (the kebab-cased module name). Effective permissions are the user's own, plus their user groups', plus their committees'.
- `main-content.tsx` and `sidebar-content.tsx` lazy-load `modules/hr-karkuns/router` and `sidebar`. Exports are in `modules/hr-karkuns/index.ts`. The router has no index route, so a bare `/hr-karkuns` shows an empty page.
- Paths are in `submodule-paths.ts`, sidebar names in `submodule-names.ts`, and routes in `router.tsx`.

Sidebar (`sidebar.tsx`):

| Group | Items |
|---|---|
| (top) | Karkuns, Duty Roster, Attendance Report |
| Quality | Dashboard, Skills Matrix, Expiring Competences, Training, Documents, Corrective Actions, Audits |
| Setup | Duties & Shifts, Teams, Competencies, Training Courses, Induction Templates, Audit Checklists |
| Administration | Audit Logs, Permissions |

The sidebar shows every item to everyone who can open the module, on purpose. Pages hide the buttons the user can't use:
- the core pages use `useKarkunsAccess` (`common/hooks/use-karkuns-access.ts`): `canManageKarkuns` (`HR_MANAGE_KARKUNS`: New Karkun, Add Karkun, roster add / remove / restore), `canViewTimeAttendance` (`HR_KARKUNS_VIEW_TIME_ATTENDANCE` only: the karkun page's Attendance Sheets tab), `canManageSetup` (`HR_MANAGE_KARKUNS_SETUP_DATA`: Teams actions; Duties & Shifts reads the same permission through `useKarkunQmsAccess().canManageSetup`), `canViewAuditLogs` (the Karkuns list's Audit Log icon) and `canDeleteKarkuns` (super admin: the Karkuns list's Delete icon);
- the QMS pages use `useKarkunQmsAccess` (`common/qms/qms-display.ts`).

The karkun edit page's Save button is always shown. The GraphQL directives are the real check.

**Transcribe tool.** The layout (`main-layout/logged-in-route.tsx`) shows a **Transcribe** button (only a microphone icon) on every page, before Help. It is shared with other modules (`modules/common/transcription/`), and dictation runs in the browser (see the Correspondence [design](../correspondence-module/design.md)). Nothing is saved. Translating goes through the module's own `translateHrKarkunText` mutation (`hr-karkuns-ai/translate-text.ts`, `HR_KARKUNS_USE_AI_ASSISTANT`), with its assistant's model and output limit and the shared budgets, and is logged as `karkun-translation`.

## Karkuns

GraphQL is in `graphql-api/hr-karkuns/karkun/`:

| Operation | Permission |
|---|---|
| `pagedHrKarkuns(filter: KarkunFilter)`, `hrKarkunById`, `hrKarkunsById` | view or manage karkuns |
| `pagedHrPickerKarkuns` (Multan karkuns, picker fields only) | manage karkuns or setup data |
| `pagedHrKarkunCandidatePeople` (people who are not karkuns) | manage karkuns |
| `createHrKarkun`, `promoteHrKarkun`, `updateHrKarkun`, `setHrKarkunProfileImage`, `add/removeHrKarkunAttachment` | manage karkuns |
| `deleteHrKarkun` | super admin only |

`hrKarkunById` and `hrKarkunsById` return current karkuns only: a deleted karkun's page doesn't open.

- **List** (`karkuns/list/`): name, CNIC, contact number and a **Duties** column ("Duty - Team", prefixed `(CO)` for a coordinator, linking to Teams). The filter takes name, CNIC, phone, blood group and a duty/shift cascader; the duty filter matches team members, and a shift narrows to the team assigned to that shift (`search-people.ts`). Row actions: Print, Audit Log (opens Audit Logs with `entityId`; shown with `HR_KARKUNS_VIEW_AUDIT_LOGS`) and Delete (shown to super admins). The gear menu has Print Selected (`/karkuns/print-list`) and Download Selected (`downloadReport('Karkuns', ids)`). New Karkun and Add Karkun show with `HR_MANAGE_KARKUNS`.
- **New Karkun** (`karkuns/new/`) calls `createHrKarkun` → `createHrKarkun` in `hr-karkun-mutations.ts`. It checks the location (Multan, or a mehfil of Multan), sets the Multan city, `isKarkun` and `isVisitor`, `dataSource: HR` and the visitor city Multan, Pakistan.
- **Add Karkun** (`add-karkun-button.tsx`) opens a `PersonPickerDrawer` of people who are not karkuns (visitors and others, any city). Picking one asks for Multan or one of its mehfils, defaulting to Multan, then calls `promoteHrKarkun` → `promoteToKarkun` (`hr-karkuns/promote-karkun.ts`). It refuses deleted people and existing karkuns, checks the location with `requireMultanKarkunLocation`, and keeps an existing visitor city.
- **Edit** (`updateHrKarkun` in `hr-karkun-mutations.ts`) checks the location the same way, then saves through `updateHrPerson('karkun', …)`.
- **Delete** (`deleteHrKarkun` in `hr-karkun-mutations.ts`) soft-deletes the person and takes them off their teams and future day changes in the same transaction; see [Deleting a karkun](#how-a-day-works) under duty planning.
- **Edit page** (`karkuns/edit/edit-form.tsx`), with URL-synced tabs (`?default-active-tab=`):

| Tab | Key | Contents |
|---|---|---|
| General Info | `general` | personal, contact, city/mehfil, address, ehad and education details; picture |
| Attendance Sheets | `attendance` | monthly duty attendance across all duties (`karkunDutyAttendanceSheet`); shown with `canViewTimeAttendance`. If the URL names this tab or `quality` and the user can't see it, the page opens General Info |
| Quality | `quality` | shown only with QMS or service-record access; see [Karkun page Quality tab](#karkun-page-quality-tab) |
| File Attachments | `attachments` | the person's general attachments |

- **Printouts:** the karkun form (detailed and non-detailed, `/karkuns/print/:karkunId`) and the selected karkuns list.

## Duties, shifts, locations and teams

Collections (`collections/hr/`, schemas in `schemas/hr/`):

| Collection | Fields |
|---|---|
| `hr-duties` | `name`, `urduName`, `isMehfilDuty`, `description`, `requirements[]` (QMS) |
| `hr-duty-shifts` | `dutyId`, `name`, `urduName`, `startTime`, `endTime` (timestamps; only the Karachi time of day matters) |
| `hr-duty-locations` | `dutyId`, `name`, `latitude`, `longitude`, `attendanceGeofenceMeters` (50, 100 or 200; only with coordinates) |
| `hr-teams` | `dutyId`, `name`, `description`, `members[{karkunId, isCoordinator?, daysOfWeek?}]` (`daysOfWeek` missing means every day; when present at least one of `Sat`…`Fri`) |

- **Mehfil duties** (`isMehfilDuty: true`) share `hr-duties` but are not used here: `allMSDuties` lists only non-mehfil duties, the Duties & Shifts page creates `isMehfilDuty: false`, and shifts, locations, planning, teams, QMS requirements, document assignments, induction templates and audits refuse mehfil duties. `createDuty` itself still accepts `isMehfilDuty: true` (see [Known limitations](#known-limitations)).
- Duties have no committee and no colour. Committees belong to the Admin module; they only come into this module as permission holders.
- **API** (`graphql-api/hr-karkuns/duty/`, `duty-shift/`, `duty-location/`, `team/`): reads (`allMSDuties`, `allDutyShifts`, `allDutyLocations`, `allTeams`) need view or manage karkuns, or view or manage setup data; `allMSDuties`, `allDutyShifts` and `allDutyLocations` also accept `HR_KARKUNS_VIEW_TIME_ATTENDANCE`, because the roster's and attendance report's pickers use them; `allMSDuties` and `allTeams` also accept the karkun QMS permissions (view QMS, manage QMS, approve documents), because the QMS pages' duty and team pickers use them; every mutation needs `HR_MANAGE_KARKUNS_SETUP_DATA`.
- **Duty setup logic** (`business-logic/hr-karkuns/duty-setup.ts`). `createDuty` and `updateDuty` still write to the collection in the resolver; everything else goes through business logic:
  - `createDutyShift` / `createDutyLocation` need an existing non-mehfil duty ("Please select a valid duty.").
  - `createDutyLocation` / `updateDutyLocation` take optional `latitude`, `longitude` (both or neither) and `attendanceGeofenceMeters` (one of `ATTENDANCE_GEOFENCE_METERS`); a geofence without coordinates is dropped, and clearing the coordinates clears the geofence.
  - `updateDutyShift` / `updateDutyLocation` with a different `dutyId` need an existing non-mehfil duty, and are refused (`CONFLICT`) while anything refers to the shift or location (the uses below).
  - **Deleting** is refused with `CONFLICT`, naming what is in the way, while anything refers to the record. These are history checks, not "planned from today" checks: a shift or location that was ever planned can't be deleted.

    | Record | Refused while it has (`getDutyUses`, `getDutyShiftUses`, `getDutyLocationUses`) |
    |---|---|
    | Duty (`removeMsDuty`) | shifts, locations, teams, team assignments, day overrides, day attendance records, karkun document assignments (`targetType: duty`), induction templates, audits, NCRs, visitor stays |
    | Shift (`removeDutyShift`) | team assignments, day overrides, day attendance records, visitor stays |
    | Location (`removeDutyLocation`) | team assignments, day overrides, day attendance records, NCRs |

  - `DutyType.canDelete`, `DutyShiftType.canDelete` and `DutyLocationType.canDelete` run the same checks, so the delete icon matches what the server allows.
  - Each check and the delete run in one transaction.
- **Teams** (`business-logic/hr-karkuns/teams.ts`):
  - `createTeam` / `updateTeam` take the duty and, optionally, a location and shift. `setTeamAssignment` (`duty-planning.ts`) sets it from **tomorrow**. A team covers at most one location and shift, and each location and shift has at most one team (unique indexes on `teamId` and on `{dutyId, locationId, shiftId}`). Changing the team's duty, or its location and shift, moves it off its old slot from tomorrow; the days the old slot already covered are locked first. A team can move while it is assigned.
  - `addTeamMember` (karkun check, deleted karkuns refused, at least one weekday), `updateTeamMemberDays` and `removeTeamMember` lock the team's past and current days first, in the same transaction, so a change only affects future days. Adding uses `$push` guarded by `members.karkunId: {$ne}`. Changes use the positional `members.$`, and removal uses `$pull`. MongoDB can't enforce one entry per karkun inside an array, so the mutations guard it.
  - `addTeamCoordinator` / `removeTeamCoordinator` set `isCoordinator`; they don't affect planning.
  - `removeTeam` is refused while the team is assigned to a location and shift, and while karkun quality documents are assigned to it (`hr-karkun-document-assignments` with `targetType: team`).
- **UI:**
  - Setup → Duties & Shifts (`ms-duties/`): duties with expandable Shifts and Locations panels, and the QMS Requirements column;
  - Setup → Teams (`teams/`): team form (duty, location / shift), expandable members panel with available days, coordinator toggle and remove.
  - New, edit, delete and member actions on both pages show only with `HR_MANAGE_KARKUNS_SETUP_DATA` (`canManageSetup`). Without it, the pages are read-only lists.

## Duty planning and attendance

Logic: `business-logic/hr-karkuns/duty-planning.ts` (planning, locking, roster, attendance sheets), `duty-check-in-attendance.ts` (marking), `attendance-kiosk.ts` and `kiosk-token.ts` (kiosk); dates in `hr-common/duty-planning-dates.ts` (`Asia/Karachi`, `YYYY-MM-DD` strings, `todayInKarachi`).

Planning is done per **duty location**: a non-mehfil duty plus one of its locations. Future days are planned with a team per shift and per-day changes. At the start of each day, that day's plan is written to a day attendance record and locked. From then on, only check-in times and attendance marks change. Attendance comes only from the kiosk; the Duty Roster shows it read-only.

The separate [Duties and Attendance](../mehfil-location-features/duties-attendance-design-and-usage.md) module, owned by a mehfil, is not this. Its duties, rosters and attendance live in their own `duties-attendance` collections and share no code with HR planning.

### Data model

All collections are MongoDB, so foreign keys are enforced in application code only. `UQ` notes are unique indexes. Every collection also carries the `identifiable` and `timestamps` fields, which are left out of the diagram.

```mermaid
erDiagram
    DUTY ||--o{ DUTY_SHIFT : "has"
    DUTY ||--o{ DUTY_LOCATION : "has"
    DUTY ||--o{ TEAM : "has"

    TEAM }o--o{ PERSON : "members[].karkunId"

    DUTY_LOCATION ||--o{ DUTY_TEAM_ASSIGNMENT : "planned at"
    DUTY_SHIFT ||--o{ DUTY_TEAM_ASSIGNMENT : "for"
    TEAM |o--o| DUTY_TEAM_ASSIGNMENT : "assigned"

    DUTY_LOCATION ||--o{ DUTY_DAY_OVERRIDE : "at"
    DUTY_SHIFT ||--o{ DUTY_DAY_OVERRIDE : "for"
    DUTY_DAY_OVERRIDE }o--o{ PERSON : "added / absent ids"

    DUTY_LOCATION ||--o{ DUTY_DAY_ATTENDANCE : "at"
    DUTY_SHIFT ||--o{ DUTY_DAY_ATTENDANCE : "for"
    DUTY_DAY_ATTENDANCE }o--o{ PERSON : "karkuns[] with attendance"

    DUTY {
        string _id PK
        string name
        string urduName
        bool isMehfilDuty "planning requires false"
        string description
        object_array requirements "QMS: competencyId, requiredLevel, isMandatory"
    }
    DUTY_SHIFT {
        string _id PK
        string dutyId FK
        string name
        string urduName
        date startTime
        date endTime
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
        string description
        object_array members "karkunId FK, isCoordinator, daysOfWeek"
    }
    PERSON {
        string _id PK
        bool isKarkun
        date deletedAt "soft delete"
        object sharedData "name, imageKey, imageThumbnailKey"
    }
    DUTY_TEAM_ASSIGNMENT {
        string _id PK
        string dutyId FK "UQ dutyId, locationId, shiftId"
        string locationId FK
        string shiftId FK
        string teamId FK "UQ"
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

| Collection | Purpose |
|---|---|
| `hr-duty-team-assignments` | `{dutyId, locationId, shiftId, teamId, startDate}`: the team covering a shift at a location from `startDate` onwards |
| `hr-duty-day-overrides` | `{dutyId, locationId, shiftId, date, addedKarkunIds, absentKarkunIds}`: changes for one future day: karkuns added, or team members marked absent |
| `hr-duty-day-attendances` | `{dutyId, locationId, shiftId, shiftName, date, karkuns[]}`: who was on duty for a shift at a location on one day, with each karkun's attendance |

Each entry of a day attendance record:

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

### How a day works

- **Future dates (after today) are plannable.** Who is on duty is computed live (`composeKarkuns`):
  - start with the members of the assigned team who are available that weekday (a team only counts on or after its assignment's `startDate`);
  - remove the team members the override marks absent;
  - add the karkuns the override adds;
  - leave out deleted karkuns (`deletedAt` set), whatever the team or override still names.
- **Today and earlier are locked.** Who is on duty is read from the day attendance record. The server refuses plan changes for these dates by comparing dates, so the lock doesn't depend on the nightly job.
- **Locking** (`lockDays`). A record is written for a date only when a plan applies to it: a started team assignment or an override. The record's list can be empty. Inserts are safe to repeat because of the unique index (a duplicate-key error is ignored outside a transaction, and re-thrown inside one so the driver retries). Records are written:
  - by the job `create-duty-day-attendances` (00:05) for today (`createTodayDutyDayAttendances`);
  - when a locked date is read (`dutyPlanDays`, `dutyAttendanceSheet`, `karkunDutyAttendanceSheet`) and has no record yet, for example because the job didn't run or the server's clock is behind Karachi;
  - before a plan change that would alter locked days (`ensureDutyDayAttendancesForTeam`, see below), and before a karkun is deleted.
- **Plan changes:**
  - **Setting a shift's team** (`setTeamAssignment`, through the team form): the days the old assignment already covered are locked first, the old assignment is removed, and the new one starts tomorrow. Clearing the location and shift removes the assignment.
  - **Day overrides** (`setDutyDayOverride`): only accepted for dates after today. Added karkuns must be karkuns and not deleted; absent ids must be karkuns. An override left empty is deleted.
  - **Team member changes** (add or remove a member, change their days): the days the team already covered are locked first, so the change only affects future days. Coordinator changes don't affect planning.
- **Attendance** is set on a karkun's entry in the day's record, so a mark can only exist for someone who was on duty that day. It is set only by the marking job; there is no API to mark attendance by hand.
- **Delete guards** are in [Duties, shifts, locations and teams](#duties-shifts-locations-and-teams). Day attendance records count as history: a shift, location or duty with any record can't be deleted.
- **Deleting a karkun** (`deleteHrKarkun`, `hr-karkun-mutations.ts`, super admin only) takes them off duty in one transaction:
  1. locks the past and current days of every team they are on (`ensureDutyDayAttendancesForTeam`), so the days they served keep them;
  2. removes them from every team (`$pull`), which also drops any coordinator role;
  3. removes their id from the added and absent lists of every override dated after today, and deletes overrides left empty;
  4. soft-deletes the person (`removePerson`: sets `deletedAt`, writes a `person` audit entry).

  Locked day records are not changed. Restoring the person (Admin → Deleted People, `restorePerson`) does not put them back on their teams. Deleting does not touch the mehfil duty rosters of the separate Duties and Attendance module.

### Kiosk check-in

The public `/attendance` page (`main-layout/attendance-page.tsx`) is an attendance kiosk. REST is in `idreesia-web/imports/startup/server/setup-attendance-endpoints.ts`, mounted at `/api/attendance`, rate limited, 5 MB body.

1. `POST /match` with a camera image: `findPersonByFaceImage` (`business-logic/common/find-person-by-face-image.ts`) picks the best karkun or employee match above the threshold and clearly ahead of the runner-up. It returns the name, photo, this month's attendance, today's duties and a signed token.
2. The token (`kiosk-token.ts`) is `<payload>.<HMAC-SHA256>` of the person id and an expiry 2 minutes ahead, signed with `ATTENDANCE_KIOSK_TOKEN_SECRET`. Nothing is stored; without the secret every check-in fails.
3. `POST /check-in` sets `checkInAt` on the first of today's duties (by shift start time) that hasn't ended and has no check-in. `POST /check-out` sets `checkOutAt` on the duty most recently checked in to and not checked out of. Each time is set once (`$exists: false` guard).

- A karkun's duties today are their entries in today's `hr-duty-day-attendances` records. The kiosk reads them only; it doesn't lock today for karkuns. A shift with no start or end time always counts as not ended; a shift that ends at or before its start runs past midnight.
- **Employees** use the same kiosk. A person who is both sees their duties and their job together. An employee's job for today is their entry in today's `hr-employee-day-attendances` record (the kiosk locks today's job roster first if the daily job hasn't). It shows as a duty with the job's name and start / end time, and check in / out set the times on that entry by the same rules. Marking employees (job `mark-employee-absences`, leave rules) belongs to HR - Employees; see its [design](../hr-employees-module/design.md).

### Marking present, late and absent

`markAttendanceFromCheckIns` (`duty-check-in-attendance.ts`), job `mark-duty-attendance-from-check-ins` at 04:00, marks **yesterday's** records. For every entry with no attendance yet:

- no check-in → `absent`;
- check-in up to 15 minutes after the shift start (`LATE_GRACE_MINUTES`), or earlier → `present`;
- check-in later than that → `late`;
- a shift with no start time: a check-in makes the karkun `present`; no check-in leaves them unmarked.

An entry that already has a mark is never overwritten (`$elemMatch` on `attendance: {$exists: false}`). The job stamps `attendanceUpdatedAt` and `attendanceUpdatedBy` with the `erp-system` user. It only marks records that exist; it doesn't lock yesterday first.

### Attendance report and sheets

- **Attendance Report** (`attendance-report/`, `dutyAttendanceSheet`): monthly totals computed from the day records; nothing monthly is stored.
  - Selection: a month and a duty, optionally narrowed to a location and then a shift (cascader).
  - Rows: one per karkun, location and shift. Before reading, any planned past day in the month that has no record yet is locked, so the totals don't depend on the daily job having run.
  - Counts: days on duty (days the karkun appears in a record), present, late, absent, unmarked, and % = round((present + late) ÷ days on duty × 100), so unmarked days count against it.
  - Menu: Download as CSV (built in the browser), Print → Karkuns List, Print → Attendance Sheet (`/attendance-report/print-attendance-sheet`, one percentage per karkun over all their shifts). There are no printed attendance cards or barcodes.
- **Karkun profile:** the "Attendance Sheets" tab (`karkunDutyAttendanceSheet`) shows the same monthly totals for one karkun across all duties, newest month first.
- **The old model is gone:** the monthly `hr-attendances` records, the `create-monthly-attendance` job, and `hr-karkun-duties` (each karkun's duties one by one). The code no longer uses them, and no current migration touches them. A karkun's duties now come from team membership: karkun lists show "Duty - Team", and the karkun search's duty/shift filter matches team members (for a shift, members of the team assigned to it).

### API

`graphql-api/hr-karkuns/duty-plan/`:

| Operation | Permission |
|---|---|
| `dutyPlanWeek(dutyId, locationId)` (the team per shift) | `HR_KARKUNS_VIEW_TIME_ATTENDANCE` or `HR_MANAGE_KARKUNS` |
| `dutyPlanDays(dutyId, locationId, startDate)` (7 days from `startDate`) | `HR_KARKUNS_VIEW_TIME_ATTENDANCE` or `HR_MANAGE_KARKUNS` |
| `dutyAttendanceSheet(month, dutyId, locationId?, shiftId?)` | `HR_KARKUNS_VIEW_TIME_ATTENDANCE` or `HR_MANAGE_KARKUNS` |
| `karkunDutyAttendanceSheet(karkunId)` | `HR_KARKUNS_VIEW_TIME_ATTENDANCE` only (the karkun page's tab; roster editors don't need it) |
| `setDutyDayOverride` | `HR_MANAGE_KARKUNS` |

### Duty Roster page

`duty-planning/`: a duty location cascader, a start date and a 3 Days / Week view. Future days show add-karkun (Multan karkun picker), mark-off and restore actions that save the day override; these show only with `HR_MANAGE_KARKUNS` (`canManageKarkuns` from `useKarkunsAccess`). Locked days show the kiosk attendance mark (P / L / A / —). Every karkun shown can carry a competence warning icon (see [Duty roster warnings](#duty-roster-warnings)).

## Quality management (QMS)

The karkun QMS was built in three phases; `_plan_documents/hr-karkun-qms-plan.md` describes it:

| Phase | Scope | Migration |
|---|---|---|
| 1 | Competence, duty requirements, skills matrix, roster warnings, training, files | 19 |
| 2 | Controlled documents, induction | 20 |
| 3 | NCRs, duty readiness audits, dashboard, service record | 21 |

Constants are in `constants/hr/karkun-qms.ts`. Collection types are in `collections/hr/karkun-qms-types.ts`. Two rules hold throughout:
- Where a karkun would act for themselves, such as acknowledging a document, HR records it for them with `method: 'hr-recorded'`. `'self'` is reserved for a future mobile app.
- Numbered records use `nextKarkunNumber(type, date)` (`karkun-numbering.ts`, `hr-karkun-counters`, one counter per type and year). Numbers look like `KNCR-2026-0007` and `KAUD-2026-0001`. The year comes from the NCR's `raisedOn` or the audit's `auditDate`.

"Karkun" in the QMS logic means `CURRENT_KARKUN_SELECTOR`. A karkun's duties are the duties of the teams they are a member of. When several of their duties require the same competency, the requirements are merged: the highest level applies, and it is mandatory if any duty says so (`mergeDutyRequirements`). The UI pickers (`pagedHrKarkun…Karkuns`, `…Trainers`, `…Owners`, `…Auditors`) search Multan karkuns through `searchHrPickerKarkuns`.

### Competencies and duty requirements

- **`hr-karkun-competencies`:** `name` (unique, ignoring case), `category` (`skill | qualification | certification | training | behaviour`), `description`, `validityMonths` (1–600; empty means it never expires), `isActive`.
  - A competency used by a duty, a course or a competence record can't be removed, only deactivated (`countKarkunCompetencyUses`).
- **Duty requirements:** `requirements[{competencyId, requiredLevel, isMandatory}]` on `hr-duties`, with levels **1 Basic, 2 Working, 3 Proficient, 4 Expert**.
  - `setDutyRequirements` replaces the whole list; an empty list clears it.
  - Mehfil duties can't have requirements.
  - Each competency appears once and must be active, except one already on the duty (`assertKarkunCompetencyLinks`).
  - The change is audit-logged as `hr-duty`.
- **Logic:** `karkun-competencies.ts`.
- **API:** `allHrKarkunCompetencies`; the catalogue mutations and `setHrKarkunDutyRequirements` need `HR_MANAGE_KARKUNS_SETUP_DATA`. `DutyType.requirements` exposes them.
- **UI:**
  - Setup → Competencies, with the Quality Settings button;
  - Setup → Duties & Shifts has a Requirements column. With the manage setup permission it opens `ms-duties/requirements-modal.tsx`; without it, it shows the count only.

### Competence records and the skills matrix

- **`hr-karkun-competences`:**
  - `personId`, `competencyId`, `level`, `achievedOn` (not in the future), `expiresOn`, `source` (`manual | training`), `trainingSessionId`, `remarks`, `verifiedAt/By`;
  - `expiresOn` is used as given (a certificate's own expiry), else worked out from `validityMonths`. It must be after `achievedOn`;
  - `isCurrent`: the latest record by `achievedOn` (then `createdAt`) for the person and competency. Renewing adds a record, and older ones stay as history (`refreshCurrent`).
- **Logic** (`karkun-competences.ts`):
  - `recordKarkunCompetence` is for current karkuns and active competencies only;
  - `updateKarkunCompetence` corrects level, dates and remarks, and clears the verification;
  - `verifyKarkunCompetence` records that HR checked the evidence, once;
  - `removeKarkunCompetence` deletes the record and its files, and an older record becomes current again.
- **Gap status** (`karkunCompetenceStatusOf`), checked in this order:
  1. `not-required`: none of the karkun's duties require it;
  2. `missing`: no current record;
  3. `expired`: `expiresOn` before today;
  4. `below-level`: level under the required level;
  5. `expiring`: `expiresOn` within `expiryWarningDays`;
  6. `met`.

  `getKarkunRecordStatus` gives a current record a status even when no duty requires it, so expiry still shows. Superseded records have no status.
- **Functions:**
  - `getKarkunCompetenceGaps(personId)`: one cell per merged requirement of the karkun's duties; empty when they are on no team;
  - `getKarkunSkillsMatrix({dutyIds, teamId})`: the karkuns on the teams of the given duties (none given: every non-mehfil duty with requirements; `teamId` narrows to one team) against the competencies those duties require. A cell none of the karkun's own duties require is `not-required` but still shows what they hold;
  - `searchKarkunExpiringCompetences({withinDays, dutyId})`: current records already expired or expiring within `withinDays` (default 30, at most 3650), optionally for one duty's karkuns.
- **API:** `hrKarkunCompetencesByPersonId`, `hrKarkunCompetenceGaps`, `hrKarkunSkillsMatrix(dutyIds, teamId)`, `pagedHrKarkunExpiringCompetences`. Competence mutations need `HR_KARKUNS_MANAGE_QMS`.
- **UI:**
  - Quality → Skills Matrix, with a duty filter, a team filter (teams of the chosen duties, from `allTeams` through the `hrKarkunQmsTeams` client query), coloured status tags and an **Excel** button (the `HrKarkunSkillsMatrix` export);
  - Quality → Expiring Competences, with a days filter and a duty filter. It opens on the Quality Settings' expiry warning days; that value is added to the choices (30, 60, 90 days, 6 months, expired only) when it isn't one of them;
  - the karkun's Quality tab.

### Duty roster warnings

- **`getDutyCompetenceWarnings(dutyId, karkunIds)`:** for each karkun, the **duty's own** mandatory requirements they don't meet. Requirements of the karkun's other duties are not used.
- Warned statuses (`KARKUN_ROSTER_WARNING_STATUSES`): `missing`, `below-level`, `expired`. `expiring` doesn't warn. Karkuns with nothing to warn about are left out.
- **API:** `hrKarkunDutyCompetenceWarnings(dutyId, karkunIds)`, gated by `HR_KARKUNS_VIEW_TIME_ATTENDANCE` or `HR_MANAGE_KARKUNS` (the roster's own permissions, not the QMS ones).
- **UI:** `duty-planning/roster-view.tsx` collects every karkun shown on the roster (team karkuns and added karkuns of every slot) and runs the query once. `roster-board.tsx` shows `CompetenceWarning` (`competence-warning.tsx`): a warning icon with a tooltip listing each unmet competence, its status and the level needed.
- Nothing on the roster checks the warnings. Planning, adding and removing karkuns work as before.

### Training

- **`hr-karkun-training-courses`:** `title`, `description`, `competencies[{competencyId, level}]` (what passing gives), `durationHours`, `deliveryType` (`internal | external`), `isActive`.
  - A course with sessions can't be removed, only deactivated.
  - There is no refresher field: the competency's validity decides when a refresher is due.
- **`hr-karkun-training-sessions`:**
  - `courseId`, `title` (defaults to the course title), `scheduledOn`, `endsOn` (not before `scheduledOn`), `trainerPersonId` (internal, a karkun) or `trainerName` (external), `venue`, `remarks`;
  - `status` (`planned → completed | cancelled`), `completedAt/By`, `cancelledAt/By`, `cancellationReason`, `version`;
  - `attendees[{personId, attendance, result, score, remarks}]`, where `attendance` is `present | absent` and `result` is `pass | fail | n/a` ("Not Assessed"). An absent attendee is always `n/a`, with no score.
  - There is no effectiveness check.
- **Logic** (`karkun-training.ts`):
  - sessions need an active course; attendees must be current karkuns;
  - details and attendees change only while planned; only a planned session can be cancelled;
  - **`completeKarkunTrainingSession`:** needs the session's version, at least one attendee, a result for every attendee, and the session not in the future. In one transaction it:
    - marks the session completed;
    - for each attendee who was present, passed and is still a current karkun, records each **active** competency of the course (`source: 'training'`, `trainingSessionId`, remarks `Training: <title>`) through `recordKarkunCompetence`;
    - dates the record on the session's last day (`endsOn`, else `scheduledOn`), never later than now;
    - never lowers the level of a current record still valid on that date: the new level is the higher of the two.
  - **`getKarkunTrainingNeeds({dutyId})`:** builds the skills matrix for the duty (or every duty with requirements). For each active course, it lists karkuns with a required cell that is `missing`, `below-level`, `expired` or `expiring`, where the course gives that competency at the required level or above. A karkun can appear under several courses. Courses with the most people come first.
- **API:** `allHrKarkunTrainingCourses`, `pagedHrKarkunTrainingSessions` (statuses, course, attendee, dates), `hrKarkunTrainingSessionById`, `hrKarkunTrainingSessionsByPersonId`, `hrKarkunTrainingNeeds(dutyId)`.
- **Permissions:** sessions need `HR_KARKUNS_MANAGE_QMS`; courses need the setup permissions.
- **UI:** Setup → Training Courses; Quality → Training, with the Training Needs button (`training-needs-modal.tsx`); a session page with its attendees, completion and files.

### Controlled documents

- **`hr-karkun-documents`:**
  - `documentNo` (at most 50 characters, unique ignoring case), `title`, `category` (`policy | sop | code-of-conduct | duty-briefing | form | other`), `description`, `ownerPersonId`;
  - `reviewIntervalMonths` (1–120, default 12);
  - `currentRevisionId`, `effectiveDate`, `reviewDueDate`, `lastReviewedAt/By`;
  - `status` (`active | obsolete`), `version`.
- **`hr-karkun-document-revisions`:**
  - `revisionNo` (numbered per document), `changeSummary`;
  - `status`: `draft → submitted → approved`, then `superseded`; or `withdrawn` from draft or submitted;
  - a submitted revision can be **returned** to draft with `returnReason`;
  - its text is Markdown only (no files): `englishContent` (required to submit) and `urduContent` (optional), each up to `MAX_KARKUN_DOCUMENT_CONTENT_LENGTH` (200,000 characters). `englishUpdatedAt` and `urduUpdatedAt` move only when that language's text changes, so the page can warn when the Urdu text is older than the English;
  - the text can change only while the revision is a draft. `saveKarkunDocumentRevisionContent` saves both languages under one version check; the audit entry records only the lengths;
  - a new revision starts from the current revision's text in both languages;
  - English is the reference version: the AI assistant's `search_sops` / `get_sop` tools and SOP rule extraction read only `englishContent`, and the assistant can't query `urduContent`.
- **`hr-karkun-document-assignments`:** `targetType` (`duty | team | person`) and `targetId`. The whole set is replaced on save. Mehfil duties, unknown teams and non-karkuns are refused.
- **Audience** (`getKarkunDocumentAudience`): the current karkuns who are members of the teams of the assigned duties, members of the assigned teams, or assigned by name.
- **`hr-karkun-document-acknowledgements`:** `documentId`, `revisionId`, `personId`, `acknowledgedAt`, `method`, `recordedBy`, unique per revision and person.
- **Logic** (`karkun-documents.ts`):
  - one open (draft or submitted) revision per document; obsolete documents can't get a revision, and a document with an open revision can't be made obsolete;
  - approval sets the effective date (today by default) and the review due date (one interval later), supersedes the previous revision, moves `currentRevisionId` and clears the last review, in one transaction;
  - changing the review interval moves the review due date (from the last review, else the effective date);
  - `recordKarkunDocumentReview` needs an approved revision and pushes the review date on by one interval from the review date;
  - acknowledgements are recorded for the current revision only, for karkuns in the audience, not in the future and not before the effective date. Karkuns who already acknowledged are skipped;
  - a new revision means everyone must acknowledge again;
  - `getPersonKarkunDocuments(personId)` lists the active documents with an approved revision that apply to a karkun, with their acknowledgement.
- **API:** `pagedHrKarkunDocuments` (text, category, status, `reviewDue`), `allHrKarkunDocuments`, `hrKarkunDocumentById`, `hrKarkunDocumentRevisionById`, `saveHrKarkunDocumentRevisionContent`, `hrKarkunDocumentAcknowledgementStatus`, `hrKarkunDocumentsByPersonId`, and the duty, team and karkun pickers.
- **Permissions:**
  - `HR_KARKUNS_MANAGE_QMS`: documents, revisions, submit, withdraw, assignments, acknowledgements;
  - `HR_KARKUNS_APPROVE_DOCUMENTS`: approve or return a revision;
  - either one can record a review.
- **UI:** Quality → Documents, a document page (revisions, assignments, acknowledgements, a Compliance Rules button), a revision page (`documents/revision-content-page.tsx`: English / Urdu switch, the stale-Urdu warning, Save, Submit, Approve and Return, and the AI panel), and the karkun's Quality tab.
- **AI on the revision page** (`hr-karkuns-ai/document-chat.ts`, `drafting.ts`; REST in `setup-hr-karkun-ai-endpoints.ts`), all metered as the `karkun-drafting` feature:
  - **Draft with AI:** `POST /api/hr-karkun-ai/document-chat` with a `language` (`en` or `ur`). The page keeps one chat per language;
  - **Update the other language:** `POST /api/hr-karkun-ai/document-translate`. The result goes into the other language's editor (with Undo); nothing is saved;
  - **Review with AI:** `reviewHrKarkunDocumentContent(documentId, content, language)`;
  - the REST endpoints need `HR_KARKUNS_MANAGE_QMS`; the review also accepts `HR_KARKUNS_APPROVE_DOCUMENTS`.

### Induction checklists

- **`hr-karkun-induction-templates`:** `name`, `dutyIds` (empty means the default), `items[{_id, title, documentId?, courseId?}]`, `isActive`.
  - At least one item. An item can link a karkun document or a karkun course, not both.
  - Each duty has at most one active template, and there is at most one active default. Mehfil duties are refused.
  - A template used by an induction can't be removed, only deactivated.
- **`hr-karkun-inductions`:** `personId`, `templateId`, `templateName`, `startedOn`, a copy of the template's items with `completedOn/By` and `remarks`, `status` (`open | completed | cancelled`), `completedAt`, `cancelledAt/By`, `version`.
- **Logic** (`karkun-inductions.ts`):
  - there is no hire event, so **HR starts every induction** (`startKarkunInduction`). Nothing starts one automatically;
  - the template defaults to the first active template (by name) for any of the karkun's duties, else the default template. HR can pick another active template;
  - one open induction per karkun; the start date can't be in the future;
  - items are ticked and unticked by hand while the induction is open. A tick date can't be in the future or before the start. The induction completes when every item is done;
  - document and course items are **not** ticked automatically by acknowledgements or training;
  - an open induction can be cancelled. After a completed or cancelled one, HR can start a new one;
  - an induction open more than 30 days (`KARKUN_INDUCTION_OVERDUE_DAYS`) is overdue.
- **API:** `allHrKarkunInductionTemplates`, `hrKarkunInduction(personId)` (latest not cancelled), `hrKarkunInductionsByPersonId`.
- **Permissions:** starting, ticking and cancelling need `HR_KARKUNS_MANAGE_QMS`; templates need the setup permissions.
- **UI:** Setup → Induction Templates; the karkun's Quality tab (Start Induction / Start a New Induction).

### Corrective actions (NCRs)

- **`hr-karkun-ncrs`:**
  - `ncrNo` (`KNCR-<year>-<seq>`), `title`, `raisedOn` (not in the future);
  - `dutyId?`, `locationId?` (a location of that duty; needs the duty), `personId?` (a current karkun);
  - `source` (`audit | incident | complaint | grievance | other`) and `sourceRefId`;
  - `severity` (`minor | major | critical`), `description`, `rootCause`, `isRestricted`;
  - `actions[{_id, description, ownerPersonId? (a current karkun), dueDate, completedOn?, completedBy?, remarks?}]`;
  - `verifications[{effective, remarks?, verifiedOn, verifiedBy}]`: every check made, oldest first;
  - `closedAt/By`, `cancelledAt/By`, `cancellationReason`, `version`.
- **Status:** `open → investigating → action-planned → implemented → verified → closed`. Anything before closed can be cancelled.
- **Step rules** (`karkun-ncrs.ts`):
  - details, including the root cause, can be edited until closed or cancelled;
  - `planKarkunNcrActions` works from open or investigating, and needs a root cause and at least one action;
  - actions can be added, edited and removed while open, investigating or action-planned; a completed action can't be edited or removed;
  - actions are marked done only while action-planned, with a date not in the future;
  - `markKarkunNcrImplemented` needs every action done;
  - `verifyKarkunNcr` works from implemented. `effective: false` needs remarks and sends the NCR back to action-planned;
  - `closeKarkunNcr` works only from verified.
- **Restricted NCRs:** every function takes `KarkunNcrAccess {canSeeRestricted}`, set by the resolvers from `HR_KARKUNS_VIEW_RESTRICTED_CAPA`.
  - Without it, a restricted NCR behaves as if it did not exist: lists, reads, moves, files, the NCR on an audit finding, and dashboard and alert counts.
  - Only users who can see restricted NCRs can restrict one.
  - The audit log of a restricted NCR records only `restricted: true` and the status.
  - Conduct concerns and grievances about a karkun are recorded this way (the Restricted switch's help text says so); there is no disciplinary register.
- **Search** (`searchKarkunNcrs`): statuses, severity, source, duty, person, and `overdueActions` (unfinished NCRs with an action past its due date and not done).
- **Permissions:** `HR_KARKUNS_MANAGE_QMS`; `HR_KARKUNS_VIEW_QMS` can read.
- **UI:** Quality → Corrective Actions (default filter "Not closed"), an NCR page with actions, verifications and files.

### Duty readiness audits

- **`hr-karkun-audit-checklists`:** `name`, `items[{_id, title, guidance?, autoCheck?}]` (at least one), `isActive`. A checklist used by an audit can't be removed.
- **`hr-karkun-audits`:**
  - `auditNo` (`KAUD-<year>-<seq>`), `title`, `checklistId`, `checklistName`, `auditDate`, `auditorPersonId` (a current karkun);
  - `dutyIds`: the duties it covers; empty means every non-mehfil duty. Unknown and mehfil duties are refused;
  - `status`: `planned → in-progress → completed`, or `cancelled` from planned or in-progress;
  - `findings[{_id, itemId, title, guidance, autoCheck, result, notes, isAutoResult, affectedPersonIds, ncrId}]`, copied from an active checklist when the audit is planned. Later checklist changes don't affect it;
  - `startedAt/By`, `completedAt/By`, `cancelledAt/By`, `cancellationReason`, `version`.
- **Rules** (`karkun-audits.ts`):
  - details can change while planned or in progress;
  - findings are recorded only while in progress. `result` is `conform | nonconform | observation | not-applicable`;
  - `completeKarkunAudit` needs a result on every finding.
- **Automatic checks** (`runKarkunAuditAutoChecks`, using `karkun-quality-checks.ts`). Each is scoped to the audit's duties; empty means every non-mehfil duty. "The karkuns in scope" are the current karkuns on the teams of those duties.

  | `autoCheck` | Checklist name | Finds |
  |---|---|---|
  | `missing-mandatory-competence` | Mandatory competences held | Karkuns with a mandatory requirement of their duties (merged across the duties in scope) that is `missing` or `below-level`, from the skills matrix |
  | `expired-competence` | No expired competences | Karkuns with an `expired` record of a competency their duties require (mandatory or not) |
  | `document-not-acknowledged` | Documents acknowledged | Karkuns in scope who are in the audience of an active document with an approved revision and haven't acknowledged that revision. The notes list each document number with its count |
  | `induction-overdue` | Inductions finished within 30 days | Karkuns in scope with an open induction started more than 30 days ago |
  | `shift-not-covered` | Every shift has a team | Location and shift pairs of the duties (every location × every shift of the duty) with no team assignment in effect today (`startDate` today or earlier) |
  | `shift-without-coordinator` | Every covered shift has a coordinator | Covered location and shift pairs whose team has no member with `isCoordinator` |

  - A finding is `conform` when nothing is found and `nonconform` otherwise.
  - People checks set `affectedPersonIds`. Shift checks leave it empty and describe each slot in the notes as "Duty / Location / Shift (Team)".
  - The checks can be run again. A finding with an NCR is left alone. A finding whose result or notes were recorded by hand (`recordKarkunAuditFinding` clears `isAutoResult`) keeps them; only its affected people are brought up to date. Every other automatic finding gets the new result, notes and affected people, with `isAutoResult: true`.
- **NCRs from findings:** `raiseKarkunNcrFromAuditFinding` raises one from a nonconformity or an observation, once per finding, while the audit is in progress. The NCR gets:
  - title `<auditNo>: <finding title>`, `source: 'audit'`, `sourceRefId` = the audit;
  - the given severity and description, else the finding's notes;
  - the duty when the audit covers exactly one duty;
  - `isRestricted: false`.
- **Permissions:** `HR_KARKUNS_MANAGE_QMS`; checklists need the setup permissions.
- **UI:** Setup → Audit Checklists; Quality → Audits; an audit page with findings, linked NCRs and files.

### Dashboard and alerts

- **`getKarkunQmsDashboard({dutyId}, access)`** (`karkun-qms-dashboard.ts`). The scope is the current karkuns on the teams of the duty, or of every non-mehfil duty. It returns:
  - `activeKarkuns`: karkuns in scope;
  - **competence:** required cells of the skills matrix, met (`met` or `expiring`), coverage %, missing (`missing` or `below-level`), expiring and expired; and the same per duty, counting only the cells that duty requires;
  - **training this year:** completed sessions (with a duty: only sessions with an attendee in scope) and distinct karkuns in scope who were present and passed;
  - **documents:** active documents, acknowledgements needed and done among the scope (current revisions only), acknowledgement %, and documents due for review. With a duty, only documents whose audience includes karkuns of that duty (`findKarkunDocumentIdsForDuties`);
  - **inductions:** open, and overdue (open more than 30 days);
  - **corrective actions:** open NCRs (every status before closed, verified included: `OPEN_KARKUN_NCR_STATUSES`), awaiting closure (verified) and overdue actions. With a duty, only NCRs of that duty. Restricted NCRs count only for users who can see them;
  - **attendance**, see below;
  - the current alerts.
- **Attendance window:** the last 90 days (`KARKUN_ATTENDANCE_WINDOW_DAYS`), today included, as Karachi dates, from `hr-duty-day-attendances`.
  - Only marked attendance counts: `present`, `late` and `absent`, overall and per duty, as counts and percentages of the marked total.
  - **Attendance reliability** (service record) is (present + late) ÷ marked shifts. Unmarked shifts are left out. Note that the monthly Attendance Report counts unmarked days against the percentage, so the two figures differ.
  - **"No duty in 90 days"** (`karkunsWithoutDuty`, `karkunsWithoutDutyIds`): karkuns in scope with no `present` or `late` day in the window. Being on a roster and marked absent, or left unmarked, doesn't count as a day on duty.
  - The per-duty table has a row for each duty with karkuns on its teams or attendance in the window.
- **`getKarkunQmsAlerts(access, dutyId?)`** returns only alerts with a count. The dashboard passes its duty filter, so the Needs attention list is narrowed the same way as the tiles; the standalone `hrKarkunQmsAlerts` query covers every duty:

  | Key | Counts |
  |---|---|
  | `competences-expired` | Karkuns with an expired required competence |
  | `competences-expiring` | Karkuns with a required competence expiring |
  | `documents-review-due` | Active documents with `reviewDueDate` today or earlier |
  | `ncr-actions-overdue` | Overdue actions of unfinished NCRs the user can see |
  | `inductions-overdue` | Karkuns with an induction open more than 30 days |
  | `shifts-without-coordinator` | Covered shifts whose team has no coordinator |
  | `shifts-not-covered` | Location and shift pairs with no team |
  | `sop-findings` | Open SOP compliance findings (every duty only: findings are not kept per duty) |

- **Shift coverage rule** (`karkun-quality-checks.ts`): a location and shift is covered when a team assignment in effect today (`startDate` today or earlier) gives it a team. A team assigned today starts tomorrow (today's roster is already locked), so the shift counts as covered from tomorrow.
- **UI:** Quality → Dashboard (`qms-dashboard/`):
  - a duty filter, an Excel button and a reload button;
  - Card + Statistic tiles in four groups (Competence; Attendance; Training and induction; Documents and corrective actions). Most tiles link to the filtered list;
  - a "Needs attention" list with a View link for each alert except overdue inductions (`alertLinks`, which adds the duty to the expiring-competences and NCR links);
  - the Documents-due tile and alert link open Documents with `reviewDue=true` only: the Documents page has no duty filter;
  - a per-duty table of competence and attendance.
- **No notifications:** the alerts are worked out when the dashboard loads. Nothing is sent to anyone.
- **API:** `hrKarkunQmsDashboard(dutyId)` and `hrKarkunQmsAlerts`, gated by `HR_KARKUNS_VIEW_QMS` or `HR_KARKUNS_MANAGE_QMS`.

### Service record

- **`getKarkunServiceRecord(personId)`** (`karkun-service-record.ts`), for current karkuns only, takes the place of appraisals. It is read-only and stores nothing. It returns:
  - **teams:** each team the karkun is on, with its duty, the location and shift it is assigned to (a team has at most one), and whether the karkun is its coordinator;
  - **attendance** from `hr-duty-day-attendances` up to today: first and last duty date, and for all time and the last 12 months:
    - `daysOnDuty`: distinct dates;
    - `shifts`: rows on duty (a day can have more than one);
    - `present`, `late`, `absent`, `unmarked`;
    - `reliabilityPercent`: (present + late) ÷ marked;
  - **training:** completed sessions the karkun was on, with attendance and result, and how many were attended and passed;
  - `currentCompetences`: current records not expired;
  - `inductionsCompleted`;
  - **documents:** how many apply, and how many current revisions were acknowledged.
- **API:** `hrKarkunServiceRecord(personId)`, gated by `HR_KARKUNS_VIEW_QMS` or `HR_KARKUNS_MANAGE_QMS`. It includes training results, so `HR_VIEW_KARKUNS` / `HR_MANAGE_KARKUNS` alone are not enough.
- **UI:** the Service Record section of the karkun's Quality tab (`service-record/karkun-service-record.tsx`).

### Karkun page Quality tab

The karkun edit page's **Quality** tab (key `quality`, `competence/karkun-competence.tsx`) shows when the user can see any QMS area or the service record (`useKarkunQmsAccess`). Its sections are:
- **Duty Requirements** (gaps, with a badge of unmet ones), **Competence Records** (with files, renew, edit, verify, delete), **Training** and **Induction**: shown with view QMS or manage QMS;
- **Documents** and their acknowledgement status: shown with view QMS, manage QMS or approve documents;
- **Service Record**: shown with view QMS or manage QMS.

It has no NCR or audit section.

## Karkun files

`business-logic/hr-karkuns/karkun-files.ts`, `graphql-api/hr-karkuns/karkun-file/`, UI `common/qms/files-panel.tsx` (`KarkunFilesPanel`). These are QMS files only; general karkun attachments use the shared Attachments.

1. `createKarkunFileUpload` checks the owner can take files, writes a `pending` record and returns a presigned PUT URL, valid for 15 minutes.
2. The browser PUTs the file to `hr-karkun-files/<ownerType>/<ownerId>/<fileId>.<ext>` (`StorageFolders.HrKarkunFiles`, private).
3. `completeKarkunFileUpload` checks the stored object exists and has the declared size, and marks the record `ready`. Only the user who started the upload can complete it or cancel it (`abortKarkunFileUpload`).
4. `hrKarkunFileDownload` returns a presigned URL valid for 5 minutes, as a download under the file's own name or inline.

Limits: 10 MB; PDF, images, plain text, CSV, Word and Excel. File names are at most 255 characters and contain no slashes. Completing and deleting write an `hr-karkun-file` audit entry. Stored copies are deleted after the transaction commits; a failed delete is only logged. Deleting a competence record deletes its files; no other owner can be deleted.

| Owner type | View | Manage | When files can change |
|---|---|---|---|
| `competence` | view or manage QMS | manage QMS | always |
| `training-session` | view or manage QMS | manage QMS | always, including completed and cancelled sessions |
| `ncr` | view or manage QMS | manage QMS | NCR not closed or cancelled; restricted NCRs hidden without the restricted permission |
| `audit` | view or manage QMS | manage QMS | audit not completed or cancelled |

The rules are in `KARKUN_FILE_PERMISSIONS` (`karkun-file/access.ts`) and the `OWNERS` table in `karkun-files.ts`. The operations' `@checkPermissions` allow the union of the permissions; each resolver then calls `assertCanAccessKarkunFiles` (the owner type's view or manage list) and `assertCanSeeKarkunFileOwner` (restricted NCRs).

## AI features

The AI features of HR - Employees, brought to karkuns. The code is a copy (`business-logic/hr-karkuns-ai/`), never shared with `hr-employees-ai/`. What is shared:
- the model client (`server/ai/llm-client.ts`, DO Serverless Inference) and the read-only database connection (`server/ai/ai-db.ts`, `AI_MONGO_URL`);
- the Admin → AI Settings group `hr-ai`: models, prices, the per-feature models, budgets and query limits;
- the `ai-usage-logs` collection, so budgets and spend count both modules. The karkun features are logged as `karkun-assistant`, `karkun-drafting`, `karkun-queries`, `karkun-sop-rules` and `karkun-translation`, and the AI Settings spend table names them.

The concurrent-query limit is counted per module, so up to twice `maxConcurrentQueries` data queries can run at once across the two modules.

### Assistant

- **Page:** AI Assistant (top of the sidebar, `ai-assistant/`). Streamed through `POST /api/hr-karkun-ai/chat` (`HR_KARKUNS_USE_AI_ASSISTANT`), with Server-Sent Events.
- **Tools:**
  - `run_query`: one aggregation pipeline on one collection, run on the read-only connection under the access policy, with a time limit, a row limit and a concurrency cap;
  - `show_table` and `show_stats`: show a stored query result below the answer;
  - `show_karkun`: up to 6 karkun cards, loaded in the browser through `hrKarkunById` under the user's own permissions;
  - `search_sops` and `get_sop`: the English text of the current approved revisions of active karkun documents.
- **Conversations** (`hr-karkun-ai-conversations`) are private to their owner and kept 90 days after the last message. **Query results** (`hr-karkun-ai-query-results`) are kept 24 hours; Run Again (`rerunHrKarkunAiQueryResult`) runs the stored query again, with no AI, under the same id.
- **API:** `hrKarkunAiStatus`, `hrKarkunAiConversations`, `hrKarkunAiConversationById`, `deleteHrKarkunAiConversation`, `hrKarkunAiQueryResult`, `rerunHrKarkunAiQueryResult`, all gated by `HR_KARKUNS_USE_AI_ASSISTANT` (the status also accepts manage QMS and approve documents, for the revision page).

### Access policy

`access-policy.ts` decides what a query may read, in code; the model is told the same in its prompt but is not trusted with it. A Manage permission includes its View permission.

| Collections | Need |
|---|---|
| `common-people` (current Multan karkuns only: `isKarkun`, not deleted, `karkunData.cityLocationId` = Multan; nobody when there is no Multan location) | `HR_VIEW_KARKUNS` |
| `hr-teams`, `hr-duty-shifts`, `hr-duty-locations` | view karkuns, time & attendance, or view setup |
| `hr-duties` (mehfil duties left out) | the same, or view QMS |
| `hr-duty-team-assignments`, `hr-duty-day-overrides`, `hr-duty-day-attendances` | `HR_KARKUNS_VIEW_TIME_ATTENDANCE` |
| `hr-karkun-competencies`, `-training-courses`, `-induction-templates`, `-audit-checklists` | view setup or `HR_KARKUNS_VIEW_QMS` |
| `hr-karkun-competences`, `-training-sessions`, `-documents`, `-document-revisions`, `-document-assignments`, `-document-acknowledgements`, `-inductions`, `-audits` | `HR_KARKUNS_VIEW_QMS` |
| `hr-karkun-ncrs` (restricted NCRs left out without `HR_KARKUNS_VIEW_RESTRICTED_CAPA`) | `HR_KARKUNS_VIEW_QMS` |

- No HR - Employees collection, no user or AI collection and no other module is readable.
- **Hidden fields** can't be mentioned anywhere in a pipeline and are stripped from results: the personal identifiers (CNIC, phone numbers, addresses, email, bank details, face data, file keys), `cardBarcodeId`, the whole `employeeData` sub-document (every employee is also a karkun, and a karkun user must never see pay or employment data) and `urduContent`.
- The forced filters are added at the top level and inside every `$lookup`, `$unionWith`, `$graphLookup` and `$facet`. Writes, JavaScript and operators that read field names as data are refused.
- `data-dictionary.ts` describes each policy collection; the prompt includes only those the user may read.

### SOP compliance rules

- **Collections:** `hr-karkun-sop-rules` and `hr-karkun-sop-findings` (constants in `constants/hr/karkun-sop-rules.ts`).
- A rule comes from an approved karkun SOP: proposed by the AI from its English text (`extractHrKarkunSopRules`, metered as `karkun-sop-rules`) or written by hand. It is `draft → approved → retired`; changing an approved rule sends it back to draft. A rule whose SOP has a newer approved revision shows Needs Review until someone marks it reviewed.
- **Standard checks** (`sop-checks.ts`, built on `karkun-quality-checks.ts`): mandatory competence missing, required competence expired, document not acknowledged, induction overdue, training refresher overdue (a course every N months), NCR open too long (restricted NCRs left out). Checks about people take optional duties: the karkuns on those duties' teams, or on every non-mehfil duty's teams. There is no probation check: karkuns have no appraisals.
- **Query rules** run with `sopRuleAccess()`: view karkuns, time & attendance, setup and QMS, without restricted NCRs, because every karkun QMS user sees the findings.
- **Findings** keep their state between runs: new ones are added, ones no longer found are removed, and dismissed findings and their NCRs stay. Raising an NCR creates a karkun NCR with source `sop-check` (`KarkunNcrSource.SOP_CHECK`) and links it; the NCR page links back to the rule's findings.
- **Permissions:** manage, propose, test and check rules: `HR_KARKUNS_MANAGE_QMS`; approve rules: `HR_KARKUNS_APPROVE_DOCUMENTS`; view rules and findings: view or manage QMS, or approve documents; dismiss, reopen and raise an NCR: `HR_KARKUNS_MANAGE_QMS`.
- **UI:** Quality → SOP Rules and Quality → SOP Findings (`sop-rules/`), the Compliance Rules button on a document page, and the `sop-findings` dashboard alert.
- The nightly job `check-karkun-sop-rules` runs at 04:45.

## Settings

Settings are stored in `system-settings` (`business-logic/admin/system-settings.ts`). A missing document means the defaults apply.

| Group | Key | Default | Edited from | Permission |
|---|---|---|---|---|
| `hr-karkun-qms` | `expiryWarningDays` (1–365) | 30 | Setup → Competencies → Quality Settings | setup data |
| `face-recognition-self-attendance` | `matchThreshold`, `minMatchMargin`, `minDetectionScore`, `minFacePixels`, `minSharpness`, `minFacePose` | 0.5, 0.1, 0.6, 96, 50, 60 | Admin system settings (not this module) | Admin |

- `expiryWarningDays` decides the `expiring` status everywhere it is shown: gaps, record statuses, the skills matrix, training needs, the dashboard and alerts. Roster warnings don't include `expiring`. Read it with `hrKarkunQmsSettings`; change it with `updateHrKarkunQmsSettings`. The Expiring Competences page opens on this setting, and its days filter can change it for the page.
- The face settings tune the kiosk match (`find-person-by-face-image.ts`).
- The kiosk token secret is the environment variable `ATTENDANCE_KIOSK_TOKEN_SECRET`.
- The late grace (15 minutes) and the QMS windows (30-day induction overdue, 90-day attendance window) are constants.

## Scheduled jobs

These are Agenda jobs in `business-logic/jobs/job-definitions-registry.ts`.

| Job | Cron | Does |
|---|---|---|
| `create-duty-day-attendances` | `5 0 * * *` | Locks today's duty days for every started team assignment and today's overrides (`createTodayDutyDayAttendances`) |
| `mark-duty-attendance-from-check-ins` | `0 4 * * *` | Marks yesterday's unmarked karkuns present, late or absent from kiosk check-ins, as the `erp-system` user (`markAttendanceFromCheckIns`) |
| `check-karkun-sop-rules` | `45 4 * * *` | Checks the approved karkun SOP rules (no AI) and updates their findings (`runNightlySopRuleCheck` in `hr-karkuns-ai/sop-rules.ts`) |

Locking doesn't depend on the first job: a missing day record is also written when the roster or an attendance sheet is read, and before team changes (see [How a day works](#how-a-day-works)). The kiosk and the marking job only read existing records, though, so a day nobody locked has nothing to check in to or mark.

Apart from the SOP rule check, the module's QMS has no scheduled jobs: alerts are computed when the dashboard loads.

## Permissions

There are 12 permissions, all prefixed `hr-karkuns-`. Each one is listed in four places:
- `constants/permissions.ts`;
- the `Permission` enum in `graphql-api/_directives/permission.ts`;
- `HrKarkunsPermissionCatalog` (`constants/hr/permission-catalog.ts`, features `karkuns`, `time-attendance`, `quality`, `ai`, `setupData`, `administration`; used by the module's Permissions page);
- `HrKarkunsPermissionsData` (the Admin picker, node `module-hr-karkuns` with `module-hr-karkuns-karkuns`, `module-hr-karkuns-time-attendance`, `module-hr-karkuns-quality`, `module-hr-karkuns-ai` and `module-hr-karkuns-setup-data`).

After adding one, run `yarn codegen` and update the authorization-matrix snapshot.

| Constant | Value | Allows |
|---|---|---|
| `HR_VIEW_KARKUNS` | `hr-karkuns-view` | See karkuns, duties and teams; the `Karkuns` export |
| `HR_MANAGE_KARKUNS` | `hr-karkuns-manage` | All of the above, plus add, edit and promote karkuns, their picture and attachments, and day overrides on the roster (add, mark off, restore); also sees the roster and attendance report so it can plan, but not a karkun's Attendance Sheets tab |
| `HR_KARKUNS_VIEW_TIME_ATTENDANCE` | `…-view-time-attendance` | The roster, its competence warnings, the attendance report and a karkun's attendance sheets |
| `HR_VIEW_KARKUNS_SETUP_DATA` | `…-view-setup-data` | Read the setup lists: duties, shifts, locations, teams; the QMS catalogue (competencies, courses, induction templates, audit checklists) and Quality Settings |
| `HR_MANAGE_KARKUNS_SETUP_DATA` | `…-manage-setup-data` | Everything in view setup data, plus change the setup lists, team members and duty requirements. Every setup read accepts it alongside `HR_VIEW_KARKUNS_SETUP_DATA` |
| `HR_KARKUNS_VIEW_QMS` | `…-view-qms` | Read every QMS feature except restricted NCRs: records, matrix, training, documents, inductions, NCRs, audits, dashboard, service record; the `HrKarkunSkillsMatrix` and `HrKarkunQmsDashboard` exports |
| `HR_KARKUNS_MANAGE_QMS` | `…-manage-qms` | Competence records, training sessions and inductions, the document register and its revisions (with Draft, Translate and Review with AI), assignments, acknowledgements and reviews, NCRs and duty readiness audits, and all their files; SOP rules (propose, add, change, retire, check now) and findings (dismiss, raise an NCR); also reads what it works on |
| `HR_KARKUNS_APPROVE_DOCUMENTS` | `…-approve-documents` | Approve or return revisions, reviews, Review with AI; approve SOP rules |
| `HR_KARKUNS_VIEW_RESTRICTED_CAPA` | `…-view-restricted-capa` | See (and set) restricted NCRs; the AI assistant can then read them too |
| `HR_KARKUNS_USE_AI_ASSISTANT` | `…-use-ai-assistant` | The AI Assistant page, which reads only what the user's other karkun permissions allow (see [AI features](#ai-features)), and translating in the Transcribe tool |
| `HR_KARKUNS_VIEW_AUDIT_LOGS` | `…-view-audit-logs` | The Audit Logs page |
| `HR_KARKUNS_MANAGE_PERMISSIONS` | `…-manage-permissions` | The Permissions page |

`deleteHrKarkun` is `@superAdminOnly`. The public kiosk endpoints have no user; they rely on the face match, the signed token and rate limiting.

Enforcement:
1. `@checkPermissions` on every Query and Mutation. The authorization-matrix snapshot and `unprotected-fields` tests fail on anything unprotected.
2. Extra checks inside resolvers and business logic: the restricted-NCR access (`hasOnePermission(user, [HR_KARKUNS_VIEW_RESTRICTED_CAPA])` in the NCR, audit and dashboard resolvers), the karkun file owner checks, and `assertHrPersonRole` on person edits.
3. `/generate-report` entries in `rest-api/report-access.ts` (`Karkuns`, `HrKarkunSkillsMatrix`, `HrKarkunQmsDashboard`). `karkunReportNcrAccess(user)` gives the dashboard export the user's restricted-NCR access.
4. `/api/attendance` is on the `ALLOWED` list of `rest-guards-coverage.test.ts` because it is public on purpose.

UI hooks (`useKarkunsAccess`, `useKarkunQmsAccess`) only hide buttons and sections. Super admins hold every permission.

### Permissions page

`permissions/` has two tabs, Permissions and User Groups, both gated by `HR_KARKUNS_MANAGE_PERMISSIONS`. Business logic is in `business-logic/hr-common/` (`permissions.ts`, `user-groups.ts`, `hr-modules.ts` with `HR_KARKUNS_MODULE`); API is in `graphql-api/hr-karkuns/permission/` and `user-group/`.

- **Holders:** a permission can be given to users (resolved from a karkun with an active user account, through `Users.personId`; `pagedHrKarkunsPermissionKarkuns` searches Multan karkuns only), to the module's user groups, or to committees (their members and coordinators hold it). Locked accounts and super admins are left out and can't be added.
- **Groups:** rows of the shared `user-groups` collection with `moduleName = 'HR - Karkuns'`. Names are unique across all groups, ignoring case. A group with members can't be deleted.
- **Logging:** every change writes a `PERMISSIONS_CHANGED` security log.
- **Scope:** only permissions in the module's catalog can be changed here (`assertHrPermission`).

## Audit logs

- **Query:** `pagedHrKarkunsAuditLogs`, gated by `HR_KARKUNS_VIEW_AUDIT_LOGS`. It searches the module's entity types, plus person changes of the module's own people (`personEntitySelector: HR_KARKUN_SELECTOR`). The page reads an `entityId` URL parameter (the Karkuns list's Audit Log action uses it).
- **Entity types** (`ENTITY_TYPES` in `graphql-api/hr-karkuns/audit-log/resolvers.ts`; constants `EntityType.KARKUN`, `HR_DUTY` and `HR_KARKUN_*` in `constants/audit/entity-type.ts`):
  - `karkun`;
  - `hr-duty` (duty requirements only);
  - competency, competence record, training course and session;
  - karkun file;
  - document, revision and acknowledgement (logged against the document);
  - induction template and induction;
  - NCR, audit checklist and audit;
  - SOP rule and SOP finding.
- The list (`audit-logs/list/list.tsx`) names each type and links to its page where one exists (`entityPath`). Competence records, files, revisions and inductions have no link.
- Restricted NCR entries carry no details.
- **Not audited:** duty, shift and location changes (other than requirements), teams and membership, day overrides, check-ins and attendance marks. The day records keep `attendanceUpdatedAt/By` and `updatedAt/By`.

## Reports and exports

| Export | Where | Gate |
|---|---|---|
| `Karkuns` | `/generate-report`, `karkuns-exporter.ts`; argument: comma-separated person ids; columns No., Name, S/O, CNIC, Mobile No., Blood Group; non-karkuns are skipped. Also used by HR - Employees | `HR_VIEW_KARKUNS` or `HR_MANAGE_KARKUNS` |
| `HrKarkunSkillsMatrix` | `/generate-report`, `karkun-qms-exporters.ts`; argument: comma-separated duty ids (empty: every duty with requirements), optionally followed by `;<teamId>`; one row per karkun with their duties, one column per competency (level, what is needed, status, expiry) | `HR_KARKUNS_VIEW_QMS` or `HR_KARKUNS_MANAGE_QMS` |
| `HrKarkunQmsDashboard` | `/generate-report`, `karkun-qms-exporters.ts`; argument: a duty id or empty; one row per figure, then per duty, then per alert | `HR_KARKUNS_VIEW_QMS` or `HR_KARKUNS_MANAGE_QMS` |
| Attendance report CSV | built in the browser on Attendance Report | page access |
| Printouts | karkun form (detailed, non-detailed), karkuns list, attendance sheet | page access |

The dashboard export counts restricted NCRs only for users holding `HR_KARKUNS_VIEW_RESTRICTED_CAPA` (`karkunReportNcrAccess`), as the dashboard does. `karkun-qms-exporters.ts` is kept out of the business-logic barrel because it needs `exceljs`. The exporters are registered in `idreesia-web/imports/startup/server/setup-rest-endpoints.ts`. There is no NCR export.

## Migrations and indexes

The migrations are in `idreesia-web/imports/startup/server/migrations/` and run at startup (`migrateTo('latest')`).

| # | File | Purpose |
|---|---|---|
| 4 | `4-create-people-hr-indexes.ts` | People indexes (`isKarkun`, `karkunData.*`, the face vector search index); `hr-teams.members.karkunId`; `hr-duty-locations.dutyId`; `hr-duties.committeeId` (a leftover: duties no longer have the field); `ensureDutyPlanIndexes` |
| 10 | `10-create-leaves.ts` | Splits HR into the two modules (`splitHrModule`: renames permissions, moves or splits user groups, re-tags people tags) |
| 19 | `19-create-karkun-qms-indexes.ts` | `ensureKarkunQmsIndexes`: competency name; competence `{personId, competencyId, isCurrent}`, `{isCurrent, expiresOn}`, `competencyId`, `trainingSessionId` (sparse); duty `requirements.competencyId` (sparse); course `competencies.competencyId`; session `{status, scheduledOn}`, `courseId`, `attendees.personId`; file `{ownerType, ownerId}` |
| 20 | `20-create-karkun-document-indexes.ts` | `ensureKarkunDocumentIndexes`: document `documentNo` (unique), `{status, reviewDueDate}`; revision `{documentId, status}`; assignment `documentId`, `{targetType, targetId}`; acknowledgement `{revisionId, personId}` (unique), `personId`; induction `{personId, status}`, `templateId` |
| 21 | `21-create-karkun-capa-indexes.ts` | `ensureKarkunCapaIndexes`: counter `{type, year}` (unique); NCR `ncrNo` (unique), `{status, raisedOn}`, `actions.dueDate`, `personId` (sparse), `dutyId` (sparse); checklist `name`; audit `auditNo` (unique), `{status, auditDate}`, `checklistId` |
| 23 | `23-create-karkun-ai-indexes.ts` | `ensureKarkunAiIndexes` (`hr-karkuns-ai/ai-indexes.ts`): conversations `{userId, updatedAt}`, a TTL of 90 days on `updatedAt`, `{userId, messages.queries.resultId}`; query results a TTL of 24 hours on `createdAt`. `ensureSopRuleIndexes` (`hr-karkuns-ai/sop-rules.ts`): rules `{documentId, status}`; findings `{ruleId, key}` (unique), `{status, documentId, ruleId, label}` |

The QMS index functions are in `business-logic/hr-karkuns/karkun-qms-indexes.ts`; migrations 19–21 only create indexes. The duty plan indexes are also created at runtime, once per process, by `ensureDutyPlanIndexes()` (`duty-planning.ts`): assignments `{dutyId, locationId, shiftId}` (unique) and `teamId` (unique, replacing an older non-unique index); overrides and day attendances `{dutyId, locationId, shiftId, date}` (unique); day attendances `{karkuns.karkunId, date}`.

## Testing

- **Vitest** uses an in-memory Mongo replica set. The business-logic tests in `business-logic/hr-karkuns/` are:
  - core: `duty-planning.test.ts` (including deleted karkuns left out of planned days), `duty-check-in-attendance.test.ts`, `duty-setup.test.ts` (duty, shift and location delete and move guards, duty checks), `teams.test.ts` (including the document-assignment delete guard), `ensure-karkuns.test.ts`, `promote-karkun.test.ts` (Multan check), `hr-karkun-mutations.test.ts` (create and update location checks, `deleteHrKarkun`), `kiosk-token.test.ts`, `karkuns-exporter.test.ts`;
  - QMS: `karkun-competences.test.ts` (catalogue, duty requirements and merging, records, gaps, skills matrix, roster warnings, expiring records), `karkun-training.test.ts`, `karkun-documents.test.ts`, `karkun-inductions.test.ts`, `karkun-ncrs.test.ts`, `karkun-audits.test.ts` (including hand-entered results kept on re-run, mehfil duties refused), `karkun-qms-dashboard.test.ts` (including the Excel exports), `karkun-service-record.test.ts`.
- The AI tests are in `business-logic/hr-karkuns-ai/`: `access-policy.test.ts` (no HR - Employees collection, no `employeeData`, restricted NCRs filtered inside `$lookup`, `$unionWith` and `$facet`, Multan karkuns only, Manage includes View), `run-query.test.ts`, `query-results.test.ts`, `usage.test.ts`, `sop-tools.test.ts`, `document-chat.test.ts`, `drafting.test.ts` and `sop-rules.test.ts`.
- There is no test file for `attendance-kiosk.ts`, `hr-karkun-location.ts` (covered through the create, update and promote tests) or `karkun-files.ts`. Face matching is covered by `business-logic/common/find-person-by-face-image.test.ts`.
- **Related tests:**
  - `hr-common`: duty-planning-dates, hr-people, permissions, user-groups, split-hr-module;
  - `jobs/job-definitions-registry.test.ts`.
- **CI gates:** `authorization-matrix.test.ts` (snapshot), `unprotected-fields.test.ts`, `reference-reads-gated.test.ts`, `rest-guards-coverage.test.ts` and `rest-api/report-access.test.ts` (covers `Karkuns`, `HrKarkunSkillsMatrix`, `HrKarkunQmsDashboard` and `karkunReportNcrAccess`).
- Run targeted test files during development. After changes, run the full `yarn run lint` (as CI does) and the typechecks.

## Where things live

| Piece | Location |
|---|---|
| Collections and schemas | `idreesia-common/server/collections/hr/`, `…/schemas/hr/` (duty, duty-shift, duty-location, team, duty-team-assignment, duty-day-override, duty-day-attendance, `karkun-*`), `…/schemas/people/karkun.ts`; QMS types in `collections/hr/karkun-qms-types.ts` |
| Business logic | `idreesia-common/server/business-logic/hr-karkuns/` (exported from `index.ts`); shared people, roles, pickers, permissions, groups and dates in `…/hr-common/` |
| Karkun writes | `…/hr-karkuns/hr-karkun-mutations.ts` (create, update, delete), `…/hr-karkuns/promote-karkun.ts`, `…/hr-karkuns/hr-karkun-location.ts` (Multan check) |
| Duty setup | `…/hr-karkuns/duty-setup.ts` (duty delete, shifts, locations, use checks), `…/hr-karkuns/teams.ts` |
| Planning and attendance | `…/hr-karkuns/duty-planning.ts`, `duty-check-in-attendance.ts`, `attendance-kiosk.ts`, `kiosk-token.ts`, `ensure-karkuns.ts`; dates in `…/hr-common/duty-planning-dates.ts` |
| Shared QMS checks | `…/hr-karkuns/karkun-quality-checks.ts` (audits, dashboard, alerts) |
| Exporters | `…/hr-karkuns/karkuns-exporter.ts`, `…/hr-karkuns/karkun-qms-exporters.ts` |
| AI | `…/business-logic/hr-karkuns-ai/` (copied from `hr-employees-ai/`, never shared); constants in `constants/hr/karkun-ai.ts` and `constants/hr/karkun-sop-rules.ts`; GraphQL in `graphql-api/hr-karkuns/ai/` and `karkun-sop-rules/`; REST in `idreesia-web/imports/startup/server/setup-hr-karkun-ai-endpoints.ts` |
| Face match | `…/business-logic/common/find-person-by-face-image.ts` |
| GraphQL | `idreesia-common/server/graphql-api/hr-karkuns/<feature>/` (karkun, duty, duty-shift, duty-location, team, duty-plan, permission, user-group, audit-log, `karkun-*`); `karkunData.teams` in `graphql-api/common/person/` |
| Data loaders | `idreesia-common/server/data-loaders/hr/` (`karkun-teams`; `karkun-qms`: competencies, courses, documents, duties, locations, shifts) |
| Constants | `idreesia-common/constants/hr/karkun-qms.ts`, `constants/hr/permission-catalog.ts`; permissions in `constants/permissions.ts`; audit types in `constants/audit/entity-type.ts` |
| Settings | `…/business-logic/admin/system-settings.ts` (`hr-karkun-qms`, `face-recognition-self-attendance`) |
| File storage folder | `…/server/file-storage/folders.ts` (`HrKarkunFiles`) |
| Jobs | `…/business-logic/jobs/job-definitions-registry.ts` |
| REST | `idreesia-web/imports/startup/server/setup-attendance-endpoints.ts` (kiosk), `setup-rest-endpoints.ts` (`/generate-report`) |
| Migrations | `idreesia-web/imports/startup/server/migrations/` (4, 10, 19–21, 23) |
| UI | `idreesia-web/imports/ui/modules/hr-karkuns/`: `karkuns/`, `ms-duties/`, `teams/`, `duty-planning/`, `attendance-report/`, `permissions/`, `audit-logs/`, `competence/`, `training/`, `documents/`, `induction/`, `ncrs/`, `audits/`, `qms-dashboard/`, `service-record/`, `ai-assistant/`, `sop-rules/`, `common/` (`hooks/use-karkuns-access.ts`, `qms/`); Multan pickers in `karkuns/common/multan-locations.ts` |
| Kiosk page | `idreesia-web/imports/ui/main-layout/attendance-page.tsx` (route `/attendance`) |
| Navigation | `sidebar.tsx`, `router.tsx`, `submodule-paths.ts`, `submodule-names.ts` |
| Related docs | [Duties and Attendance](../mehfil-location-features/duties-attendance-design-and-usage.md) (the separate mehfil duty module), [Mehfil Karkuns](../mehfil-location-features/mehfil-karkuns.md) (read-only mehfil karkun list in Workspaces) |
| Plan | `_plan_documents/hr-karkun-qms-plan.md` |

## Known limitations

General:
- **Web only.** The mobile app has nothing for HR - Karkuns, and QMS acknowledgements are always recorded by HR.
- **The sidebar shows every item** to every user of the module, on purpose; a page the user can't read loads no data. The pages hide the buttons the user can't use, except the karkun edit page's **Save** button, which is always shown (the server refuses the change).
- **Legacy karkuns of other cities** exist in the data. New and edited karkuns must be of Multan, but no screen lists or manages the older ones.
- **`createDuty` still accepts `isMehfilDuty: true`.** The Duties & Shifts page always sends `false`, but the resolver doesn't check. A mehfil duty created this way is not listed here and is refused by shifts, locations, teams, planning and the QMS.
- **Not audited:** duty setup (other than requirements), teams, overrides and attendance marks.

Deleting a karkun:
- **Restoring a deleted karkun** (Admin → Deleted People) doesn't put them back on their teams or future day changes. Add them again on Setup → Teams.
- **Mehfil duty rosters are not touched.** Deleting a karkun doesn't remove them from the rosters of the separate Duties and Attendance module.

Duty planning and attendance:
- **Attendance comes only from the kiosk.** HR can't mark or correct attendance; a missed check-in becomes absent.
- **The kiosk and the marking job need today's record.** They read the day records but don't create them. If the 00:05 job didn't run and nobody opened the roster, karkuns have nothing to check in to that day.
- **The roster shows 7 days from the start date** (`dutyPlanDays`); the 3-day view uses the first three.
- **Two percentages:** the monthly Attendance Report counts unmarked days against the percentage; the QMS reliability figure leaves them out.

QMS:
- **NCR person filter:** `pagedHrKarkunNcrs` takes `personId`, but the Corrective Actions page has no picker for it. It is read from the `personId` URL parameter only, and nothing in the UI links with it.
- **Overdue inductions** have no View link on the dashboard, in the alert or the tile, because there is no all-inductions page. They are found on each karkun's Quality tab.
- **Documents-due link isn't narrowed by duty.** With a duty chosen, the dashboard's documents-due count is for that duty, but its tile and alert open Documents unfiltered by duty (the page has no duty filter).
- **Induction ticking:** document and course items are not ticked automatically when an acknowledgement or a training result is recorded.
- **Karkuns with no duty:** the dashboard returns their ids, but the UI shows only the count.
- **Files of competence records and training sessions** can be added and deleted at any time, including after a session is completed or cancelled.
- **Acknowledgements** can be removed whatever the revision or the document's status.
- **No notifications.** If they are added later, each alert should go to the holders of the permission for its area (users, user groups and committees), not to one chosen committee.
