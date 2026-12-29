# Correspondence Module: Technical Design

Audience: developers and maintainers. End users should read the [user manual](user-manual.md).

The Correspondence module (menu: **381-A Operations > Correspondence**, path `/correspondence`) records what people and the organisation say to each other, and how each matter was handled. A person has one lasting **conversation** for each **issue category**. Getting in touch about it again continues the same conversation. A letter starts a conversation of its own, without an issue category.

A conversation is always in one **state**, which says what it is waiting for. Under **Conversations** in the sidebar, each state has a page that lists the conversations in it, for the team that does that step.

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
- [Web UI](#web-ui)
- [Testing](#testing)
- [Where things live](#where-things-live)
- [Not defined yet](#not-defined-yet)
- [Known limitations](#known-limitations)

## Design principles

1. **The timeline is the audit trail.** Every message and action is an entry with who did it and when. Entries are only ever added.
2. **No change without its entry.** A change to a conversation and its entry are saved in one transaction.
3. **One conversation per person and issue category**, enforced by the database. It is closed and reopened, never replaced. Those started from letters have no category, and there can be any number of them.
4. **The state decides everything else**: which actions are possible, and which page lists the conversation.
5. **Permissions cover the whole module.** The pages for each state organise the work; they don't restrict who can see it.
6. **Questions help agents; they don't bind the record.** Answers are logged as an ordinary message, with no link to the questions.
7. Layering follows [api-design-guidelines.md](../api-design-guidelines.md): collections → business logic → thin resolvers.

## Concepts

| Term | Meaning |
|---|---|
| Person | Someone who gets in touch, found by mobile number, CNIC or landline. Called `customer` in code, because `person` there means a record in `People`, which they are not linked to. |
| Conversation | All messages and actions about one person and one issue category, or about one letter. Numbered `COR-<year>-<seq>`. |
| State | What a conversation is waiting for. |
| Entry | One item on a conversation's timeline: a **message** (received or sent) or an **action**. |
| Issue category | What a conversation is about. |
| Questionnaire | Questions agents ask, used by any number of issue categories. Has active questions and a draft, either of which can be empty. |
| Information request | On a conversation: questionnaires to get answered by the person. |
| Response | What to tell the person. An action with text (Markdown). |
| Response library | Responses written beforehand, to start from when responding. Each is for one issue category, or for all. |
| Followup | Contacting the person some time after the response was delivered. Not the same as the caller following up, which is them contacting us. |

## States

```
new or reopened ─▶ Pending Response ─addResponse─▶ Response Available ─deliverResponse─┬▶ Closed
                      ▲     │                                                          │    ▲
                      │     │                                        followup required  │    │ no next date
                      │     ▼                                                          └▶ Pending Followup ◀─┐
                Information Requested                                                         └──next date───┘
```

| Action | Function | From | To |
|---|---|---|---|
| Request Information | `requestInformation` | Pending Response | Information Requested |
| Post Answers | `provideInformation` | Information Requested | Pending Response |
| Send Back, without the information | `declineInformationRequest` | Information Requested | Pending Response |
| Add Response | `addResponse` | Pending Response | Response Available |
| Response Delivered | `deliverResponse` | Response Available | Closed, or Pending Followup if one is required |
| Record Followup | `completeFollowUp` | Pending Followup | Pending Followup with another date, or Closed |
| Caller Followed Up | `recordCallerFollowUp`, `logCall` | Pending Followup | Pending Response |
| | | Any other but Closed | No change; sets `callerFollowedUpAt` |
| Reopened | `logCall` only | Closed | Pending Response |
| Add Notes | `addNotes` | Any but Closed | No change |
| Close | `closeConversation` | Any but Closed | Closed |

- A closed conversation is reopened only by logging another call about it. One started from a letter can't be reopened, since calls are logged by issue category. Nothing can be done from its own page.
- A conversation's issue category can't be changed. There is no way to add a message by itself: what the person says is recorded by logging a call, Caller Followed Up or posting answers, and what they are told by the response.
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
| `correspondence-issue-categories` | `name`, `description`, `isActive`, `questionnaireIds[]` |
| `correspondence-questionnaires` | `name`, `description`, `isActive`, `activeQuestions[]`, `draftQuestions[]`, `draftRevision` |
| `correspondence-library-responses` | `name`, `text` (Markdown), `issueCategoryId`, `isActive` |
| `correspondence-customers` | `name`, `mobileNumber` (E.164), `landlineNumber`, `landlineDigits`, `cnicNumber`, `city`, `country`, `questionnaireAnswers[]` (`questionnaireId`, `text`, `answeredAt`) |
| `correspondence-conversations` | `conversationNumber`, `customerId`, `issueCategoryId`, `state`, `stateSince`, `startedAt`, `lastActivityAt`, `closedAt`, `callerFollowedUpAt`, `followUpAfter` (`count`, `unit`), `followUpDate`, `version`, `informationRequest` (`_id`, `questionnaires[]`, `note`) |
| `correspondence-entries` | `conversationId`, `sequence`, `kind`, `actorType`, `createdAt`, `createdBy`; messages: `direction`, `text`, `messageDate`; actions: `actionType`, `note`, `details`, and `text` for a response |
| `correspondence-counters` | Yearly numbering |

Migration 33 creates the indexes. Migration 35 replaces the one on person and issue category, so that it leaves out conversations without a category. It also removes the two permissions of the old Rocket.Chat inbox from users, user groups and committees. The ones that enforce rules:

| Index | Enforces |
|---|---|
| Unique `(customerId, issueCategoryId)` on conversations, where there is a category | One conversation per person and issue category |
| Unique `(conversationId, sequence)` | A single ordered timeline per conversation |
| Unique `cnicNumber`, where there is one | One person per CNIC |
| Unique `name`, ignoring case, on issue categories, questionnaires and library responses | No duplicate names |

Details worth knowing:

- `messageDate` and `createdAt` of a message are the same for now, as are all directions `received`. They are kept apart for a delivery channel. The timeline is ordered by when things were recorded.
- `details` holds the category and questionnaire **names** as well as ids, so renaming one later doesn't rewrite history.
- `details` of a started conversation has `source: 'letter'` (`ConversationSource`) instead of a category when it came from a letter.
- `details` also holds `fromState` and `toState` when the action changed the state, and the followup's duration or date.
- `actorType` is `system` for something no user did. It is meant for automatic closing.

## How a conversation changes

Every change goes through one internal function, `recordEntry` in `conversations.ts`; `moveToState` uses it too. Inside a transaction it:

1. updates the conversation, only if `version` is still what was read, and increases `version` by one;
2. inserts the entry with that version as its `sequence`.

If someone else changed the conversation in between, step 1 matches nothing and the call fails with `CONFLICT`.

Most actions also take the `version` the user was looking at, so nobody closes a conversation over a message they haven't seen. Not needed for the caller following up and notes. Answering or sending back an information request takes the request's id instead, so a message added while the questions are being asked doesn't get in the way.

Conversations don't write to the general audit log. Issue categories, questionnaires, library responses and people do, and permission changes go to the security log.

## Business rules

**Logging a call** (`calls.ts`)
- Needs a person and 1 to 10 issue categories. Each conversation is started, reopened or continued. All of them are saved, or none.
- A new conversation needs a message, and an active category. For an existing one both are optional.
- Two calls from the same person logged at the same moment can't make two conversations. The second fails with `CONFLICT`.

**Letters** (`letters.ts`)
- A letter needs a person and its text. It starts a conversation in Pending Response, without an issue category.
- Every letter starts another conversation, as nothing says whether two letters are about the same matter. A category can't be added later.
- When responding, only the library responses for every category are offered.

**Dictating letters** (`transcription.ts`, `use-dictation.ts` in the page)
- Uses ElevenLabs Scribe v3 Live (`scribe_v3_live`) in Urdu or English. The browser sends the audio straight to ElevenLabs. We keep only the text, once the conversation is created.
- For each start, the server gets a token that works once and allows 30 minutes. The key is in `ELEVENLABS_API_KEY` and never reaches the browser. Without it, letters can only be typed.
- A pause ends a phrase, which is added where the cursor is. On stopping, the page waits up to three seconds for the last words, and otherwise keeps them as last recognised.
- Browsers give access to the microphone only over HTTPS, or on localhost.
- ElevenLabs can keep the audio in its logs. Turning that off (`enable_logging=false`) needs an enterprise plan.

**People**
- Need a name, and a mobile or landline number. CNIC, city and country are optional.
- No two people can share a CNIC. Mobile and landline numbers can be shared, e.g. by a household.
- Are added before the call or letter is saved, and stay even if it isn't.
- City and country are plain text, suggested from the ERP's cities.
- CNICs are stored as `XXXXX-XXXXXXX-X` (`utilities/cnic.ts`).
- A lookup takes any of the three numbers and gives everyone who has one of them. The page goes on with a person found by CNIC, and otherwise lets the agent pick.

**Messages**
- What the person said, as Markdown up to 10,000 characters. Only bold and italics are used: `answersToMessage` puts each question in bold. What agents type goes through `escapeMarkdown` in the page, so it is shown as typed.
- `MessageText` shows them line by line, each with its own direction and font. Notes are plain text (`PlainText`).
- The search also finds escaped characters.

**Requesting information** (`information-requests.ts`)
- One or more questionnaires that are active and have active questions, and an optional note.
- Posting the answers adds them as one received message. They also replace the ones kept with the person.
- Sending it back without answers needs a reason. Closing the conversation drops the request.
- The questions asked are the active ones when the page is opened. A questionnaire made inactive since the request is still asked; one that was deleted or has no active questions left is not.

**Responses** (`responses.ts`)
- Markdown up to 10,000 characters. Written in the shared `MarkdownEditor` and shown by `common/markdown-text.tsx`, which gives each paragraph, list and table its own direction. It can't be changed or sent back once added.

**Response library** (`library-responses.ts`)
- When responding, the active ones for the conversation's category are offered first, then those without a category. Those for other categories aren't.
- The text is copied into the response and can be changed there. No link is kept, so changing or deleting one in the library doesn't affect conversations.
- An issue category that a library response has can't be deleted. Without its category, the response would be offered for every conversation. An inactive category can stay on a response, but not be picked.

**Followups** (`follow-ups.ts`)
- Whether a followup is required is part of adding the response: `followUpAfter`, 1 to 365 days, weeks or months. Delivering the response turns it into `followUpDate`, counted from that day, and clears it.
- It can't be changed once the response is added.
- Recording a followup needs notes, and either a date in the future or closing. It never asks for another response.
- Nobody is alerted on the date.

**Notes**
- For the team. Plain text up to 2,000 characters. Not included in the search.

**Issue categories**
- An inactive category stays where it is, and its conversations can be continued, but it can't be newly picked. One that is in use can't be deleted. Deleting one leaves its questionnaires.

**Mobile numbers** (`utilities/mobile-number.ts`)
- Stored in E.164 and shown as `0300-1234567`. The page only takes Pakistani mobile numbers, through the shared masked input. Numbers of other countries go in the landline field.
- Landlines are stored as typed, plus `landlineDigits` for looking them up however they are typed.
- Search ignores the leading 0 or 92, spaces and dashes.

**Lists** (`search.ts`)

| List | Conversations | Order |
|---|---|---|
| All Conversations | All | Latest activity first |
| A state's page | Those in the state | Longest in that state first |
| Pending Followup | Those in the state | Earliest followup date first |
| Closed | Those in the state | Latest closed first |

- All Conversations has a Filter popover: text, states, issue categories, and dates started, closed and to follow up. A state's page has only a search box above the table, which searches while typing.
- A row of All Conversations expands to the person's other conversations, in any state and whatever the filters, latest activity first. Only rows with others can be expanded (`otherConversationCount`).
- The search covers the conversation number, person name, mobile and landline number and CNIC. In All Conversations it also covers all text of messages and responses. Notes aren't searched.

## Permissions and access

All permissions apply to the **whole module**. A state has no permissions of its own, so anyone who can view conversations can view all of them.

| Permission | Allows |
|---|---|
| `CORRESPONDENCE_VIEW_CONVERSATIONS` (View Conversations) | Read all conversations, with their people |
| `CORRESPONDENCE_CORRESPOND_WITH_CALLERS` (Correspond with Callers) | Log calls and add new people, record that a caller followed up, fill in requested questionnaires or send them back, deliver responses, close conversations, add notes and edit people |
| `CORRESPONDENCE_TRANSCRIBE_LETTERS` (Transcribe Letters) | Start conversations from letters, dictate them, add new people and edit people |
| `CORRESPONDENCE_RESPOND_TO_CONVERSATIONS` (Respond to Conversations) | Add responses, request more information first, close conversations, add notes and edit people |
| `CORRESPONDENCE_FOLLOW_UP` (Follow Up) | Record followups on responses that were delivered, which sets another date or closes the conversation, add notes and edit people |
| `CORRESPONDENCE_VIEW_SETUP_DATA` | See the issue categories, the questionnaires with their drafts, and the response library |
| `CORRESPONDENCE_MANAGE_SETUP_DATA` | The above, plus create, edit and delete them, and design the questions |
| `CORRESPONDENCE_VIEW_PERMISSIONS` | See who holds each permission, and the user groups |
| `CORRESPONDENCE_MANAGE_PERMISSIONS` | The above, plus give and remove permissions, and manage the user groups |

- The permissions follow who does the work: whoever is in touch with the person, whoever types in the letters, whoever works out the response, and whoever follows up. Editing a person is in all four, and Add Notes in all but Transcribe Letters. Each also allows reading all conversations, so every read lists all of them; `read-permissions.test.ts` checks that. What an action leads to is part of it: Record Followup can close the conversation, although Follow Up doesn't include Close.
- The page of a conversation offers only the actions the user has the permission for (`isAllowed` in `conversation-actions.tsx`).
- They work as in the other modules: a user holds them directly, through a user group, or through a committee. They are given on the module's Permissions page or in Admin.
- The Permissions page is built from `CorrespondencePermissionCatalog` in the constants. Keep it in step with `CorrespondencePermissionsData` in the Admin permission picker.
- User groups are the shared `user-groups` collection, limited to `moduleName: 'Correspondence'`. A group can only be deleted once it has no members.
- The setup and administration permissions don't allow reading conversations.
- Super admins have everything. Locked users have nothing.

## GraphQL API

`graphql-api/correspondence/`. Every field is protected with `@checkPermissions`. Reads accept the View permission and all those that include it.

| Folder | Operations |
|---|---|
| `permission` | `correspondencePermissionAssignments`, `pagedCorrespondencePermissionKarkuns`; add/remove users, groups and committees |
| `user-group` | `correspondenceUserGroups`; create, update, delete, add/remove members |
| `issue-category` | `correspondenceIssueCategories` (pickers and filters), `managedCorrespondenceIssueCategories`; create, update, remove |
| `questionnaire` | `correspondenceQuestionnairesToAsk` (what to ask for issue categories), `correspondenceQuestionnaires`, `correspondenceQuestionnaireById`; create, update, remove, save and activate the draft |
| `library-response` | `correspondenceLibraryResponses`, `correspondenceLibraryResponseById`, `correspondenceLibraryResponsesToUse` (what to offer when responding); create, update, remove |
| `customer` | `correspondenceCustomerLookup` (mobile number, CNIC or landline); create, update |
| `conversation` | `pagedCorrespondenceConversations`, `pagedCorrespondenceConversationsInState`, `correspondenceConversationById`, `correspondenceCustomerConversations`, `correspondenceConversationTimeline`; `correspondenceQuestionnaireOptions` (what can be requested), `correspondenceRequestedQuestionnaires` (what to ask for a request); `logCorrespondenceCall`, `createCorrespondenceConversationFromLetter`, `createCorrespondenceTranscriptionToken` (to start dictating), and a mutation for each action |

- Dates come back as milliseconds in a string.
- Those who only handle conversations can't read drafts: `correspondenceQuestionnairesToAsk` gives active questions only.

## Web UI

| Path | Page |
|---|---|
| `/correspondence` | Redirects to the first page in the sidebar the user has access to |
| `/correspondence/log-call` | Logging a call: person, issue categories, questions |
| `/correspondence/transcribe-letters` | Starting a conversation from a letter: person, letter |
| `/correspondence/conversations` | All conversations |
| `/correspondence/conversations/:state` | The conversations in one state, e.g. `pending-response` |
| `/correspondence/conversations/:state/:conversationId` | A conversation, opened from that list |
| `/correspondence/conversations/:state/:conversationId/fill-questionnaires` | Filling in the questionnaires that were requested |
| `/correspondence/conversations/:conversationId[/fill-questionnaires]` | The same two pages, opened from All Conversations or elsewhere, such as the person's other conversations |
| `/correspondence/administration/permissions` | Permissions and User Groups tabs |
| `/correspondence/setup/issue-categories` | Issue categories |
| `/correspondence/setup/issue-categories/:categoryId` | An issue category: its details and its questionnaires, in order |
| `/correspondence/setup/questionnaires` | Questionnaires |
| `/correspondence/setup/questionnaires/:questionnaireId` | A questionnaire: its details, then tabs for its active questions (read only) and its draft |
| `/correspondence/setup/response-library` | The response library |
| `/correspondence/setup/response-library/new`, `…/:responseId` | Adding and editing a library response |

- `conversations/list.tsx` is both All Conversations and the page of each state. The router only takes the known states for `:state`, which tells them from a conversation's id. The filters are in the URL, so a team can bookmark All Conversations filtered by a state and its categories.
- The actions are the same wherever a conversation is opened from. The only difference is that a conversation opened from a state's page returns there once it has left the state. The list's filters are kept in the browser history for that.
- Calls are logged only from **Log a Call** in the sidebar, and letters only from **Transcribe Letters**. Clicking either again starts a new one. Both use `common/person-step.tsx` to find or add the person.
- A conversation without a category is shown as **No Issue Category** (`issueCategoryName` in `display.tsx`). Log a Call doesn't list it.
- `STATE_ACTIONS` in `conversation-actions.tsx` lists what each state offers: the next step as the main button, the rest under **More**. A cancelled dialog keeps what was typed until another is opened.
- Text uses `dir="auto"`, line by line in messages. Text in Urdu script also gets the Nastaliq font (`correspondence-urdu`).
- Questions are read and saved with `no-cache`. A draft has the same question ids as the active questions, so Apollo's cache would mix the two.
- Pages don't poll. They load fresh data when opened and have a reload button.

## Testing

| File | Covers |
|---|---|
| `business-logic/correspondence/calls.test.ts` | Starting, reopening and continuing conversations, kept answers, issue categories |
| `business-logic/correspondence/conversations.test.ts` | Timeline, every action and what each state refuses, followups, simultaneous changes |
| `business-logic/correspondence/letters.test.ts` | Starting conversations from letters, apart from those of calls |
| `business-logic/correspondence/transcription.test.ts` | Getting a dictation token, and what happens when that fails |
| `business-logic/correspondence/search.test.ts` | What All Conversations and the page of each state show, in which order, and search |
| `business-logic/correspondence/information-requests.test.ts` | Requesting, answering and sending back, simultaneous answers |
| `business-logic/correspondence/customers.test.ts` | People and their numbers |
| `business-logic/correspondence/library-responses.test.ts` | The response library: what is offered for a category, categories in use |
| `business-logic/correspondence/questionnaires.test.ts` | Drafts, activating, simultaneous changes, what is asked for categories |
| `utilities/correspondence-questions.test.ts` | Which questions are asked, required ones, the message text, checking a list |
| `graphql-api/correspondence/read-permissions.test.ts` | Every permission for conversations allows reading them |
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
| Migrations | `idreesia-web/imports/startup/server/migrations/33-create-correspondence.ts`, `35-correspondence-letters.ts` |
| UI | `idreesia-web/imports/ui/modules/correspondence/` |

## Not defined yet

| Topic | What is ready | What is missing |
|---|---|---|
| Automatic closing | `closeConversation` accepts the system as the actor, and the timeline shows it | The criteria, and the job that applies them |
| A delivery channel | All messages are saved by `recordMessage` in `conversations.ts`. The timeline can show sent messages | The channel itself |

## Known limitations

- Conversations from the earlier Rocket.Chat inbox were not imported.
- Two records of the same person can't be merged, and so neither can their conversations. Only a CNIC prevents adding someone twice.
- Two separate matters about the same category share one conversation, with one state. If that is common, split the category.
- Conversations started from letters can't be given a category, found with the category filter, or reopened.
- Nobody is notified of new conversations, changes of state or due followups, and conversations aren't assigned to a person.
- Viewing a conversation isn't recorded.
