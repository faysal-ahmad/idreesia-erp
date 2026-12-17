# Mehfil Coordination: Visits

Trips the mehfil coordination team makes to cities and mehfils: the plan, the notes taken at each place, and the action items agreed there. Web only, under **381-A Operations > Mehfil Coordination**.

It looks like committee [meetings](../committee-headless-modules/meetings-design-and-usage.md) but shares no code or collections with them. Meetings assume workspaces, RSVPs and one set of minutes per event; a visit has several stops, each with its own people, notes and action items.

## Contents

- [Using it](#using-it)
- [Rules](#rules)
- [Permissions](#permissions)
- [Where things live](#where-things-live)
- [Data model](#data-model)
- [API](#api)
- [Simultaneous edits](#simultaneous-edits)
- [Known limitations](#known-limitations)

## Using it

1. **Plan the trip.** On **Visits**, click **New Visit** and enter the title, dates, purpose, travel arrangements and travellers. Travellers are picked from the [team members](team-members.md). One or more travellers can be marked as lead.
2. **Add the stops.** On the visit's **Locations** tab, add each city or mehfil with its date, an optional time, and the people to meet. The people picker offers karkuns from that location first, then all karkuns. Anyone who is not a karkun goes in **Others met**.
3. **Record the trip.** Open a location to mark it visited or skipped, mark each person met or not met, write the visit notes, and add action items with an assignee and a due date.
4. **Complete the visit** once every location is visited or skipped.
5. **Follow up.** **Visit Action Items** lists the items of every visit. It opens on the unfinished ones and can be filtered by status, assignee, location and overdue.

The **Visits** page switches between a list and a month calendar. The calendar shows a visit on every day it covers, coloured by status, with cancelled visits struck through. The list's filters do not apply to the calendar.

## Rules

A visit is `planned`, `completed` or `cancelled`. The status people see splits `planned` by today's date in Karachi: **Upcoming**, **In Progress** or **To Be Completed** (the end date has passed). This is worked out on each read and never stored.

| Action | Allowed when |
|---|---|
| Change the dates, travellers or stops | The visit is planned |
| Change the visit's dates | No location would fall outside them |
| Add a location | It is a city or mehfil, its date is within the visit, and it is not already on the visit that day |
| Mark a location visited | Its date has come |
| Skip a location, or cancel a visit | A reason is given |
| Replace a location with another | It is not marked visited |
| Remove a location | It has no notes or action items (otherwise skip it) |
| Complete a visit | It has started and no location is still planned |
| Cancel a visit | It is planned and has no unfinished action items |
| Delete a visit | It is not completed and has no notes or action items (otherwise cancel it) |
| Reopen a visit | It is completed or cancelled |

- On a **completed** visit, notes, people met, remarks and action items can still change.
- A **cancelled** visit is read-only. That is why its action items must be finished or cancelled first.
- Travellers, people to meet and assignees must be current karkuns when they are added. Travellers must also be on the team. Those already on a record stay if they leave later (the karkuns or the team).
- A person on a visit can't be permanently deleted from the ERP.

## Permissions

| Permission | Allows |
|---|---|
| `mehfil-coordination-view-visits` | See visits, notes and action items |
| `mehfil-coordination-manage-visits` | All of the above, and every change |

Assignees get no access from being assigned: someone without a visit permission can't see or update their items in the ERP.

## Where things live

| Part | Location |
|---|---|
| Statuses and limits | `idreesia-common/constants/mehfil-coordination-visits.ts` |
| Collections and schemas | `idreesia-common/server/{collections,schemas}/mehfil-coordination/` |
| Rules | `idreesia-common/server/business-logic/mehfil-coordination/visit*.ts` |
| GraphQL | `idreesia-common/server/graphql-api/mehfil-coordination/{visit,visit-action-item}/` |
| Indexes | Migration 30, through `ensureVisitIndexes` |
| Pages | `idreesia-web/imports/ui/modules/mehfil-coordination/{visits,visit-action-items}/` |

## Data model

| Collection | One document per | Main fields |
|---|---|---|
| `mehfil-coordination-visits` | Visit | `title`, `purpose`, `startDate`, `endDate`, `travelArrangements`, `travellers[{ personId, isLead }]`, `status`, completion and cancellation fields, `version` |
| `mehfil-coordination-visit-locations` | Stop | `visitId`, `locationId`, `visitDate`, `visitTime`, `people[{ personId, met }]`, `othersMet`, `remarks`, `status`, `skipReason`, `notes`, `notesUpdatedAt`, `notesUpdatedBy`, `version` |
| `mehfil-coordination-visit-action-items` | Action item | `visitId`, `visitLocationId`, `locationId`, `title`, `description`, `assigneeId`, `dueDate`, `status`, `completedAt`, `completedBy` |

- Dates are `YYYY-MM-DD` strings and times are `HH:mm`.
- An action item's `locationId` is a copy of its stop's, so items can be filtered by place. It is updated if the stop's location changes.
- `met` is missing until someone records it.
- Every change is written to the audit log. For notes, the log says that they were updated or cleared, not what they said.

## API

Every read accepts either visit permission; every mutation needs Manage.

| Queries | Purpose |
|---|---|
| `pagedMehfilCoordinationVisits` | The list. Filtering by a city also finds its mehfils |
| `mehfilCoordinationVisitCalendar` | Every visit with a day between two dates, unpaged |
| `mehfilCoordinationVisitById` | One visit with its locations and action items |
| `pagedMehfilCoordinationVisitActionItems` | Action items across visits |
| `pagedMehfilCoordinationVisitTravellerKarkuns` | The traveller picker: team members who are still karkuns |
| `pagedMehfilCoordinationVisitKarkuns` | The picker for people to meet and assignees |

| Mutations | On |
|---|---|
| `create…`, `update…`, `complete…`, `cancel…`, `reopen…`, `deleteMehfilCoordinationVisit` | The visit |
| `add…`, `update…`, `removeMehfilCoordinationVisitLocation` | A stop |
| `setMehfilCoordinationVisitLocationStatus`, `…PersonMet`, `…LocationNotes` | What happened at a stop |
| `create…`, `update…`, `deleteMehfilCoordinationVisitActionItem`, `setMehfilCoordinationVisitActionItemStatus` | An action item |

## Simultaneous edits

- **Details:** visits and stops carry a `version`. Saving from an outdated form is refused with `CONFLICT`.
- **Notes:** these are checked against the time the notes were last saved, not `version`, so marking someone as met doesn't block a colleague who is writing. If someone else saved the notes first, the save is refused and the writer is asked to copy their text before reloading.
- **Across documents:** changing a stop or an action item also updates its visit. A visit therefore can't be completed or deleted while a stop is being added to it.
- **Action items** have no version check: the last save wins.

## Known limitations

- No notifications or reminders.
- No photos or files.
- Not available in the mobile app.
