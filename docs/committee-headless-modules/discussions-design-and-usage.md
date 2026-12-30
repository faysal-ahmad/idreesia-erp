# Discussions

Discussions is a **headless backend module**. It gives a committee a private group conversation: messages, threads, reactions, pins, stars, files, search, mentions and unread counts. The module owns **discussion workspaces**, one per committee that has the feature turned on, and every message in them. Messages are kept in the ERP's database and files in its object storage.

## Contents

- [Where things live](#where-things-live)
- [Responsibilities: caller vs. module](#responsibilities-caller-vs-module)
- [The module contract](#the-module-contract)
- [Workspace lifecycle](#workspace-lifecycle)
- [Message functions](#message-functions)
- [Rules worth knowing](#rules-worth-knowing)
- [Files](#files)
- [Unread messages](#unread-messages)
- [Notifications](#notifications)
- [Committee Discussions feature](#committee-discussions-feature)
- [Clients](#clients)
- [Data model](#data-model)
- [Limits and constants](#limits-and-constants)
- [Known limitations](#known-limitations)

## Where things live

| Piece | Location |
|---|---|
| Module | `idreesia-common/server/business-logic/discussions/` |
| Collections, schemas | `idreesia-common/server/{collections,schemas}/discussions/` |
| Constants | `idreesia-common/constants/discussions.ts` |
| Committee feature handler | `idreesia-common/server/business-logic/admin/committee/discussions.ts` |
| GraphQL and access checks | `idreesia-common/server/graphql-api/workspaces/discussions/` |
| File routes | `idreesia-web/imports/startup/server/setup-workspace-discussion-endpoints.ts` |
| Web: reusable UI and `DiscussionDataProvider` | `idreesia-web/imports/ui/modules/common/discussions/` |
| Web: committee page and provider | `idreesia-web/imports/ui/modules/workspaces/discussions/` |
| Mobile screens | `idreesia-mobile/imports/ui/workspaces/discussions/` |
| Indexes | migration 34 |

The module is server-only. Import it from `meteor/idreesia-common/server/business-logic/discussions`.

## Responsibilities: caller vs. module

**The caller decides access.** Nothing in the module checks who may take part. The caller establishes that first (for committees: the person's role allows it and Discussions is enabled; see [Committee Discussions feature](#committee-discussions-feature)), then passes the workspace id and the acting user.

**The caller also says who takes part.** The module keeps no membership. Functions that handle mentions take `participants`, the people who can be mentioned.

**The module enforces:**

- **Isolation.** Every message and file lookup includes the workspace id, so an id from another workspace is "not found".
- **Own messages only.** A user can edit or delete only their own messages.
- **Limits** on messages, files and search text.

## The module contract

`discussionsModule` implements the shared `HeadlessModule` contract (see [headless-module-notifications.md](headless-module-notifications.md)).

| Function | What it does |
|---|---|
| `createWorkspace({ name, createdBy, metadata })` | Creates a workspace record. Returns `{ module: 'discussions', workspaceId }`. |
| `archiveWorkspace(workspace, userId)` | Soft-deletes the workspace and leaves a notice. Does nothing if already deleted. |
| `addUser(workspace, userId)` | Leaves a notice that the person was added. |
| `removeUser(workspace, userId)` | Leaves a notice that the person was removed. |

Also exported: `findDiscussionsWorkspace(workspaceId)` (deleted ones included, or `null`) and `restoreDiscussionsWorkspace(workspaceId, userId)`.

## Workspace lifecycle

1. **Create.** One record in `discussions-workspaces`.
2. **Archive.** The workspace gets `deletedAt` / `deletedBy`. While deleted, every message function fails with `NOT_FOUND`. The messages are kept.
3. **Restore.** The workspace is un-deleted, with its history.

## Message functions

All take the workspace id first and, where it matters, the acting user (`{ _id }`).

| Function | Purpose |
|---|---|
| `syncDiscussionMessages` | The latest page, or with `since` everything that changed since the last sync: new and edited messages, reactions, pins, thread replies, and the ids of deleted ones. Returns a `syncedAt` to pass back next time. |
| `getOlderDiscussionMessages` | The page of messages before a given time, with `hasMore`. |
| `getDiscussionThreadMessages` | A thread: the parent message, then its replies. |
| `getPinnedDiscussionMessages`, `getStarredDiscussionMessages` | Pinned messages, or the acting user's starred ones. |
| `searchDiscussionMessages` | Messages containing the text, newest page first, with `offset` for the next page. |
| `sendDiscussionMessage` | Posts a message, optionally as a thread reply. Returns its id. |
| `editDiscussionMessage`, `deleteDiscussionMessage` | Only for the user's own messages. |
| `reactToDiscussionMessage` | Adds or removes one emoji. |
| `setDiscussionMessageStarred` | Stars or unstars for the acting user only. |
| `setDiscussionMessagePinned` | Pins or unpins for everyone. |
| `uploadDiscussionFile`, `getDiscussionFile` | See [Files](#files). |
| `markDiscussionRead`, `countUnreadDiscussionMessages` | See [Unread messages](#unread-messages). |
| `joinDiscussionVideoCall`, `getDiscussionVideoCallParticipantCount` | See [jitsi-integration.md](../jitsi-integration.md). |

Names and pictures are read from the ERP user and their person each time, so a renamed person is renamed in old messages too.

## Rules worth knowing

- **Sync overlap.** `syncedAt` is 30 seconds before "now", because a change can be committed a little after its own timestamp. Clients therefore receive some messages twice and merge them by id.
- **Deleting keeps an empty marker.** The record stays with `deletedAt` and without text, files or reactions. That is how other clients learn it is gone.
- **Threads are one level deep.** A reply can't be replied to. The reply and the parent's `replyCount` / `lastReplyAt` are written in one transaction.
- **Deleting a thread's parent** turns its replies into ordinary messages in the main list.
- **Reactions** must be exactly one emoji. Typed codes such as `:smile:` stay as text.
- **Search** matches the text literally and ignores upper and lower case. There are no regular expressions.
- **Notices** (`systemEvent`) are messages without an author: Discussions turned off or on, someone added or removed, a message pinned. The person's name is filled in when the notice is read.

## Files

Files are in object storage under `discussion-files/<workspaceId>/<fileId>.<ext>`, private. Clients reach them only through ERP routes: `POST /api/workspaces/committees/:committeeId/discussions/files` and `GET …/files/:fileId/:fileName`.

- **Uploads** are checked for size and posted as a message, optionally in a thread. If the message can't be stored, the file is deleted again.
- **Downloads** need a message in that workspace that still has the file. Deleting the message deletes the file.
- **Safe types only.** Images, audio, video, PDF and similar are served inline. Anything a browser could run (HTML, SVG, XML, scripts) is sent as a plain download, always with `nosniff`.
- Each route authenticates the user and checks their committee role first (`requireCommitteeDiscussion`).

## Unread messages

`discussions-read-states` holds one `lastReadAt` per user and workspace.

- **Unread** means written by someone else after `lastReadAt`. Thread replies count; notices and deleted messages don't.
- Someone who has never opened the discussion has its whole history unread.
- `lastReadAt` only moves forward, and never past the present.
- Counting stops at 100, which clients show as "99+".

GraphQL: `myDiscussionUnreadCounts` returns one row per committee that has unread messages, limited to the committees whose discussion the user may read. `workspaceMarkDiscussionRead(committeeId, upTo)` marks the discussion read, along with the mention notifications up to that time.

## Notifications

One notification: **mentioned** (`eventType: 'mentioned'`), one per mentioned user.

- **Trigger:** a message with `@username` or `@all`. `@all` means everyone in the discussion.
- **Who:** only participants, never the author. Observers are not participants, so they can't be mentioned. A participant without a user name can only be reached with `@all`.
- **Not mentions:** email addresses, and names inside `code`.
- **Editing** a message adds or withdraws mentions. **Deleting** it withdraws them.
- **Id:** `mention:<messageId>:<userId>`, so publishing twice is harmless. Its `createdAt` is the message's own time, so reading the discussion up to the message clears it.

Unread counts are state, not notifications, so nothing is published for ordinary messages.

## Committee Discussions feature

The committee feature handler connects committees to the module. A committee stores only `discussionsWorkspaceId`.

| Event | What happens |
|---|---|
| Feature enabled | Reuses the committee's previous workspace if it exists (restoring it if deleted), otherwise creates one. |
| Feature disabled | The workspace is archived. The id stays on the committee, so enabling again restores the history. |
| Coordinator or member added, or given that role | A notice in the discussion. |
| Coordinator or member removed, or changed to another role | A notice in the discussion. |

**The committee role alone decides who can do what.** There is no separate switch per member, and no account beyond the ERP user is needed.

| Operation | Coordinator | Member | Observer | Guest |
|---|---|---|---|---|
| Read: messages, threads, members, pinned and starred messages, search, files, unread count | Yes | Yes | Yes | No |
| Send, react to, star messages; edit or delete their own | Yes | Yes | No | No |
| Pin and unpin messages | Yes | No | No | No |

Each GraphQL field declares its roles with `@checkCommitteeAccess(roles: [...])` in `graphql-api/workspaces/discussions/discussions.ts`; a super-admin counts as a coordinator. `discussions-roles.test.ts` checks the schema against this table. The file routes apply the same roles.

A saved user name can't be changed, because messages mention people by it.

## Clients

Web and mobile check for changes every 5 seconds while the discussion is on screen, and mark it read as new messages arrive. They refresh the unread badges every minute and after marking read:

- **Web:** beside Discussions in the Workspaces sidebar. Mentions also appear under Recent updates on the committee's dashboard and link to the discussion.
- **Mobile:** on Discussions in the Workspaces tab, and in the committee's and location's totals. For Discussions the badge counts unread messages *instead of* notifications, because a mention is already an unread message.

## Data model

`discussions-workspaces`: `name`, `metadata` (the committee feature stores `committeeId`), created and updated fields, `deletedAt` / `deletedBy` while archived.

`discussions-messages`:

| Field | Meaning |
|---|---|
| `workspaceId` | The workspace it belongs to. |
| `authorId` | ERP user id. Not set on notices. |
| `text` | Markdown subset: bold, italic, strikethrough, code, links. |
| `systemEvent`, `subjectUserId` | On notices: what happened, and to whom. |
| `attachments[]` | File id, storage key, name, type, size. |
| `mentions[]` | User ids notified about the message. |
| `threadId` | On a reply: the parent message. |
| `replyCount`, `lastReplyAt` | On a thread's parent. |
| `reactions[]` | `{ emoji, userIds }`. |
| `starredBy[]` | Users who starred it. |
| `pinnedAt`, `pinnedBy` | While pinned. |
| `createdAt`, `updatedAt`, `editedAt` | `updatedAt` changes with *any* change; sync depends on it. |
| `deletedAt`, `deletedBy` | On a deleted message's marker. |

`discussions-read-states`: `_id` is `<workspaceId>:<userId>`, with `lastReadAt`.

**When adding a write, always set `updatedAt`**, or open clients won't see the change.

## Limits and constants

| Limit | Value |
|---|---|
| Message length | 5,000 characters |
| File size | 25 MB |
| Messages per page | 100 (initial load, older pages) |
| Search text | 200 characters; 50 results per page |
| Unread count | Stops at 100 |

## Known limitations

- **Polling.** New messages appear within 5 seconds, not instantly, and there are no push notifications.
- **Search reads every message of the workspace.** That is fine for a committee's discussion; a very large one would need a text index.
- **Files pass through the ERP** in memory, both ways, because clients fetch them with a login header.
