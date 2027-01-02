import { type AiAccess, readableCollections } from './access-policy';

/**
 * What the assistant knows about the Correspondence data, one entry per collection in
 * the access policy. The system prompt includes only the entries the user may read.
 *
 * Keep in step with server/schemas/correspondence and constants/correspondence.
 * access-policy.test.ts checks that every collection in the policy has an entry, and
 * that the states, actions and relationships are all named here.
 */

export const DATA_DICTIONARY_INTRO = `All ids are strings (e.g. "SC8XRzAD6KMfLaA6z"), not ObjectIds. Dates are BSON dates, written in queries as {"$date": "2026-01-01T00:00:00Z"}; "$$NOW" is the current time. createdBy, updatedBy and answeredBy are ids of staff whose names can't be looked up. Join with $lookup on the _id of the other collection.`;

export const DATA_DICTIONARY: Record<string, string> = {
  'correspondence-conversations': `## correspondence-conversations
One matter a person called or wrote about.
- conversationNumber: "COR-<year>-<number>", how users refer to it.
- personWithIssueId → correspondence-people._id: whose issue it is. personReportingId → correspondence-people._id: who got in touch. They are the same when someone reports their own issue.
- issueCategoryIds: [→ correspondence-issue-categories._id]. Empty for some that started from a letter ("No Issue Category"). Use $unwind to count per category; one conversation then counts in each of its categories.
- state, what it waits for: pending-response (a team works out the response) | information-requested (someone gets more details from the person) | response-available (the person is to be told the response) | pending-followup (someone contacts the person again on followUpDate) | closed (final). Every state but closed is active.
- stateSince: when it got into that state, so how long it has waited. startedAt. lastActivityAt. closedAt: only when closed.
- callerFollowedUpAt: set when the person got in touch again while it waits in the current state.
- followUpAfter: { count, unit: day | week | month }: a followup is required that long after the response is delivered; only until it is delivered. followUpDate: only in pending-followup; overdue when it is before now.
- informationRequest: { questionnaires: [{ _id, name }], urduNote, englishNote }: only in information-requested.`,

  'correspondence-entries': `## correspondence-entries
Everything in a conversation, in order. Sort by sequence.
- conversationId → correspondence-conversations._id, sequence (1, 2, …), createdAt.
- kind: message | action. actorType: user | system.
- Messages are what the person said: text (answers; Markdown, Urdu or English), or urduText and englishText (a letter or what a caller said, in each language, one or both), messageDate, direction (received). When it holds the answers to a questionnaire: details.questionnaireName, details.questionnaireType (profile | issue), details.aboutPersonName (only if about the person who reported it), details.answeredAt (only if earlier answers were used again).
- Actions have actionType: started | closed | caller-followed-up | notes-added | information-requested | information-provided | information-not-provided | response-added | response-changed | response-delivered | follow-up-done | token-closed | token-cancelled.
  - urduText and englishText: the response in each language (Markdown), one or both, on actions only for response-added and response-changed. The latest of those is the response; earlier ones were replaced before it was delivered. urduNote and englishNote (Markdown, one or both): notes for the team, or what was said in a call or letter that was added as a note.
  - details.fromState and details.toState: when the action changed the state. Use them to work out how long steps took.
  - details.source on started, and on the message with the letter's text: letter; missing means a call. On notes-added: call | letter (with details.personReportingName), missing for the team's own notes.
  - details.categoryNames on started. details.questionnaireNames on the information- actions. details.followUpDate, details.followUpAfter where one was set. details.tokenNumber: the Pegham token, on token-closed and token-cancelled, and on the response it was given with.
- Texts can be long: return them only for the conversations you need to read, not for counting.`,

  'correspondence-pegham-tokens': `## correspondence-pegham-tokens
Pegham tokens: numbers given to people with a response. A conversation has at most one pending.
- tokenNumber: "<year>-<month>-<number>", e.g. "2027-01-0001", how users refer to it.
- conversationId → correspondence-conversations._id. personId → correspondence-people._id: the person with the issue.
- status: pending | closed | cancelled, apart from the state of the conversation. createdAt: when it was given. endedAt: when it was closed or cancelled. endedBy: the id of a member of staff.`,

  'correspondence-people': `## correspondence-people
Everyone who got in touch or had an issue. Not the karkuns or employees of other modules.
- name, city, country (free text; compare ignoring case). Two people can share a name: group and join by _id.
- createdAt: when they were added. Phone numbers and CNICs are hidden.`,

  'correspondence-relationships': `## correspondence-relationships
How two people are related, one record for a pair.
- personId and relatedPersonId → correspondence-people._id. relationship: what personId is to relatedPersonId (parent | child | spouse | sibling | grandparent | grandchild | uncle-aunt | nephew-niece | cousin | in-law | friend | neighbour | colleague | other). description: only for other.
- Look for a person in both fields. From the other side, parent reads as child, grandparent as grandchild, uncle-aunt as nephew-niece, and the reverse; the others read the same.`,

  'correspondence-filled-questionnaires': `## correspondence-filled-questionnaires
Each time a questionnaire was answered about a person. The latest has the greatest answeredAt.
- personId → correspondence-people._id (who the answers are about), questionnaireId, questionnaireName, conversationId, answeredAt.
- text: the questions and answers in Markdown; read this. answers: [{ questionId, type, value }], where value can be the id of an option.`,

  'correspondence-issue-categories': `## correspondence-issue-categories
- name, description, isActive (an inactive one can't be picked for new conversations).
- questionnaireIds: the issue questionnaires asked for it, in order. ownIssueProfileId, personWithIssueProfileId, personReportingProfileId: the profile questionnaires asked (→ correspondence-questionnaires._id).`,

  'correspondence-questionnaires': `## correspondence-questionnaires
- type: profile (about the person) | issue, name, description, isActive.
- activeQuestions: what is asked now. draftQuestions: the draft, not asked yet. Each is [{ _id, text, helpText, type: yes-no | choice | multiple-choice | duration | text, isRequired, options: [{ _id, label }], parentId, askWhen }]; a question with a parentId is a follow-up, asked when the parent's answer is one of askWhen.`,

  'correspondence-library-responses': `## correspondence-library-responses
Ready-made responses to start from when responding.
- name, urduText and englishText (the same response in each language, Markdown; either can be empty), issueCategoryId → correspondence-issue-categories._id (missing = for every category), isActive.`,
};

/** The dictionary for one user's prompt. */
export function dataDictionaryFor(access: AiAccess) {
  const readable = readableCollections(access);
  if (readable.length === 0) return '';
  return [DATA_DICTIONARY_INTRO, ...readable.map(c => DATA_DICTIONARY[c])].join('\n\n');
}
