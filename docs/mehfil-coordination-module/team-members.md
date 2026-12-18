# Mehfil Coordination: Team Members

The karkuns who are currently on the mehfil coordination team, the people who go on [visits](visits.md). Web only, under **Mehfil Coordination > Setup > Team Members**.

A visit's travellers are picked from this list, and only team members can be added as travellers.

Being on the team is a record, not access. It gives no permission in the module; who can see or change anything is still decided by the Mehfil Coordination permissions alone.

## Using it

- **Add Member** opens the karkun picker (karkuns of any city). Pick as many as needed; people already on the team are marked.
- The bin icon on a row takes that person off the team.
- A member who stops being a karkun stays on the list, tagged **No longer a karkun**, until someone removes them.

## Rules

- Only a current karkun can be added, and only once.
- Anyone on the team can be removed, karkun or not.
- Removing someone from the team doesn't take them off visits they are already on.
- When a person is permanently deleted from the ERP, their team membership goes with them.

## Permissions

The page uses the Setup Data permissions:

| Permission | Allows |
|---|---|
| `mehfil-coordination-view-setup-data` | See the team |
| `mehfil-coordination-manage-setup-data` | See the team, and add or remove members |

## Where things live

| Part | Location |
|---|---|
| Collection and schema | `idreesia-common/server/{collections,schemas}/mehfil-coordination/team-member*.ts` |
| Rules | `idreesia-common/server/business-logic/mehfil-coordination/team-members.ts`, `team-internal.ts` (the traveller checks) |
| GraphQL | `idreesia-common/server/graphql-api/mehfil-coordination/team-member/` |
| Index | Migration 31, through `ensureTeamMemberIndexes` (unique `personId`) |
| Page | `idreesia-web/imports/ui/modules/mehfil-coordination/team-members/` |

## Data model

`mehfil-coordination-team-members`: one document per member, `{ personId, createdAt, createdBy, updatedAt, updatedBy }`. Adding and removing are written to the audit log against the member document.

## API

| Operation | Permission |
|---|---|
| `allMehfilCoordinationTeamMembers` | View or Manage Setup Data |
| `pagedMehfilCoordinationTeamKarkuns` (the picker) | Manage Setup Data |
| `addMehfilCoordinationTeamMember(personId)` | Manage Setup Data |
| `removeMehfilCoordinationTeamMember(personId)` | Manage Setup Data |
