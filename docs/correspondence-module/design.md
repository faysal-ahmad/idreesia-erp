# Correspondence Module: Technical Design

Audience: developers and maintainers. End users should read the [user manual](user-manual.md).

The Correspondence module (menu: **381-A Operations > Correspondence**, path `/correspondence`) records what people and the organisation say to each other, and how each matter was handled. A person's **conversation** has a **thread** for each matter they raise. Different teams have their own **inboxes**. Each thread sits in one inbox at a time and can be forwarded to another.

The front desk starts conversations from the **Conversations** page when people call, and sends each matter to the inbox of the team that handles it. The teams then work from their inboxes: they add the responses, forward it for further action, and close it.

Staff record received and sent messages by hand. The ERP doesn't deliver or receive messages itself yet.

## Contents

- [Design principles](#design-principles)
- [Concepts](#concepts)
- [Life cycle](#life-cycle)
- [Questionnaires](#questionnaires)
- [Collections](#collections)
- [How a thread changes](#how-a-thread-changes)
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
2. **No change without its entry.** A change to a thread and its entry are saved in one transaction.
3. **One active conversation per person**, across all inboxes, enforced by the database. Anything new is added to it as another thread.
4. **Permissions cover the whole module.** Inboxes organise the work; they don't restrict who can see it.
5. **Inboxes say who handles it; issue categories say what it is about.**
6. **Questions help agents; they don't bind the record.** Answers are logged as an ordinary message, with no link to the questions.
7. Layering follows [api-design-guidelines.md](../api-design-guidelines.md): collections → business logic → thin resolvers.

## Concepts

| Term | Meaning |
|---|---|
| Inbox | A team's queue. Has a name, description and active flag. |
| Person | A person who gets in touch, found by mobile number, CNIC or landline. Called `customer` in code, because `person` there means a record in `People`, which they are not linked to. |
| Conversation | A container for the threads with one person, from the first matter raised until all are closed. Numbered `COR-<year>-<seq>`. |
| Thread | The messages and actions about one issue category of a conversation. Has its own inbox, status and timeline. |
| Entry | One item on a thread's timeline: a **message** (received or sent) or an **action**. |
| Issue category | What a thread is about. Shared by all inboxes. A conversation has at most one thread for each. |
| Questionnaire | Questions agents ask, used by any number of issue categories. Has active questions and a draft, either of which can be empty. |
| Information request | On a thread: questionnaires that another inbox was asked to get answered by the person. |

## Life cycle

```
Thread:        start ──▶ Active ──close──▶ Closed
                           ▲                 │
                           └─────reopen──────┘  only while the conversation is active

Conversation:  start ──▶ Active ──last active thread closed──▶ Closed (final)
```

| Thread | What it accepts |
|---|---|
| Active | Messages, notes, forwarding, requesting information, changing its category, closing |
| Closed, conversation active | Reopening, changing its category |
| Closed, conversation closed | Changing its category |

`ALLOWED_STATUS_CHANGES` in `threads.ts` holds the permitted moves of a thread. A conversation is never closed directly, and takes new threads only while it is active.

## Questionnaires

```
New questionnaire ──▶ no active questions + empty draft
Draft: edit, save, preview ──Make Active──▶ copied over the active questions; the draft stays
```

- An issue category lists its questionnaires in `questionnaireIds`, in the order they are asked. Several categories can use the same one, so making a draft active changes the questions for all of them.
- Agents are asked all of a category's questionnaires, except inactive ones and those without active questions. If none are left, they get a free-text message box.
- One used by a category can't be deleted, only made inactive.
- The questions are one ordered list. A follow-up has a `parentId`, and `askWhen` holds the answers of that parent it is asked for (option ids, or `yes` / `no`). Follow-ups can be five levels deep.
- Types are Yes/No, Choose one, Text and Duration (years, months and days, written as e.g. `1 year, 6 months`). Only Yes/No and Choose one can have follow-ups.
- The rules are pure functions in `utilities/correspondence-questions.ts`, shared by the server, the designer and the agent's form: which questions to ask, which required ones are missing, the message text, and what is wrong with a list.
- A draft can be saved unfinished. `structureProblem` refuses only lists that make no sense, such as loops. `validateQuestions` must find nothing before a draft can be made active.
- Saving a draft and making it active pass the `draftRevision` the user was looking at, and fail with `CONFLICT` if someone else changed it since.
- A draft made active without questions turns the questionnaire off.

**When threads are added**, at the start or later, the page asks for all the categories picked at once:

- `getQuestionnairesToAsk` gives each questionnaire once, with the categories it is for. So a shared one is asked once.
- Each thread's first message has the answers to its own category's questionnaires. Shared answers are repeated in each thread, so whoever handles one doesn't need the others.
- The conversation keeps the latest answers to every questionnaire in `questionnaireAnswers`. A category added later reuses them instead of asking again. If the agent asks again, the new answers replace the kept ones; messages already logged stay as they are.

Answers are kept as text, without the names of the questionnaires. The page checks the required questions; the server gets ordinary messages and doesn't check them against the questions. So replaced questions needn't be kept, changing the questions can't affect a conversation, and an agent part-way through can finish with the questions on screen. It also means that required questions are enforced by the page, not by the API.

## Collections

| Collection | Main fields |
|---|---|
| `correspondence-inboxes` | `name`, `description`, `isActive` |
| `correspondence-issue-categories` | `name`, `description`, `isActive`, `questionnaireIds[]` |
| `correspondence-questionnaires` | `name`, `description`, `isActive`, `activeQuestions[]`, `draftQuestions[]`, `draftRevision` |
| `correspondence-customers` | `name`, `mobileNumber` (E.164), `landlineNumber`, `landlineDigits`, `cnicNumber`, `city`, `country` |
| `correspondence-conversations` | `conversationNumber`, `customerId`, `status`, `startedAt`, `lastActivityAt`, `closedAt`, `questionnaireAnswers[]` (`questionnaireId`, `text`) |
| `correspondence-threads` | `conversationId`, `issueCategoryId`, `inboxId`, `status`, `position`, `startedAt`, `lastActivityAt`, `closedAt`, `version`; while there is one: `informationRequest` (`_id`, `questionnaires[]`, `inboxId`, `note`) |
| `correspondence-entries` | `conversationId`, `threadId`, `sequence`, `kind`, `actorType`, `createdAt`, `createdBy`; messages: `direction`, `text`, `messageDate`; actions: `actionType`, `note`, `details` |
| `correspondence-files` | `inboxId`, `conversationId`, `threadId`, `entryId`, `fileName`, `mimeType`, `size`, `fileKey`, `status` |
| `correspondence-counters` | Yearly numbering |

Migration 33 creates the indexes. It also removes the two permissions of the old Rocket.Chat inbox from users, user groups and committees. The ones that enforce rules:

| Index | Enforces |
|---|---|
| `one_active_conversation_per_customer`: unique `customerId` where `status` is `active` | One active conversation per person |
| Unique `(conversationId, issueCategoryId)` on threads | One thread per issue category in a conversation |
| Unique `(threadId, sequence)` | A single ordered timeline per thread |
| Unique `cnicNumber`, where there is one | One person per CNIC |
| Unique `name`, ignoring case, on inboxes, issue categories and questionnaires | No duplicate names |

Details worth knowing:

- `messageDate` is when a message was received or sent. `createdAt` is when it was recorded. The timeline is ordered by when things were recorded.
- `details` holds the inbox and category **names** as well as ids, so renaming one later doesn't rewrite history.
- `actorType` is `system` for something no user did. It is meant for automatic closing.

## How a thread changes

Every change goes through one internal function, `recordEntry` in `threads.ts`. Inside a transaction it:

1. updates the thread, only if `version` is still what was read, and increases `version` by one;
2. updates `lastActivityAt` of the conversation;
3. inserts the entry with that version as its `sequence`.

If someone else changed the thread in between, step 1 matches nothing and the call fails with `CONFLICT`. Changes to different threads don't get in each other's way.

Step 2 also makes simultaneous changes in one conversation run one after the other. So closing the last two threads at the same moment still closes the conversation, and a thread can't be added to or reopened in a conversation that is just being closed.

Forwarding, requesting information, closing, reopening and changing the category also take the `version` the user was looking at, so nobody closes a thread over a message they haven't seen. Adding a message or note doesn't need it. Answering or sending back an information request takes the request's id instead, so a message added while the questions are being asked doesn't get in the way.

Conversations don't write to the general audit log. Inboxes, issue categories, questionnaires and people do, and permission changes go to the security log.

## Business rules

**Starting, and adding issue categories**
- Needs a person, and one or more active issue categories, each with a first message and the inbox it goes to. All threads are saved, or none.
- Starting is refused while the person has an active conversation. The error gives its number.
- A category the conversation already has can't be added. If its thread is closed, it is reopened instead.
- The inbox is chosen for each category, as the last step, and must be active. When adding to a conversation opened from an inbox, that inbox is preselected. A conversation has at most 10.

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
- Moves one thread, with its timeline and files, to any other active inbox. The other threads stay where they are.

**Requesting information** (`information-requests.ts`)
```
Accounts ──requestInformation──▶ Front Desk ──provideInformation (answers as a message)──▶ Accounts
                                     └───────declineInformationRequest (reason)────────────▶
```
- The team picks one or more questionnaires that are active and have active questions, another active inbox, and an optional note. The thread moves there with `informationRequest` on it, which holds the inbox to go back to.
- Posting the answers adds them as one received message, moves the thread back, and removes the request, all together. The answers also replace the kept ones in the conversation's `questionnaireAnswers`.
- Without answers, the thread can be sent back with a reason. It goes back even if the inbox that asked was made inactive since.
- A thread has one request at a time. It stays when the thread is forwarded to a third inbox, but the thread can't be forwarded to the inbox that asked. Closing the thread drops it.
- The questions asked are the active ones when the page is opened. A questionnaire made inactive since the request is still asked; one that was deleted or has no active questions left is not.

**Closing and reopening**
- Closing the last active thread closes the conversation.
- A reopened thread stays in the inbox it was in and continues its timeline. Its questions aren't asked again.

**Follow-ups by the caller**
- Recorded on a thread with `recordFollowUp`, as a `followed-up` action. What the person said is optional, and is added as a received message.
- A closed thread is reopened in the inbox it was in. Refused once the whole conversation is closed.

**Issue categories**
- A thread's category can be changed to an active one the conversation doesn't have. Threads can't be removed.
- An inactive category stays where it is but can't be newly picked. One that is in use can't be deleted. Deleting one leaves its questionnaires.

**Inboxes**
- Can't be deleted. An inactive inbox takes no new or forwarded threads, but those already in it can still be handled.

**Mobile numbers** (`utilities/mobile-number.ts`)
- Stored in E.164 and shown as `0300-1234567`. The page only takes Pakistani mobile numbers, through the shared masked input. Numbers of other countries go in the landline field.
- Landlines are stored as typed, plus `landlineDigits` for looking them up however they are typed.
- Search ignores the leading 0 or 92, spaces and dashes.

**Inbox lists**
- An inbox lists each conversation that has an **active thread in it**, once. When the last one there is closed or forwarded, the conversation leaves the inbox, even if other inboxes are still working on theirs. It returns if a thread there is reopened.
- The Issue Category filter looks at those threads only.

**All conversations**
- The Conversations page lists the active and closed conversations of every inbox, last started first (`searchAllConversations`).
- Can be filtered by status, inbox, issue category, and the dates they were started and closed. The inbox is the one a thread is in, or was in when it was closed. With both an inbox and a category, the same thread must match both.

**The search box** of both lists covers the conversation number, person name, mobile and landline number, CNIC, and the text of all the conversation's messages.

## Permissions and access

All permissions apply to the **whole module**. An inbox has no permissions of its own, so anyone who can view conversations can view those in every inbox.

| Permission | Allows |
|---|---|
| `CORRESPONDENCE_VIEW_CONVERSATIONS` | Read conversations, files and person history, in every inbox |
| `CORRESPONDENCE_MANAGE_CONVERSATIONS` | The above, plus start, add issue categories, messages and notes, change categories, forward, close, reopen, add and edit people |
| `CORRESPONDENCE_VIEW_SETUP_DATA` | See the issue categories and questionnaires, drafts included |
| `CORRESPONDENCE_MANAGE_SETUP_DATA` | The above, plus create, edit and delete them, and design the questions |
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
| `questionnaire` | `correspondenceQuestionnairesToAsk` (what to ask for issue categories), `correspondenceQuestionnaires`, `correspondenceQuestionnaireById`; create, update, remove, save and activate the draft |
| `customer` | `correspondenceCustomerLookup` (mobile number, CNIC or landline), `correspondenceCustomerConversations`; create, update |
| `conversation` | `pagedCorrespondenceConversations`, `pagedAllCorrespondenceConversations`, `correspondenceConversationById` (with its threads); start, add threads |
| `thread` | `correspondenceThreadTimeline`, `correspondenceForwardTargets`; `correspondenceQuestionnaireOptions` (what can be requested), `correspondenceRequestedQuestionnaires` (what to ask for a request); add message, add note, record a follow-up, change category, forward, request, provide and decline information, close, reopen |
| `file` | `correspondenceFileDownload`; create, complete and discard an upload |

- Dates come back as milliseconds in a string.
- Those who only handle conversations can't read drafts: `correspondenceQuestionnairesToAsk` gives active questions only.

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
| `/correspondence` | Redirects to the first page in the sidebar the user has access to |
| `/correspondence/conversations` | Every conversation, active and closed |
| `/correspondence/conversations/new-conversation` | Logging a conversation: person, their conversations, questions, inboxes |
| `/correspondence/conversations/:conversationId` | A conversation, with a tab for each thread |
| `/correspondence/conversations/:conversationId/add-issue-category` | Adding issue categories to an active conversation |
| `/correspondence/inboxes/:inboxId` | The conversations with an active thread in the inbox |
| `/correspondence/inboxes/:inboxId/conversations/:conversationId[/add-issue-category]` | The same two pages, opened from an inbox |
| `/correspondence/inboxes/:inboxId/conversations/:conversationId/fill-questionnaires/:threadId` | Filling in the questionnaires another inbox asked for |
| `/correspondence/administration/manage-inboxes[/:inboxId]` | Inboxes |
| `/correspondence/administration/permissions` | Permissions and User Groups tabs |
| `/correspondence/setup/issue-categories` | Issue categories |
| `/correspondence/setup/issue-categories/:categoryId` | An issue category: its details and its questionnaires, in order |
| `/correspondence/setup/questionnaires` | Questionnaires |
| `/correspondence/setup/questionnaires/:questionnaireId` | A questionnaire: its details, then tabs for its active questions (read only) and its draft |

- The `:inboxId` in a conversation's path is the inbox being browsed. Its threads may be in others. The page opens on the first active thread in the inbox being browsed; `?default-active-tab=` holds the thread picked after that.
- A conversation closed while its inbox URL is open moves to its URL without an inbox.
- From the Conversations page, the front desk starts conversations, adds issue categories (each with its first message) and records that a caller followed up. Threads are otherwise read only there. Replying, notes, forwarding, requesting and providing information, closing, reopening and changing the category are offered only when the conversation is opened from an inbox. This is a rule of the pages; the API checks only `CORRESPONDENCE_MANAGE_CONVERSATIONS` for all of it.
- So the pages offer nothing for a closed conversation, although the API still accepts a change of category.
- Starting a conversation and adding issue categories share `common/issue-questions.tsx`.
- Text uses `dir="auto"`, line by line in messages. Text in Urdu script also gets the Nastaliq font (`correspondence-urdu`).
- Questions are read and saved with `no-cache`. A draft has the same question ids as the active questions, so Apollo's cache would mix the two.
- Pages don't poll. They load fresh data when opened and have a reload button.

## Testing

| File | Covers |
|---|---|
| `business-logic/correspondence/conversations.test.ts` | Starting, people, search and filters, files |
| `business-logic/correspondence/threads.test.ts` | Timeline, adding, closing, reopening, forwarding, changing the category, simultaneous changes |
| `business-logic/correspondence/information-requests.test.ts` | Requesting, answering and sending back, simultaneous answers |
| `business-logic/correspondence/questionnaires.test.ts` | Drafts, activating, simultaneous changes, what is asked for categories |
| `utilities/correspondence-questions.test.ts` | Which questions are asked, required ones, the message text, checking a list |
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
| Automatic closing | `closeThread` accepts the system as the actor, and the timeline shows it | The criteria, and the job that applies them |
| A delivery channel | All messages go through `startConversation`, `addThreads`, `addMessage`, `recordFollowUp` and `provideInformation` | The channel itself |

## Known limitations

- Conversations from the earlier Rocket.Chat inbox were not imported. They remain in Rocket.Chat.
- The mobile app's unlinked `/chat` page still sends to Rocket.Chat, where the ERP no longer reads. See [rocket-chat-integration.md](../rocket-chat-integration.md#mobile-app-public-chat-page).
- Two records of the same person can't be merged. Only a CNIC prevents adding someone twice.
- Nobody is notified of new or forwarded threads or of information requests, and they aren't assigned to a person.
- Viewing a conversation isn't recorded.
- A closed conversation can't be reopened, and its threads can't be closed all at once.
