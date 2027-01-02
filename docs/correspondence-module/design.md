# Correspondence Module: Technical Design

Audience: developers and maintainers. End users should read the [user manual](user-manual.md).

The Correspondence module (menu: **381-A Operations > Correspondence**, path `/correspondence`) records what people and the organisation say to each other, and how each matter was handled. A call or letter either starts a **conversation**, which can be about several **issue categories**, or is added as a note to one that is waiting for a response. The agent chooses. People can call about their own issue or on someone else's behalf.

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
- [AI Assistant](#ai-assistant)
- [GraphQL API](#graphql-api)
- [Web UI](#web-ui)
- [Testing](#testing)
- [Where things live](#where-things-live)
- [Not defined yet](#not-defined-yet)
- [Known limitations](#known-limitations)

## Design principles

1. **The timeline is the audit trail.** Every message and action is an entry with who did it and when. Entries are only ever added.
2. **No change without its entry.** A change to a conversation and its entry are saved in one transaction.
3. **The agent decides what belongs together.** A new conversation is never refused, even about the same category as an active one. A closed one stays closed.
4. **The state decides everything else**: which actions are possible, and which page lists the conversation.
5. **Permissions cover the whole module.** The pages for each state organise the work; they don't restrict who can see it.
6. **Questions help agents; they don't bind the record.** Answers are logged as ordinary messages. The person's history also keeps them by question, only so that they can be started from the next time.
7. Layering follows [api-design-guidelines.md](../api-design-guidelines.md): collections → business logic → thin resolvers.

## Concepts

| Term | Meaning |
|---|---|
| Person | Someone who gets in touch or has an issue, found by mobile number, CNIC or landline. **Within this module, `personId` always means a record in `correspondence-people`**, not in the HR `People`, which they are not linked to. |
| Person with the issue, person reporting | The two people of a conversation (`personWithIssueId`, `personReportingId`). The same one when someone reports their own issue. |
| Relationship | How two people are related. Kept between the people, not on conversations. |
| Filled questionnaire | A questionnaire as answered about a person at one time. Kept as their history. |
| Conversation | All messages and actions about what one person got in touch about. Has any number of issue categories up to 10, and none only if it started from a letter. Numbered `COR-<year>-<seq>`. |
| State | What a conversation is waiting for. |
| Entry | One item on a conversation's timeline: a **message** (received or sent) or an **action**. |
| Issue category | What a conversation is about. Set when it starts. |
| Questionnaire | Questions agents ask. Its type is profile (about the person) or issue, and any number of issue categories can use it. Has active questions and a draft, either of which can be empty. |
| Information request | On a conversation: questionnaires to get answered by the person. |
| Response | What to tell the person. An action with text (Markdown). |
| Response library | Responses written beforehand, to start from when responding. Each is for one issue category, or for all. |
| Pegham token | A number given to a person with a response, `<year>-<month>-<seq>`. Pending, closed or cancelled, apart from the state of the conversation. |
| Followup | Contacting the person some time after the response was delivered. Not the same as the caller following up, which is them contacting us. |

## States

```
new ─────────────▶ Pending Response ─addResponse─▶ Response Available ─deliverResponse─┬▶ Closed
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
| Edit Response | `changeResponse` | Response Available | No change |
| Response Delivered | `deliverResponse` | Response Available | Closed, or Pending Followup if one is required |
| Record Followup | `completeFollowUp` | Pending Followup | Pending Followup with another date, or Closed |
| Caller Followed Up | `recordCallerFollowUp` | Pending Followup | Pending Response |
| | | Any other but Closed | No change; sets `callerFollowedUpAt` |
| Note from a call or letter | `addContactNote` | Pending Response | No change; sets `callerFollowedUpAt` |
| Add Notes | `addNotes` | Any but Closed | No change |
| Close | `closeConversation` | Any but Closed | Closed |
| Close or cancel a Pegham token | `closeToken`, `cancelToken` | Any, Closed too | No change |

- Closed is final. Nothing reopens a conversation; if the person gets in touch again, a new one is started.
- A conversation's people and issue categories can't be changed. There is no way to add a message by itself: what the person says is recorded by logging a call, logging a letter, Caller Followed Up or posting answers, and what they are told by the response.
- Every action checks the state with `requireState`. `moveToState` makes every change of state, and allows only those in `ALLOWED_STATE_CHANGES`. It clears what belongs to the state being left: `informationRequest`, `followUpDate`, `callerFollowedUpAt`, and `closedAt`.

## Questionnaires

```
New questionnaire ──▶ no active questions + empty draft
Draft: edit, save, preview ──Make Active──▶ copied over the active questions; the draft stays
```

- The type, `profile` or `issue`, is set when a questionnaire is created and can't be changed. Issue categories use both, each in its own place. Both types can be requested from the person (see Requesting information).
- An issue category lists its issue questionnaires in `questionnaireIds`, in the order they are asked. Several categories can use the same one, so making a draft active changes the questions for all of them.
- An issue category can also have up to three profile questionnaires, all optional: `ownIssueProfileId` for a person who reports their own issue, and `personWithIssueProfileId` and `personReportingProfileId` for the two people when it is reported for someone else. The same one can be used in several places.
- Agents are asked all of a category's questionnaires, except inactive ones and those without active questions. If none are left, they get a free-text message box.
- One used by a category can't be deleted, only made inactive.
- The questions are one ordered list. A follow-up has a `parentId`, and `askWhen` holds the answers of that parent it is asked for (option ids, or `yes` / `no`). Follow-ups can be five levels deep.
- Types are Yes/No, Choose one, Choose multiple, Duration (years, months and days, written as e.g. `1 year, 6 months`) and Text. Only Yes/No, Choose one and Choose multiple can have follow-ups. A follow-up of a Choose multiple question is asked if any of the picked options is in its `askWhen`. The picked options go in the message on a line each.
- The rules are pure functions in `utilities/correspondence-questions.ts`, shared by the server, the designer and the agent's form: which questions to ask, which required ones are missing, the message text, and what is wrong with a list.
- A draft can be saved unfinished. `structureProblem` refuses only lists that make no sense, such as loops. `validateQuestions` must find nothing before a draft can be made active.
- Saving a draft and making it active pass the `draftRevision` the user was looking at, and fail with `CONFLICT` if someone else changed it since.
- A draft made active without questions turns the questionnaire off.

**When a call starts a conversation**, the page asks for all its categories at once:

- `getQuestionnairesToAsk` gives the profile ones about the caller (only if it is someone else's issue), then those about the person with the issue, then the issue ones. Each is given once, with the categories it is for. So a shared one is asked once, but the same profile can be asked about both people.
- If no issue questionnaire is asked, the agent has to type what the person said, as profiles don't say what the call is about. The page checks this.
- Every one must be answered, or earlier answers used. Each becomes a message of its own, followed by one for anything else the person said.
- The page checks the required questions; the server doesn't. So changing the questions can't affect a conversation, and an agent part-way through can finish with the questions on screen. It also means that required questions are enforced by the page, not by the API.

**History** (`filled-questionnaires.ts`). Each time a questionnaire is answered, it is added to `correspondence-filled-questionnaires` for the **person it is about**, whoever gave the answers. That is the person with the issue, except for the caller's own profile (`reporterQuestionnaires` of `logCall`). Records are never changed. When the questionnaire comes up again, the agent sees when it was answered, can pick which time if there are several, and chooses:

| Choice | What happens |
|---|---|
| Use Earlier Answers | The conversation gets them, with the date they were given. Nothing is added to the history. |
| Edit Earlier Answers | The form starts from them. If changed, they are added to the history. If left the same, they count as used. |
| Ask Again | The form starts empty. The answers are added to the history. |

- When logging a call, using them is preselected. When filling in requested questionnaires, asking again is.
- Used ones are sent by id, and the server takes the text from the history, only of the same person.
- `answers` are for starting from; `text` is what is shown. `fitAnswers` keeps the answers that still fit the current questions: the question is still there with the same type and still asked, and the option still offered. The others are left blank.

## Collections

| Collection | Main fields |
|---|---|
| `correspondence-issue-categories` | `name`, `description`, `isActive`, `questionnaireIds[]`, `ownIssueProfileId`, `personWithIssueProfileId`, `personReportingProfileId` |
| `correspondence-questionnaires` | `type` (`profile`, `issue`), `name`, `description`, `isActive`, `activeQuestions[]`, `draftQuestions[]`, `draftRevision` |
| `correspondence-library-responses` | `name`, `urduText`, `englishText` (Markdown, either can be empty), `issueCategoryId`, `isActive` |
| `correspondence-people` | `name`, `mobileNumber` (E.164), `landlineNumber`, `landlineDigits`, `cnicNumber`, `city`, `country` |
| `correspondence-relationships` | `personId`, `relatedPersonId`, `relationship` (what the first is to the second), `description` (only for Other) |
| `correspondence-filled-questionnaires` | `personId`, `questionnaireId`, `questionnaireName`, `text` (Markdown), `answers[]` (`questionId`, `type`, `value`), `conversationId`, `answeredAt`, `answeredBy` |
| `correspondence-conversations` | `conversationNumber`, `personWithIssueId`, `personReportingId`, `issueCategoryIds[]`, `state`, `stateSince`, `startedAt`, `lastActivityAt`, `closedAt`, `callerFollowedUpAt`, `followUpAfter` (`count`, `unit`), `followUpDate`, `version`, `informationRequest` (`_id`, `questionnaires[]`, `urduNote`, `englishNote`) |
| `correspondence-entries` | `conversationId`, `sequence`, `kind`, `actorType`, `createdAt`, `createdBy`; messages: `direction`, `text` or `urduText` and `englishText`, `messageDate`; actions: `actionType`, `details`, `urduNote`, `englishNote` for a note, and `urduText`, `englishText` for a response |
| `correspondence-pegham-tokens` | `tokenNumber`, `conversationId`, `personId` (the person with the issue), `status` (`pending`, `closed`, `cancelled`), `endedAt`, `endedBy` (who closed or cancelled it) |
| `correspondence-counters` | Numbering: of conversations per year, of Pegham tokens per month |
| `correspondence-ai-chats`, `correspondence-ai-query-results` | See [AI Assistant](#ai-assistant) |

`createCorrespondenceIndexes` makes the indexes. Migration 33 also removes the two permissions of the old Rocket.Chat inbox from users, user groups and committees. Migration 37 gives questionnaires made before there were types the type `issue`. **Migration 38 deletes all people, conversations, entries, file records and counters** recorded before conversations could have several categories, as it was only test data, and keeps the setup data. Migration 41 gave responses, library responses and notes their two texts, and moved the one they had to Urdu or English, going by its script. Migration 42 makes the indexes of the Pegham tokens. Migration 36 does nothing any more, as it was for the files conversations used to have. The indexes that enforce rules:

| Index | Enforces |
|---|---|
| Unique `(personId, relatedPersonId)` on relationships, always with the lower id first | One relationship for two people, whichever way it is entered |
| Unique `(conversationId, sequence)` | A single ordered timeline per conversation |
| Unique `tokenNumber` | No Pegham token given twice |
| Unique `cnicNumber`, where there is one | One person per CNIC |
| Unique `name`, ignoring case, on issue categories, questionnaires and library responses | No duplicate names |

Details worth knowing:

- `messageDate` and `createdAt` of a message are the same for now, as are all directions `received`. They are kept apart for a delivery channel. The timeline is ordered by when things were recorded.
- `details` holds the names of categories, questionnaires and callers as well as ids, so renaming one later doesn't rewrite history.
- `details` of a message with answers has `questionnaireName` and `filledQuestionnaireId`, `answeredAt` if earlier answers were used, `questionnaireType`, and `aboutPersonName` if they are about the person who reported it.
- `details` has `source` (`ConversationSource`): `letter` when a letter started the conversation, also on the message with its text, and `call` or `letter` on a note made from one, with who it was from (`personReportingId`, `personReportingName`).
- `details` has `tokenNumber` on a response that a Pegham token was given with, and when one was closed or cancelled.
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
- Starts with who the issue is for: the caller, or someone else. For someone else both people are found or added.
- If the person with the issue has active conversations, the agent sees them and chooses a new conversation or a note. `listActiveConversations` gives only those where they are the person with the issue, not those they or the caller only reported.
- A new conversation needs 1 to 10 active issue categories, and at least one message: answers, or what else was said.

**Letters** (`letters.ts`)
- For now only about the sender's own issue, so the sender is both people of the conversation.
- The same choice between a new conversation and a note. The issue categories are optional, and their questionnaires aren't asked.
- When responding to one without a category, only the library responses for every category are offered.

**Notes**
- Every note, also one that goes with another action, has an Urdu and an English text (`urduNote`, `englishNote`), Markdown, one or both. They are kept apart and shown together with a line between them (`common/language-view.tsx`).
- A letter has an Urdu and an English text, one or both, also when it is added as a note.

**Notes from a call or letter** (`contact-notes.ts`)
- Only on a conversation in Pending Response. The page shows the others, but can't add to them.
- Markdown up to 10,000 characters per language. It marks the conversation **Caller followed up**, so that whoever is responding notices. No questionnaires are asked and the categories stay.
- The caller can be someone other than who reported it at first. The note keeps who it was; the conversation's own `personReportingId` stays.

**Relationships** (`relationships.ts`)
- One per two people, stored once and given from the side of whoever is asked about: if Bilal is the child of Amina, Amina is the parent of Bilal (`invertRelationship`).
- Picked from a fixed list. Other needs a description, which reads the same from both sides.
- Starting a conversation or adding a note for someone else needs one (`requireReporter`). The page asks for it the first time.
- Conversations have no copy, so correcting one shows on all of them. Removing one doesn't affect the conversations of the two, except that they no longer show it.

**Dictation** (`modules/common/transcription/` in the UI, `utilities/dictation.ts`, `idreesia-web/public/tinyasr/`)

- Only in the **Transcribe** tool (`transcription-tool.tsx`). Letters, responses and those of the library have a **Transcribe** button of their own (`TranscribeInto`), where **Save** takes the place of **Copy Text**. It opens with what is in both tabs of the form, on the tab shown there. Saving gives the form both texts, `{ urdu, english }`, which replace those of its tabs (`common/language-fields.tsx`), also by an empty one. Closing it with unsaved changes asks first, as opening it again starts from the form. Used for a letter, a response, in a conversation or the library, a note and what a caller said.
- The button in the breadcrumb bar is for copying text into any form. HR - Employees, HR - Karkuns and Security have it too. The layout (`main-layout/logged-in-route.tsx`) shows it on every page of the module, whatever the user's permissions. It has a tab for Urdu and one for English, each with the shared `MarkdownEditor`. **Copy Text** (`copyMarkdown`) copies it both as HTML, which keeps the formatting in the editor and in other programs, and as plain text without Markdown symbols, for boxes without formatting. The texts are kept only in memory, until the user clears them, leaves the module or reloads. **Translate** puts the text of one tab into the other, through the `translateCorrespondenceText` mutation (`correspondence-ai/translate-text.ts`, which uses the generic `server/ai/text-translator.ts`). It needs `CORRESPONDENCE_USE_AI_ASSISTANT`; without it the button isn't shown. It sends the text to the model (DigitalOcean Serverless Inference), at most 10,000 characters, with the assistant's model, output limit and budgets. The text isn't stored, and the request is logged as `correspondence-translation`.
- Uses TinyASR (Apache-2.0) in Urdu or English. It runs in the browser, in a worker, as WebAssembly. The audio never leaves the user's computer, and the server only serves the files. We keep only the text, once the conversation or response is saved.
- The first dictation in a language downloads its model (about 35 MB with the engine), which the browser then keeps. The page shows the percentage of the model's file and asks the user not to speak yet, as nothing is recorded before it says Listening. **Cancel** ends the download, and the next start begins it again. It is given up when nothing arrives for 30 seconds. A model takes about 150 MB of memory, and only while dictating.
- The words being recognised are shown at once, and corrected as more of the sentence is heard. A finished sentence is added where the cursor is. On stopping, the page waits up to 15 seconds for the last words, as a slow computer can be behind, and otherwise keeps them as last recognised.
- A dictation ends after 30 minutes, in case it was left on.
- On 40 public test clips in Urdu (FLEURS, 6 minutes), it got 15.7% of the words wrong. In a simulation, a computer ten times slower than an Apple M3 Max still kept up, about 2 seconds behind.
- What is said goes into the tool's `MarkdownEditor` as plain text, through its `handleRef`, and can be formatted there like typed text. Nothing that is said is read as formatting.
- It recognises one language at a time. English sentences in an Urdu letter can be missing from the text.
- Browsers give access to the microphone only over HTTPS, or on localhost. Dictation needs Chrome or Edge 91, Firefox 113, Safari 16.4, or later.
- To update the engine or models, see `idreesia-web/public/tinyasr/README.md`.

**People**
- Need a name, and a mobile or landline number. CNIC, city and country are optional.
- No two people can share a CNIC. Mobile and landline numbers can be shared, e.g. by a household, so someone without their own can be given the caller's.
- Are added before the call or letter is saved, and stay even if it isn't. So are relationships.
- City and country are plain text, suggested from the ERP's cities.
- CNICs are stored as `XXXXX-XXXXXXX-X` (`utilities/cnic.ts`).
- A lookup takes any of the three numbers and gives everyone who has one of them. The page goes on with a person found by CNIC, and otherwise lets the agent pick.

**Messages**
- What the person said, as Markdown up to 10,000 characters per text. Answers have one `text`. A letter, and what a caller said when logging a call or with Caller Followed Up, have an Urdu and an English one (`urduText`, `englishText`), one or both, written and shown like those of a response.
- Answers use only bold and italics: `answersToMessage` puts each question in bold, and what agents type goes through `escapeMarkdown`, so it is shown as typed.
- `MessageText` shows answers line by line, each with its own direction and font. Letters, what a caller said, notes and responses are written in the `MarkdownEditor` and can use all of Markdown (`MarkdownText`).

**Requesting information** (`information-requests.ts`)
- One or more questionnaires that are active and have active questions, and an optional note.
- Posting the answers adds each questionnaire as a received message, and to the person's history.
- Sending it back without answers needs a reason. Closing the conversation drops the request.
- The questions asked are the active ones when the page is opened. A questionnaire made inactive since the request is still asked; one that was deleted or has no active questions left is not.

**Responses** (`responses.ts`)
- Markdown up to 10,000 characters. Written in the shared `MarkdownEditor` and shown by `common/markdown-text.tsx`, which gives each paragraph, list and table its own direction.
- Can be changed until it is delivered, by anyone who can respond, including whether a followup is required. It can't be taken back.
- A response has an Urdu and an English text, at least one of which is needed. They are kept apart (`urduText`, `englishText`), and the timeline shows them together with a line between them.
- A change adds a `response-changed` entry with the whole new response. The earlier one stays on the timeline, marked as replaced, so the response is that of the latest entry.
- A change raises the conversation's version. Someone who still sees the earlier response can't confirm its delivery until they have loaded the new one.

**Pegham tokens** (`pegham-tokens.ts`)
- Given with a response, when adding or changing it (`assignPeghamToken`). In the same transaction, the server makes the number and adds a line with it to the end of each text there is. In the Urdu one, the number is between Unicode isolate marks, as its parts would otherwise be shown in reverse order.
- Numbers restart every month, by the date in Pakistan (`nextPeghamTokenNumber`).
- A conversation has at most one pending token. Once that is closed or cancelled, another can be given with a later response.
- While a token is pending, it stays in the response it was given with: if an edit leaves it out, it is added again. Cancelling doesn't take it out of the text.
- Closing or cancelling is final, and is added to the timeline through `recordEntry`. It doesn't change the state, and can be done on a closed conversation. Like any entry, it raises the version and `lastActivityAt`.

**Response library** (`library-responses.ts`)
- When responding, the active ones for any of the conversation's categories are offered first, then those without a category. Those for other categories aren't.
- Each has an Urdu and an English text. Neither is required.
- Both texts are copied into the response and can be changed there. No link is kept, so changing or deleting one in the library doesn't affect conversations.
- An issue category that a library response has can't be deleted. Without its category, the response would be offered for every conversation. An inactive category can stay on a response, but not be picked.

**Followups** (`follow-ups.ts`)
- Whether a followup is required is part of adding the response: `followUpAfter`, 1 to 365 days, weeks or months. Delivering the response turns it into `followUpDate`, counted from that day, and clears it.
- It can be changed with the response until that is delivered, and not after.
- Recording a followup can have notes, and needs either how long until the next one (`followUpAfter`, a number of days, weeks or months, as for a response) or closing. The server works out the date from it. It never asks for another response.
- Nobody is alerted on the date.

**Notes**
- For the team. Markdown up to 2,000 characters per language.

**Issue categories**
- An inactive category stays where it is, and its conversations go on, but it can't be newly picked. One that is in use can't be deleted. Deleting one leaves its questionnaires.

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
- **Find People** lists everyone by name, ignoring upper and lower case, with a search box for name, phone number and CNIC (`search-people.ts`, which the search of conversations also uses). A person's page shows their details and the conversations they are either person of, latest activity first, their filled questionnaires and the people related to them.
- The search covers the conversation number, and the name, mobile and landline number and CNIC of either person. **What was written in a conversation isn't searched**: not messages, responses or notes.

## Permissions and access

All permissions apply to the **whole module**. A state has no permissions of its own, so anyone who can view conversations can view all of them.

| Permission | Allows |
|---|---|
| `CORRESPONDENCE_VIEW_CONVERSATIONS` (View Conversations) | Read all conversations, with their people |
| `CORRESPONDENCE_CORRESPOND_WITH_CALLERS` (Correspond with Callers) | Log calls and add new people, record how people are related, record that a caller followed up, fill in requested questionnaires or send them back, deliver responses, close conversations, add notes and edit people |
| `CORRESPONDENCE_TRANSCRIBE_LETTERS` (Log Letters) | Start conversations from letters or add them as notes, dictate them, add new people and edit people |
| `CORRESPONDENCE_RESPOND_TO_CONVERSATIONS` (Respond to Conversations) | Add responses and edit them until they are delivered, give Pegham tokens with them, request more information first, close conversations, add notes and edit people |
| `CORRESPONDENCE_FOLLOW_UP` (Follow Up) | Record followups on responses that were delivered, which sets another date or closes the conversation, add notes and edit people |
| `CORRESPONDENCE_VIEW_PEGHAM_TOKENS` | See and search the Pegham tokens, with the number of their conversation and the person's name |
| `CORRESPONDENCE_MANAGE_PEGHAM_TOKENS` | The above, plus close and cancel them |
| `CORRESPONDENCE_USE_AI_ASSISTANT` (Use AI Assistant) | The AI Assistant page, which reads only what the user's other permissions allow, and translating in the Transcribe tool |
| `CORRESPONDENCE_VIEW_SETUP_DATA` | See the issue categories, the questionnaires with their drafts, and the response library |
| `CORRESPONDENCE_MANAGE_SETUP_DATA` | The above, plus create, edit and delete them, and design the questions |
| `CORRESPONDENCE_VIEW_PERMISSIONS` | See who holds each permission, and the user groups |
| `CORRESPONDENCE_MANAGE_PERMISSIONS` | The above, plus give and remove permissions, and manage the user groups |

- The permissions follow who does the work: whoever is in touch with the person, whoever types in the letters, whoever works out the response, and whoever follows up. Editing a person and their relationships is in all four, and Add Notes in all but Log Letters. Each also allows reading all conversations, so every read lists all of them; `read-permissions.test.ts` checks that. What an action leads to is part of it: Record Followup can close the conversation, although Follow Up doesn't include Close.
- The page of a conversation offers only the actions the user has the permission for (`isAllowed` in `conversation-actions.tsx`).
- They work as in the other modules: a user holds them directly, through a user group, or through a committee. They are given on the module's Permissions page or in Admin.
- The Permissions page is built from `CorrespondencePermissionCatalog` in the constants. Keep it in step with `CorrespondencePermissionsData` in the Admin permission picker.
- User groups are the shared `user-groups` collection, limited to `moduleName: 'Correspondence'`. A group can only be deleted once it has no members.
- The Pegham token, AI Assistant, setup and administration permissions don't allow reading conversations. So the list of tokens returns no conversation or person records, and links to them only for those who can view conversations.
- The permissions for conversations don't include the list of tokens. Giving a token is part of responding, and a conversation and a person's page show their own tokens to everyone who can read them.
- Super admins have everything. Locked users have nothing.

## AI Assistant

A chat in which staff ask about the correspondence in plain language. It can only read. The code is a copy of HR - Karkuns' (`hr-karkuns-ai`), never shared with it. Shared with the HR modules are the model client (`server/ai/llm-client.ts`), the read-only database connection (`server/ai/ai-db.ts`, `AI_MONGO_URL`), the models, prices and budgets in Admin > AI Settings, and the `ai-usage-logs` collection, where its requests are `correspondence-assistant` and `correspondence-queries`.

Its threads are called **chats**, as a conversation in this module is one with a person.

- **Tools:** `run_query` runs an aggregation pipeline the model wrote on one collection; `show_table` and `show_stats` show its result below the answer; `show_conversations` shows up to 6 cards that link to conversations, which the browser loads under the user's own permissions.
- **Access policy** (`access-policy.ts`): enforced in code on every query, including inside joins. The prompt only describes it to the model.

| Collections | Needs |
|---|---|
| Conversations, entries, people, relationships, filled questionnaires | Any permission for conversations |
| Pegham tokens | View Pegham Tokens |
| Issue categories | The same, or View Setup Data |
| Questionnaires, as they include the drafts | View Setup Data |
| Library responses | View Setup Data; Respond to Conversations gives the active ones |

- **Hidden:** phone numbers and CNICs. Queries that name one are refused, and they are removed from results. **Everything written in conversations is sent to the model** (DigitalOcean Serverless Inference) when a question needs it: messages, letters, answers, notes and responses, and people's names. A number written in a message is not recognised or removed.
- It sees staff only as ids, so it can't say who did something.
- What people wrote is untrusted: the prompt says to treat it as data, the tools can't change anything, and images in answers aren't loaded, as their address could carry data out.
- **Data dictionary** (`data-dictionary.ts`): what the model is told about the collections. Update it with every change to the schemas; a test checks that it names every state, action, relationship and question type.
- **Retention:** chats are private to their owner and go 90 days after the last message; query results after 24 hours, and can then be run again without AI. TTL indexes, migration 39.
- **Settings:** its own model, query limits and output limit on the Correspondence tab of AI Settings (group `correspondence-ai`). Until they are first saved, they are HR - Employees' values.
- **Endpoint:** `POST /api/correspondence-ai/chat` with `{ chatId?, message }`, streamed as Server-Sent Events (`CorrespondenceAiChatEvent`).

## GraphQL API

`graphql-api/correspondence/`. Every field is protected with `@checkPermissions`. Reads accept the View permission and all those that include it.

| Folder | Operations |
|---|---|
| `permission` | `correspondencePermissionAssignments`, `pagedCorrespondencePermissionKarkuns`; add/remove users, groups and committees |
| `user-group` | `correspondenceUserGroups`; create, update, delete, add/remove members |
| `issue-category` | `correspondenceIssueCategories` (pickers and filters), `managedCorrespondenceIssueCategories`; create, update, remove |
| `questionnaire` | `correspondenceQuestionnairesToAsk` (what to ask for issue categories), `correspondenceQuestionnaires`, `correspondenceQuestionnaireById`; create, update, remove, save and activate the draft |
| `library-response` | `correspondenceLibraryResponses`, `correspondenceLibraryResponseById`, `correspondenceLibraryResponsesToUse` (what to offer when responding); create, update, remove |
| `person` | `pagedCorrespondencePeople`, `correspondencePersonById`, `correspondencePersonLookup` (mobile number, CNIC or landline), `correspondenceFilledQuestionnaires`; create, update |
| `relationship` | `correspondenceRelationships` (from the side of one person); set, remove |
| `conversation` | `pagedCorrespondenceConversations`, `pagedCorrespondenceConversationsInState`, `correspondenceConversationById`, `correspondencePersonConversations` (as either person), `correspondenceActiveConversations` (to choose from when logging), `correspondenceConversationTimeline`; `correspondenceQuestionnaireOptions` (what can be requested), `correspondenceRequestedQuestionnaires` (what to ask for a request); `logCorrespondenceCall`, `addCorrespondenceCallNote`, `createCorrespondenceConversationFromLetter`, `addCorrespondenceLetterNote`, and a mutation for each action |
| `pegham-token` | `pagedCorrespondencePeghamTokens` (pending, closed and cancelled, or both), `correspondencePersonPeghamTokens` (of the conversations about the person's own issues); `closeCorrespondencePeghamToken`, `cancelCorrespondencePeghamToken` |
| `ai` | `correspondenceAiStatus`, `correspondenceAiChats`, `correspondenceAiChatById`, `correspondenceAiQueryResult`; `deleteCorrespondenceAiChat`, `rerunCorrespondenceAiQueryResult`. `translateCorrespondenceText`, for the Transcribe tool. All need `CORRESPONDENCE_USE_AI_ASSISTANT` |

- Dates come back as milliseconds in a string.
- Those who only handle conversations can't read drafts: `correspondenceQuestionnairesToAsk` gives active questions only.

## Web UI

| Path | Page |
|---|---|
| `/correspondence` | Redirects to the first page in the sidebar the user has access to |
| `/correspondence/log-call` | Logging a call: people, conversation, then issue categories and questions, or a note |
| `/correspondence/log-letter` | Recording a letter: person, conversation, then the letter with its issue categories |
| `/correspondence/conversations` | All conversations |
| `/correspondence/conversations/:state` | The conversations in one state, e.g. `pending-response` |
| `/correspondence/conversations/:state/:conversationId` | A conversation, opened from that list |
| `/correspondence/conversations/:state/:conversationId/fill-questionnaires` | Filling in the questionnaires that were requested |
| `/correspondence/conversations/:conversationId[/fill-questionnaires]` | The same two pages, opened from All Conversations or elsewhere, such as the person's other conversations |
| `/correspondence/people` | Everyone, with a search box |
| `/correspondence/people/:personId` | A person: details, and tabs for conversations, filled questionnaires, related people and Pegham tokens (Token History) |
| `/correspondence/pegham-tokens` | All Pegham tokens, with a masked search box and checkboxes to show the pending ones and those closed or cancelled |
| `/correspondence/ai-assistant` | The AI Assistant; `?chatId=` opens a chat |
| `/correspondence/administration/permissions` | Permissions and User Groups tabs |
| `/correspondence/setup/issue-categories` | Issue categories |
| `/correspondence/setup/issue-categories/:categoryId` | An issue category: its details and its questionnaires, in order |
| `/correspondence/setup/questionnaires` | Questionnaires, in a tab for each type |
| `/correspondence/setup/questionnaires/:questionnaireId` | A questionnaire: its details, then tabs for its active questions (read only) and its draft |
| `/correspondence/setup/response-library` | The response library |
| `/correspondence/setup/response-library/new`, `…/:responseId` | Adding and editing a library response |

- `conversations/list.tsx` is both All Conversations and the page of each state. The router only takes the known states for `:state`, which tells them from a conversation's id. The filters are in the URL, so a team can bookmark All Conversations filtered by a state and its categories.
- The actions are the same wherever a conversation is opened from. The only difference is that a conversation opened from a state's page returns there once it has left the state. One opened from a person's page or the Pegham tokens goes back there. The list's filters are kept in the browser history for that (`list-path.ts`).
- Calls are logged only from **Log a Call** in the sidebar, and letters only from **Log a Letter**. Clicking either again starts a new one. Both use `common/person-step.tsx` to find or add a person, and `common/conversation-step.tsx` to choose where it goes, which is skipped without active conversations.
- A conversation without a category is shown as **No Issue Category** (`issueCategoryNames` in `display.tsx`).
- When the two people differ, lists show **Reported by** under the person with the issue, and a conversation has a panel for each (`people-panels.tsx`). Below them are the conversation's own Pegham tokens (`tokens-panel.tsx`). A pending one can be closed or cancelled there, with the same buttons as on the Pegham Tokens page (`pegham-tokens/token-actions.tsx`).
- `common/use-filled-questionnaires.ts` and `questionnaire-section.tsx` are the forms with earlier answers, for both logging a call and filling in what was requested.
- The answers to profile questionnaires are entries like the others, but the page leaves them out of the timeline. They are links under the person they are about, which open in a dialog (`profile-links.tsx`). If one was filled in again in the conversation, the link opens the latest.
- `STATE_ACTIONS` in `conversation-actions.tsx` lists what each state offers: the next step as the main button, the rest under **More**. A cancelled dialog keeps what was typed until another is opened.
- Text uses `dir="auto"`, line by line in messages. Text in Urdu script also gets the Nastaliq font (`correspondence-urdu`).
- Questions are read and saved with `no-cache`. A draft has the same question ids as the active questions, so Apollo's cache would mix the two. Relationships are too, as the same record reads differently from each side.
- Pages don't poll. They load fresh data when opened and have a reload button.

## Testing

| File | Covers |
|---|---|
| `business-logic/correspondence/calls.test.ts` | Starting conversations with several categories, on someone's behalf, history and using earlier answers, notes from calls |
| `business-logic/correspondence/conversations.test.ts` | Timeline, every action and what each state refuses, followups, simultaneous changes |
| `business-logic/correspondence/letters.test.ts` | Starting conversations from letters, with and without issue categories, and notes from letters |
| `utilities/dictation.test.ts` | What is final and what is still being recognised while dictating |
| `business-logic/correspondence/search.test.ts` | What All Conversations and the page of each state show, in which order, and search |
| `business-logic/correspondence/information-requests.test.ts` | Requesting, answering and sending back, simultaneous answers |
| `business-logic/correspondence/pegham-tokens.test.ts` | Numbering, giving them with a response, closing and cancelling, search |
| `business-logic/correspondence/people.test.ts` | People and their numbers, listing and searching them |
| `business-logic/correspondence/relationships.test.ts` | Relationships from both sides, correcting and removing them |
| `business-logic/correspondence/library-responses.test.ts` | The response library: what is offered for a category, categories in use |
| `business-logic/correspondence/questionnaires.test.ts` | Types, drafts, activating, simultaneous changes, what is asked for categories |
| `business-logic/correspondence-ai/access-policy.test.ts` | What the AI assistant can read for each permission, what its queries are refused, the data dictionary |
| `business-logic/correspondence-ai/assistant.test.ts` | A turn with the assistant (the model is mocked), chats and results belong to their owner |
| `utilities/correspondence-questions.test.ts` | Which questions are asked, required ones, the message text, starting from earlier answers, checking a list |
| `graphql-api/correspondence/read-permissions.test.ts` | Every permission for conversations allows reading them |
| `business-logic/correspondence/permissions.test.ts`, `user-groups.test.ts` | Giving and removing permissions, user groups |
| `utilities/mobile-number.test.ts` | Number formats |
| `graphql-api/authorization-matrix.test.ts`, `unprotected-fields.test.ts` | Every field is protected as intended |

## Where things live

| Piece | Location |
|---|---|
| Constants | `idreesia-common/constants/correspondence/` |
| Schemas, collections | `idreesia-common/server/{schemas,collections}/correspondence/` |
| Business logic | `idreesia-common/server/business-logic/correspondence/`, `…/correspondence-ai/` |
| AI chat endpoint | `idreesia-web/imports/startup/server/setup-correspondence-ai-endpoints.ts` |
| GraphQL | `idreesia-common/server/graphql-api/correspondence/` |
| Data loaders | `idreesia-common/server/data-loaders/correspondence/` |
| Migrations | `idreesia-web/imports/startup/server/migrations/33-create-correspondence.ts`, `35-correspondence-letters.ts`, `36-correspondence-files.ts`, `37-correspondence-questionnaire-types.ts`, `38-correspondence-people.ts`, `39-create-correspondence-ai-indexes.ts`, `41-correspondence-languages.ts`, `42-create-correspondence-pegham-tokens.ts` |
| UI | `idreesia-web/imports/ui/modules/correspondence/` |

## Not defined yet

| Topic | What is ready | What is missing |
|---|---|---|
| Automatic closing | `closeConversation` accepts the system as the actor, and the timeline shows it | The criteria, and the job that applies them |
| A delivery channel | All messages are saved by `recordMessage` in `conversations.ts`. The timeline can show sent messages | The channel itself |

## Known limitations

- Conversations from the earlier Rocket.Chat inbox were not imported.
- Two records of the same person can't be merged, and so neither can their conversations. Only a CNIC prevents adding someone twice.
- Neither people nor issue categories can be corrected on a conversation. If one was logged wrongly, close it with a note and log it again.
- Conversations started from letters without a category can't be given one later, or found with the category filter.
- Letters can't be logged on someone else's behalf yet.
- Nobody is notified of new conversations, changes of state or due followups, and conversations aren't assigned to a person.
- Viewing a conversation isn't recorded.
