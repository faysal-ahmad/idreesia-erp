# Correspondence Module: Technical Design

Audience: developers and maintainers. End users should read the [user manual](user-manual.md).

The Correspondence module (menu: **381-A Operations > Correspondence**, path `/correspondence`) records what people and the organisation say to each other, and how each matter was handled. Different teams have their own **inboxes**. A person's **conversation** sits in one inbox at a time and can be forwarded to another.

Staff record received and sent messages by hand. The ERP doesn't deliver or receive messages itself yet.

## Contents

- [Design principles](#design-principles)
- [Concepts](#concepts)
- [Conversation life cycle](#conversation-life-cycle)
- [Question flows](#question-flows)
- [Collections](#collections)
- [How a conversation changes](#how-a-conversation-changes)
- [Business rules](#business-rules)
- [Permissions and access](#permissions-and-access)
- [GraphQL API](#graphql-api)
- [Files](#files)
- [Web UI](#web-ui)
- [Testing](#testing)
- [Where things live](#where-things-live)
- [Not defined yet](#not-defined-yet)
- [Known limitations](#known-limitations)

## Design principles

1. **The timeline is the audit trail.** Every message and action is an entry with who did it and when. Entries are only ever added.
2. **No change without its entry.** A change to a conversation and its entry are saved in one transaction.
3. **One active conversation per person for each issue category**, across all inboxes, enforced by the database. A person can have several about different categories.
4. **Permissions cover the whole module.** Inboxes organise the work; they don't restrict who can see it.
5. **Inboxes say who handles it; issue categories say what it is about.**
6. **Questions help agents; they don't bind the record.** Answers are logged as an ordinary message, with no link to the questions.
7. Layering follows [api-design-guidelines.md](../api-design-guidelines.md): collections → business logic → thin resolvers.

## Concepts

| Term | Meaning |
|---|---|
| Inbox | A team's queue. Has a name, description and active flag. |
| Person | A person who gets in touch, found by mobile number, CNIC or landline. Called `customer` in code, because `person` there means a record in `People`, which they are not linked to. |
| Conversation | Messages and actions about one matter with one person. Numbered `COR-<year>-<seq>`. |
| Entry | One item on the timeline: a **message** (received or sent) or an **action**. |
| Issue category | A label shared by all inboxes. A conversation starts with one; others can be added later, but it always has at least one. |
| Question flow | The questions agents ask for an issue category. Always has an active list and a draft list, either of which can be empty. |

## Conversation life cycle

```
start ──▶ Active ──close──▶ Closed
            │ ▲
            └─┘ messages, notes, categories, forward
```

| Status | What it accepts |
|---|---|
| `active` | Everything |
| `closed` | Issue category changes only |

`ALLOWED_STATUS_CHANGES` in `conversations.ts` holds the permitted moves. Reopening isn't one of them yet.

## Question flows

```
New category ──▶ empty active list + empty draft list
Draft: edit, save, preview ──Make Active──▶ its questions are copied over the active ones; the draft stays
```

- A flow is one ordered list of questions. A follow-up has a `parentId`, and `askWhen` holds the answers of that parent it is asked for (option ids, or `yes` / `no`). Follow-ups can be five levels deep.
- Types are Yes/No, Choose one, Text and Duration (years, months and days, written as e.g. `1 year, 6 months`). Only Yes/No and Choose one can have follow-ups.
- The rules are pure functions in `utilities/correspondence-questions.ts`, shared by the server, the designer and the agent's form: which questions to ask, which required ones are missing, the message text, and what is wrong with a flow.
- A draft can be saved unfinished. `structureProblem` refuses only lists that make no sense, such as loops. `validateQuestions` must find nothing before a draft can be made active.
- Saving a draft and making it active pass the `revision` the user was looking at, and fail with `CONFLICT` if someone else changed it since.
- A draft made active without questions turns them off for the category.

**When a conversation starts**, the page asks the questions, checks the required ones and turns the answers into text. The server gets an ordinary message and doesn't check it against the questions. So replaced flows needn't be kept, changing the questions can't affect a conversation, and an agent part-way through can finish with the questions on screen. It also means that required questions are enforced by the page, not by the API.

## Collections

| Collection | Main fields |
|---|---|
| `correspondence-inboxes` | `name`, `description`, `isActive` |
| `correspondence-issue-categories` | `name`, `description`, `isActive` |
| `correspondence-question-flows` | `issueCategoryId`, `status` (`draft`, `active`), `revision`, `questions[]` |
| `correspondence-customers` | `name`, `mobileNumber` (E.164), `landlineNumber`, `landlineDigits`, `cnicNumber`, `city`, `country` |
| `correspondence-conversations` | `conversationNumber`, `customerId`, `inboxId`, `issueCategoryIds[]`, `status`, `startedAt`, `lastActivityAt`, `closedAt`, `version` |
| `correspondence-entries` | `conversationId`, `sequence`, `kind`, `actorType`, `createdAt`, `createdBy`; messages: `direction`, `text`, `messageDate`; actions: `actionType`, `note`, `details` |
| `correspondence-files` | `inboxId`, `conversationId`, `entryId`, `fileName`, `mimeType`, `size`, `fileKey`, `status` |
| `correspondence-counters` | Yearly numbering |

Migration 33 creates the indexes. It also removes the two permissions of the old Rocket.Chat inbox from users, user groups and committees. The ones that enforce rules:

| Index | Enforces |
|---|---|
| `one_active_conversation_per_customer_and_category`: unique `(customerId, issueCategoryIds)` where `status` is `active` | No two active conversations of a person share an issue category. On a list, MongoDB checks each item. |
| Unique `(conversationId, sequence)` | A single ordered timeline |
| Unique `cnicNumber`, where there is one | One person per CNIC |
| Unique `(issueCategoryId, status)` on question flows | One active list and one draft list per category |
| Unique `name`, ignoring case, on inboxes and issue categories | No duplicate names |

Details worth knowing:

- `messageDate` is when a message was received or sent. `createdAt` is when it was recorded. The timeline is ordered by when things were recorded.
- `details` holds the inbox and category **names** as well as ids, so renaming one later doesn't rewrite history.
- `actorType` is `system` for something no user did. It is meant for automatic closing.

## How a conversation changes

Every change goes through one internal function, `recordEntry` in `conversations.ts`. Inside a transaction it:

1. updates the conversation, only if `version` is still what was read, and increases `version` by one;
2. inserts the entry with that number as its `sequence`.

If someone else changed the conversation in between, step 1 matches nothing and the call fails with `CONFLICT`.

Forwarding, closing and setting categories also take the `version` the user was looking at, so nobody closes a conversation over a message they haven't seen. Adding a message or note doesn't need it.

Conversations don't write to the general audit log. Inboxes, issue categories, question flows and people do, and permission changes go to the security log.

## Business rules

**Starting**
- Needs an active inbox, a person, one active issue category and a first message.
- Refused if the person has an active conversation about that category. The error names the category, the conversation and the inbox holding it.

**People**
- Need a name, and a mobile or landline number. CNIC, city and country are optional.
- No two people can share a CNIC. Mobile and landline numbers can be shared, e.g. by a household.
- Are added before the conversation, and stay even if none is started.
- City and country are plain text, suggested from the ERP's cities.
- CNICs are stored as `XXXXX-XXXXXXX-X` (`utilities/cnic.ts`).
- A lookup takes any of the three numbers and gives everyone who has one of them. The page goes on with a person found by CNIC, and otherwise lets the agent pick.

**Messages**
- Plain text up to 10,000 characters, up to 10 files, or both. `messageDate` can't be in the future.

**Forwarding**
- To any other active inbox. The whole timeline and its files move.

**Issue categories**
- Can be changed after closing, but not all removed: the rule of one active conversation depends on them.
- One can't be added to an active conversation if another active conversation of the person has it.
- An inactive category stays where it is but can't be newly added. One that is in use can't be deleted. Deleting one deletes its question flows.

**Inboxes**
- Can't be deleted. An inactive inbox takes no new or forwarded conversations, but those already in it can still be handled.

**Mobile numbers** (`utilities/mobile-number.ts`)
- Stored in E.164 and shown as `0300-1234567`. The page only takes Pakistani mobile numbers, through the shared masked input. Numbers of other countries go in the landline field.
- Landlines are stored as typed, plus `landlineDigits` for looking them up however they are typed.
- Search ignores the leading 0 or 92, spaces and dashes.

**Search** covers the conversation number, person name, mobile and landline number, and message text, within one inbox.

## Permissions and access

All permissions apply to the **whole module**. An inbox has no permissions of its own, so anyone who can view conversations can view those in every inbox.

| Permission | Allows |
|---|---|
| `CORRESPONDENCE_VIEW_CONVERSATIONS` | Read conversations, files and person history, in every inbox |
| `CORRESPONDENCE_MANAGE_CONVERSATIONS` | The above, plus start, add messages and notes, categorise, forward, close, add and edit people |
| `CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES` | Create, edit, delete issue categories, and design their questions |
| `CORRESPONDENCE_MANAGE_INBOXES` | Create and edit inboxes |
| `CORRESPONDENCE_VIEW_PERMISSIONS` | See who holds each permission, and the user groups |
| `CORRESPONDENCE_MANAGE_PERMISSIONS` | The above, plus give and remove permissions, and manage the user groups |

- They work as in the other modules: a user holds them directly, through a user group, or through a committee. They are given on the module's Permissions page or in Admin.
- The Permissions page is built from `CorrespondencePermissionCatalog` in the constants. Keep it in step with `CorrespondencePermissionsData` in the Admin permission picker.
- User groups are the shared `user-groups` collection, limited to `moduleName: 'Correspondence'`. A group can only be deleted once it has no members.
- The setup and administration permissions don't allow reading conversations.
- Super admins have everything. Locked users have nothing.
- One rule is checked in business logic: a file that hasn't been sent yet can only be opened, sent or discarded by its uploader.

## GraphQL API

`graphql-api/correspondence/`. Every field is protected with `@checkPermissions`. Reads accept both the View and the Manage permission.

| Folder | Operations |
|---|---|
| `inbox` | `correspondenceInboxes` (for reading conversations), `managedCorrespondenceInboxes`, `managedCorrespondenceInboxById`; create, update |
| `permission` | `correspondencePermissionAssignments`, `pagedCorrespondencePermissionKarkuns`; add/remove users, groups and committees |
| `user-group` | `correspondenceUserGroups`; create, update, delete, add/remove members |
| `issue-category` | `correspondenceIssueCategories` (pickers and filters), `managedCorrespondenceIssueCategories`; create, update, remove |
| `question-flow` | `correspondenceActiveQuestions`, `correspondenceQuestionDraft`; save and activate the draft |
| `customer` | `correspondenceCustomerLookup` (mobile number, CNIC or landline), `correspondenceCustomerConversations`; create, update |
| `conversation` | `pagedCorrespondenceConversations`, `correspondenceConversationById`, `correspondenceConversationTimeline`, `correspondenceForwardTargets`; start, add message, add note, set categories, forward, close |
| `file` | `correspondenceFileDownload`; create, complete and discard an upload |

- Dates come back as milliseconds in a string.
- Drafts can only be read with Manage Issue Categories.

## Files

Stored in object storage under `correspondence-files/`, private, reached through presigned URLs (15 minutes to upload, 5 to download).

```
create upload ──▶ browser PUTs the file ──▶ complete ──▶ save the message with the file ids
   (pending)                               (uploaded)              (attached)
```

Attaching happens in the message's transaction, so a message and its files appear together and can't change afterwards. Only the uploader can attach a file, and only in the inbox it was uploaded for.

Images, audio, video, PDF, Office documents and plain text, up to 25 MB each. Files uploaded but not sent within 24 hours are removed the next time that user uploads something.

## Web UI

| Path | Page |
|---|---|
| `/correspondence` | Redirects to the first inbox, or to a Setup or Administration page |
| `/correspondence/inboxes/:inboxId` | Conversations list, showing active ones by default |
| `/correspondence/inboxes/:inboxId/new-conversation` | Logging a conversation: person, their conversations, questions |
| `/correspondence/inboxes/:inboxId/conversations/:conversationId` | A conversation |
| `/correspondence/administration/manage-inboxes[/:inboxId]` | Inboxes |
| `/correspondence/administration/permissions` | Permissions and User Groups tabs |
| `/correspondence/setup/issue-categories` | Issue categories |
| `/correspondence/setup/issue-categories/:categoryId` | An issue category: its details, then tabs for its active questions (read only) and its draft |

- The `:inboxId` in a conversation's path is the inbox being browsed. A past conversation may have been handled by another.
- Text uses `dir="auto"`, line by line in messages. Text in Urdu script also gets the Nastaliq font (`correspondence-urdu`).
- The timeline query leaves out category ids. With them, Apollo would merge old and new names of the same category.
- Questions are read and saved with `no-cache`. A draft has the same question ids as the active flow, so Apollo's cache would mix the two.
- Pages don't poll. They load fresh data when opened and have a reload button.

## Testing

| File | Covers |
|---|---|
| `business-logic/correspondence/conversations.test.ts` | Rules, timeline, transactions, simultaneous changes, search, files |
| `business-logic/correspondence/question-flows.test.ts` | Drafts, activating, simultaneous changes |
| `utilities/correspondence-questions.test.ts` | Which questions are asked, required ones, the message text, checking a flow |
| `business-logic/correspondence/permissions.test.ts`, `user-groups.test.ts` | Giving and removing permissions, user groups |
| `utilities/mobile-number.test.ts` | Number formats |
| `graphql-api/authorization-matrix.test.ts`, `unprotected-fields.test.ts` | Every field is protected as intended |

## Where things live

| Piece | Location |
|---|---|
| Constants | `idreesia-common/constants/correspondence/` |
| Schemas, collections | `idreesia-common/server/{schemas,collections}/correspondence/` |
| Business logic | `idreesia-common/server/business-logic/correspondence/` |
| GraphQL | `idreesia-common/server/graphql-api/correspondence/` |
| Data loaders | `idreesia-common/server/data-loaders/correspondence/` |
| Migration | `idreesia-web/imports/startup/server/migrations/33-create-correspondence.ts` |
| UI | `idreesia-web/imports/ui/modules/correspondence/` |

## Not defined yet

| Topic | What is ready | What is missing |
|---|---|---|
| Automatic closing | `closeConversation` accepts the system as the actor, and the timeline shows it | The criteria, and the job that applies them |
| Reopening | The `reopened` action type and its timeline text | When it is allowed, by whom, the status rule, the function and the button |
| A delivery channel | All messages go through `startConversation` and `addMessage` | The channel itself |

Whatever the reopening rules, a conversation can't be reopened while the person has an active one about any of the same issue categories: the unique index prevents it.

## Known limitations

- Conversations from the earlier Rocket.Chat inbox were not imported. They remain in Rocket.Chat.
- The mobile app's unlinked `/chat` page still sends to Rocket.Chat, where the ERP no longer reads. See [rocket-chat-integration.md](../rocket-chat-integration.md#mobile-app-public-chat-page).
- Two records of the same person can't be merged. Only a CNIC prevents adding someone twice.
- Nobody is notified of new or forwarded conversations, and conversations aren't assigned to a person.
- Viewing a conversation isn't recorded.
