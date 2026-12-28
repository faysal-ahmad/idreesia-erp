# Correspondence Module: Technical Design

Audience: developers and maintainers. End users should read the [user manual](user-manual.md).

The Correspondence module (menu: **381-A Operations > Correspondence**, path `/correspondence`) records what people and the organisation say to each other, and how each matter was handled. A person has one lasting **conversation** for each **issue category**. Getting in touch about it again continues the same conversation.

A conversation is always in one **state**, which says what it is waiting for. An **inbox** lists the conversations in one state, for the team that does that step.

Staff record received and sent messages by hand. The ERP doesn't deliver or receive messages itself yet.

## Contents

- [Design principles](#design-principles)
- [Concepts](#concepts)
- [States](#states)
- [Questionnaires](#questionnaires)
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
3. **One conversation per person and issue category**, enforced by the database. It is closed and reopened, never replaced.
4. **The state decides everything else**: which actions are possible, and which inbox lists the conversation. A conversation doesn't store an inbox.
5. **Permissions cover the whole module.** Inboxes organise the work; they don't restrict who can see it.
6. **Questions help agents; they don't bind the record.** Answers are logged as an ordinary message, with no link to the questions.
7. Layering follows [api-design-guidelines.md](../api-design-guidelines.md): collections → business logic → thin resolvers.

## Concepts

| Term | Meaning |
|---|---|
| Person | Someone who gets in touch, found by mobile number, CNIC or landline. Called `customer` in code, because `person` there means a record in `People`, which they are not linked to. |
| Conversation | All messages and actions about one person and one issue category. Numbered `COR-<year>-<seq>`. |
| State | What a conversation is waiting for. |
| Inbox | A name for the list of conversations in one state. |
| Entry | One item on a conversation's timeline: a **message** (received or sent) or an **action**. |
| Issue category | What a conversation is about. |
| Questionnaire | Questions agents ask, used by any number of issue categories. Has active questions and a draft, either of which can be empty. |
| Information request | On a conversation: questionnaires to get answered by the person. |
| Response | What to tell the person. An action with text, files or both. |
| Followup | Contacting the person some time after the response was delivered. Not the same as the caller following up, which is them contacting us. |

## States

```
new or reopened ─▶ Pending Response ─addResponse─▶ Response Available ─deliverResponse─┬▶ Closed
                      ▲     │  ▲                         │                             │    ▲
                      │     │  └─────returnResponse──────┘          followup required  │    │ no next date
                      │     ▼                                                          └▶ Pending Followup ◀─┐
                Information Requested                                                         └──next date───┘
```

| Action | Function | From | To |
|---|---|---|---|
| Request Information | `requestInformation` | Pending Response | Information Requested |
| Post Answers | `provideInformation` | Information Requested | Pending Response |
| Send Back, without the information | `declineInformationRequest` | Information Requested | Pending Response |
| Add Response | `addResponse` | Pending Response | Response Available |
| Send Back, to change the response | `returnResponse` | Response Available | Pending Response |
| Response Delivered | `deliverResponse` | Response Available | Closed, or Pending Followup if one is required |
| Record Followup | `completeFollowUp` | Pending Followup | Pending Followup with another date, or Closed |
| Followup Required | `setFollowUpRequired` | Pending Response, Information Requested, Response Available | No change |
| Caller Followed Up | `recordCallerFollowUp`, `logCall` | Pending Followup, Closed | Pending Response |
| | | Any other | No change; sets `callerFollowedUpAt` |
| Close | `closeConversation` | Any but Closed | Closed |
| Reopen | `reopenConversation` | Closed | Pending Response |

- Messages and notes can be added in any state but Closed, and the category changed in any state. Neither changes the state.
- Every action checks the state with `requireState`. `moveToState` makes every change of state, and allows only those in `ALLOWED_STATE_CHANGES`. It clears what belongs to the state being left: `informationRequest`, `followUpDate`, `callerFollowedUpAt`, and `closedAt`.

## Questionnaires

```
New questionnaire ──▶ no active questions + empty draft
Draft: edit, save, preview ──Make Active──▶ copied over the active questions; the draft stays
```

- An issue category lists its questionnaires in `questionnaireIds`, in the order they are asked. Several categories can use the same one, so making a draft active changes the questions for all of them.
- Agents are asked all of a category's questionnaires, except inactive ones and those without active questions. If none are left, they get a free-text message box.
- One used by a category can't be deleted, only made inactive.
- The questions are one ordered list. A follow-up has a `parentId`, and `askWhen` holds the answers of that parent it is asked for (option ids, or `yes` / `no`). Follow-ups can be five levels deep.
- Types are Yes/No, Choose one, Choose multiple, Duration (years, months and days, written as e.g. `1 year, 6 months`) and Text. Only Yes/No, Choose one and Choose multiple can have follow-ups. A follow-up of a Choose multiple question is asked if any of the picked options is in its `askWhen`. The picked options go in the message on a line each.
- The rules are pure functions in `utilities/correspondence-questions.ts`, shared by the server, the designer and the agent's form: which questions to ask, which required ones are missing, the message text, and what is wrong with a list.
- A draft can be saved unfinished. `structureProblem` refuses only lists that make no sense, such as loops. `validateQuestions` must find nothing before a draft can be made active.
- Saving a draft and making it active pass the `draftRevision` the user was looking at, and fail with `CONFLICT` if someone else changed it since.
- A draft made active without questions turns the questionnaire off.

**When a call is logged**, the page asks for all the new and closed categories picked at once:

- `getQuestionnairesToAsk` gives each questionnaire once, with the categories it is for. So a shared one is asked once.
- Each conversation's message has the answers to its own category's questionnaires. Shared answers are repeated in each conversation, so that each can be read on its own.
- The person's record keeps the latest answers to every questionnaire in `questionnaireAnswers`, with the date. When a questionnaire comes up again, the agent can use those or ask again. Used ones go into the message with a line saying when they were given. New ones replace the kept ones; messages already logged stay as they are.
- For a closed conversation the agent can also skip a questionnaire. For an active one nothing is asked.

Answers are kept as text, without the names of the questionnaires. The page checks the required questions; the server gets ordinary messages and doesn't check them against the questions. So replaced questions needn't be kept, changing the questions can't affect a conversation, and an agent part-way through can finish with the questions on screen. It also means that required questions are enforced by the page, not by the API.

## Collections

| Collection | Main fields |
|---|---|
| `correspondence-inboxes` | `name`, `description`, `state` |
| `correspondence-issue-categories` | `name`, `description`, `isActive`, `questionnaireIds[]` |
| `correspondence-questionnaires` | `name`, `description`, `isActive`, `activeQuestions[]`, `draftQuestions[]`, `draftRevision` |
| `correspondence-customers` | `name`, `mobileNumber` (E.164), `landlineNumber`, `landlineDigits`, `cnicNumber`, `city`, `country`, `questionnaireAnswers[]` (`questionnaireId`, `text`, `answeredAt`) |
| `correspondence-conversations` | `conversationNumber`, `customerId`, `issueCategoryId`, `state`, `stateSince`, `startedAt`, `lastActivityAt`, `closedAt`, `callerFollowedUpAt`, `followUpAfter` (`count`, `unit`), `followUpDate`, `version`, `informationRequest` (`_id`, `questionnaires[]`, `note`) |
| `correspondence-entries` | `conversationId`, `sequence`, `kind`, `actorType`, `createdAt`, `createdBy`; messages: `direction`, `text`, `messageDate`; actions: `actionType`, `note`, `details`, and `text` for a response |
| `correspondence-files` | `conversationId`, `entryId`, `fileName`, `mimeType`, `size`, `fileKey`, `status` |
| `correspondence-counters` | Yearly numbering |

Migration 33 creates the indexes. It also removes the two permissions of the old Rocket.Chat inbox from users, user groups and committees. The ones that enforce rules:

| Index | Enforces |
|---|---|
| Unique `(customerId, issueCategoryId)` on conversations | One conversation per person and issue category |
| Unique `state` on inboxes, where there is one | One inbox per state |
| Unique `(conversationId, sequence)` | A single ordered timeline per conversation |
| Unique `cnicNumber`, where there is one | One person per CNIC |
| Unique `name`, ignoring case, on inboxes, issue categories and questionnaires | No duplicate names |

Details worth knowing:

- `messageDate` is when a message was received or sent. `createdAt` is when it was recorded. The timeline is ordered by when things were recorded.
- `details` holds the category and questionnaire **names** as well as ids, so renaming one later doesn't rewrite history.
- `details` also holds `fromState` and `toState` when the action changed the state, and the followup's duration or date.
- `actorType` is `system` for something no user did. It is meant for automatic closing.

## How a conversation changes

Every change goes through one internal function, `recordEntry` in `conversations.ts`; `moveToState` uses it too. Inside a transaction it:

1. updates the conversation, only if `version` is still what was read, and increases `version` by one;
2. inserts the entry with that version as its `sequence`.

If someone else changed the conversation in between, step 1 matches nothing and the call fails with `CONFLICT`.

Most actions also take the `version` the user was looking at, so nobody closes a conversation over a message they haven't seen. Not needed for messages, notes, the caller following up, and Followup Required. Answering or sending back an information request takes the request's id instead, so a message added while the questions are being asked doesn't get in the way.

Conversations don't write to the general audit log. Inboxes, issue categories, questionnaires and people do, and permission changes go to the security log.

## Business rules

**Logging a call** (`calls.ts`)
- Needs a person and 1 to 10 issue categories. Each conversation is started, reopened or continued. All of them are saved, or none.
- A new conversation needs a message, and an active category. For an existing one both are optional.
- Two calls from the same person logged at the same moment can't make two conversations. The second fails with `CONFLICT`.

**People**
- Need a name, and a mobile or landline number. CNIC, city and country are optional.
- No two people can share a CNIC. Mobile and landline numbers can be shared, e.g. by a household.
- Are added before the call is saved, and stay even if it isn't.
- City and country are plain text, suggested from the ERP's cities.
- CNICs are stored as `XXXXX-XXXXXXX-X` (`utilities/cnic.ts`).
- A lookup takes any of the three numbers and gives everyone who has one of them. The page goes on with a person found by CNIC, and otherwise lets the agent pick.

**Messages**
- Plain text up to 10,000 characters, up to 10 files, or both. `messageDate` can't be in the future.

**Requesting information** (`information-requests.ts`)
- One or more questionnaires that are active and have active questions, and an optional note.
- Posting the answers adds them as one received message. They also replace the ones kept with the person.
- Sending it back without answers needs a reason. Closing the conversation drops the request.
- The questions asked are the active ones when the page is opened. A questionnaire made inactive since the request is still asked; one that was deleted or has no active questions left is not.

**Responses** (`responses.ts`)
- Text, files or both. Sending one back needs a reason, and both stay on the timeline.

**Followups** (`follow-ups.ts`)
- `followUpAfter` is 1 to 365 days, weeks or months. Delivering the response turns it into `followUpDate`, counted from that day, and clears it. So it is for one response only.
- Recording a followup needs notes, and either a date in the future or closing. It never asks for another response.
- Nobody is alerted on the date.

**Changing the category**
- To an active one the person has no conversation about. Otherwise it is refused with the number of that conversation. Conversations can't be merged.

**Issue categories**
- An inactive category stays where it is, and its conversations can be continued, but it can't be newly picked. One that is in use can't be deleted. Deleting one leaves its questionnaires.

**Inboxes**
- Have a state, which can't be Closed or that of another inbox. So there are at most four.
- Changing the state or deleting the inbox only changes what is listed. A state doesn't need an inbox.

**Mobile numbers** (`utilities/mobile-number.ts`)
- Stored in E.164 and shown as `0300-1234567`. The page only takes Pakistani mobile numbers, through the shared masked input. Numbers of other countries go in the landline field.
- Landlines are stored as typed, plus `landlineDigits` for looking them up however they are typed.
- Search ignores the leading 0 or 92, spaces and dashes.

**Lists** (`search.ts`)

| List | Conversations | Order |
|---|---|---|
| Conversations | All | Latest activity first |
| An inbox | Those in its state | Longest in that state first |
| The Pending Followup inbox | Those in its state | Earliest followup date first |

- They can be filtered by text, issue categories, and dates started, closed and to follow up. The list of all conversations also by state.
- The search covers the conversation number, person name, mobile and landline number, CNIC, and all text of messages and responses. Notes aren't searched.

## Permissions and access

All permissions apply to the **whole module**. An inbox has no permissions of its own, so anyone who can view conversations can view all of them.

| Permission | Allows |
|---|---|
| `CORRESPONDENCE_VIEW_CONVERSATIONS` (View Conversations) | Read all conversations, with their files and people |
| `CORRESPONDENCE_MANAGE_CONVERSATIONS` (Manage Conversations) | The above, plus log calls, every action on a conversation, and add and edit people |
| `CORRESPONDENCE_VIEW_SETUP_DATA` | See the issue categories and questionnaires, drafts included |
| `CORRESPONDENCE_MANAGE_SETUP_DATA` | The above, plus create, edit and delete them, and design the questions |
| `CORRESPONDENCE_MANAGE_INBOXES` | Create, edit and delete inboxes |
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
| `inbox` | `correspondenceInboxes` (for reading conversations), `managedCorrespondenceInboxes`, `managedCorrespondenceInboxById`; create, update, remove |
| `permission` | `correspondencePermissionAssignments`, `pagedCorrespondencePermissionKarkuns`; add/remove users, groups and committees |
| `user-group` | `correspondenceUserGroups`; create, update, delete, add/remove members |
| `issue-category` | `correspondenceIssueCategories` (pickers and filters), `managedCorrespondenceIssueCategories`; create, update, remove |
| `questionnaire` | `correspondenceQuestionnairesToAsk` (what to ask for issue categories), `correspondenceQuestionnaires`, `correspondenceQuestionnaireById`; create, update, remove, save and activate the draft |
| `customer` | `correspondenceCustomerLookup` (mobile number, CNIC or landline); create, update |
| `conversation` | `pagedCorrespondenceConversations`, `pagedCorrespondenceInboxConversations`, `correspondenceConversationById`, `correspondenceCustomerConversations`, `correspondenceConversationTimeline`; `correspondenceQuestionnaireOptions` (what can be requested), `correspondenceRequestedQuestionnaires` (what to ask for a request); `logCorrespondenceCall`, and a mutation for each action |
| `file` | `correspondenceFileDownload`; create, complete and discard an upload |

- Dates come back as milliseconds in a string.
- Those who only handle conversations can't read drafts: `correspondenceQuestionnairesToAsk` gives active questions only.

## Files

Stored in object storage under `correspondence-files/`, private, reached through presigned URLs (15 minutes to upload, 5 to download).

```
create upload ──▶ browser PUTs the file ──▶ complete ──▶ save the message or response with the file ids
   (pending)                               (uploaded)                    (attached)
```

Attaching happens in the transaction of the message or response, so they appear together and can't change afterwards. Only the uploader can attach a file.

Images, audio, video, PDF, Office documents and plain text, up to 25 MB each. Files uploaded but not sent within 24 hours are removed the next time that user uploads something.

## Web UI

| Path | Page |
|---|---|
| `/correspondence` | Redirects to the first page in the sidebar the user has access to |
| `/correspondence/conversations` | Every conversation |
| `/correspondence/conversations/log-call` | Logging a call: person, issue categories, questions |
| `/correspondence/conversations/:conversationId` | A conversation |
| `/correspondence/conversations/:conversationId/fill-questionnaires` | Filling in the questionnaires that were requested |
| `/correspondence/inboxes/:inboxId` | The conversations in the inbox's state |
| `/correspondence/inboxes/:inboxId/conversations/:conversationId[/fill-questionnaires]` | The same two pages, opened from an inbox |
| `/correspondence/administration/manage-inboxes[/:inboxId]` | Inboxes |
| `/correspondence/administration/permissions` | Permissions and User Groups tabs |
| `/correspondence/setup/issue-categories` | Issue categories |
| `/correspondence/setup/issue-categories/:categoryId` | An issue category: its details and its questionnaires, in order |
| `/correspondence/setup/questionnaires` | Questionnaires |
| `/correspondence/setup/questionnaires/:questionnaireId` | A questionnaire: its details, then tabs for its active questions (read only) and its draft |

- `conversations/list.tsx` is both the list of all conversations and an inbox. Its filters are in the URL, so a team can bookmark an inbox filtered by its categories.
- All actions are available from both places. The only difference is that a conversation opened from an inbox returns to it once it has left the inbox. The list's filters are kept in the browser history for that.
- Calls are logged only from the list of all conversations.
- `STATE_ACTIONS` in `conversation-actions.tsx` lists what each state offers: the next step as the main button, the rest under **More**. A cancelled dialog keeps what was typed until another is opened.
- Text uses `dir="auto"`, line by line in messages. Text in Urdu script also gets the Nastaliq font (`correspondence-urdu`).
- Questions are read and saved with `no-cache`. A draft has the same question ids as the active questions, so Apollo's cache would mix the two.
- Pages don't poll. They load fresh data when opened and have a reload button.

## Testing

| File | Covers |
|---|---|
| `business-logic/correspondence/calls.test.ts` | Starting, reopening and continuing conversations, kept answers, issue categories |
| `business-logic/correspondence/conversations.test.ts` | Timeline, every action and what each state refuses, followups, simultaneous changes |
| `business-logic/correspondence/inboxes.test.ts` | One inbox per state, what inboxes and the list of all conversations show, search |
| `business-logic/correspondence/information-requests.test.ts` | Requesting, answering and sending back, simultaneous answers |
| `business-logic/correspondence/customers.test.ts`, `files.test.ts` | People and their numbers, uploads |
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
| Automatic closing | `closeConversation` accepts the system as the actor, and the timeline shows it | The criteria, and the job that applies them |
| A delivery channel | All messages are saved by `recordMessage` in `conversations.ts` | The channel itself |

## Known limitations

- Conversations from the earlier Rocket.Chat inbox were not imported.
- Two records of the same person can't be merged, and so neither can their conversations. Only a CNIC prevents adding someone twice.
- Two separate matters about the same category share one conversation, with one state. If that is common, split the category.
- Nobody is notified of new conversations, changes of state or due followups, and conversations aren't assigned to a person.
- Viewing a conversation isn't recorded.
