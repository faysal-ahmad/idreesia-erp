import {
  ConversationActionType,
  ConversationEntryKind,
  PeghamTokenStatus,
  type PeghamTokenStatusValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondencePeghamTokens,
  type CorrespondencePeghamTokenDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import {
  getConversation,
  namesOfUsers,
  recordEntry,
  type Conversation,
  type TextsInput,
} from './conversations';
import { correspondenceError, toPage, type ActingUser, type PageInput } from './internal';
import { nextPeghamTokenNumber } from './numbering';

/*
 * Pegham tokens: numbers given to people with a response. One belongs to a conversation
 * and to the person with the issue. It is pending until someone closes or cancels it,
 * which is final and has no effect on the state of the conversation. So that can also be
 * done once the conversation is closed.
 *
 * A conversation has at most one pending token.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

// Keep the number in order within Urdu text, where its parts would otherwise be shown
// from right to left.
const ISOLATE = '\u2066';
const END_ISOLATE = '\u2069';

export const findPendingToken = async (conversationId: string) =>
  CorrespondencePeghamTokens.findOneAsync({
    conversationId: { $eq: conversationId },
    status: PeghamTokenStatus.PENDING,
  });

/** Gives the conversation a token and returns its number. Runs in the caller's transaction. */
export async function assignToken(conversation: Conversation, user: ActingUser): Promise<string> {
  const pending = await findPendingToken(conversation._id);
  if (pending) {
    throw correspondenceError(
      'CONFLICT',
      `This conversation already has the Pegham token ${pending.tokenNumber}.`
    );
  }
  const now = new Date();
  const tokenNumber = await nextPeghamTokenNumber(now);
  await CorrespondencePeghamTokens.insertAsync({
    tokenNumber,
    conversationId: conversation._id,
    personId: conversation.personWithIssueId,
    status: PeghamTokenStatus.PENDING,
    createdAt: now,
    createdBy: user._id,
    updatedAt: now,
    updatedBy: user._id,
  });
  return tokenNumber;
}

/** Adds the token to the end of each text there is, unless the text already has it. */
export function addTokenToTexts({ urduText, englishText }: TextsInput, tokenNumber: string) {
  const isolated = `${ISOLATE}${tokenNumber}${END_ISOLATE}`;
  const add = (text: string, line: string) =>
    text.includes(tokenNumber) ? text : `${text}\n\n${line}`;
  return {
    ...(urduText ? { urduText: add(urduText, `آپ کا پیغام ٹوکن ${isolated} ہے۔`) } : {}),
    ...(englishText
      ? { englishText: add(englishText, `Your Pegham token is ${tokenNumber}.`) }
      : {}),
  };
}

/** Ends a pending token, and adds that to the timeline of its conversation. */
const endToken = async (
  _id: string,
  status: Exclude<PeghamTokenStatusValue, typeof PeghamTokenStatus.PENDING>,
  user: ActingUser
) =>
  runInTransaction(async () => {
    const token = await CorrespondencePeghamTokens.findOneAsync({ _id: { $eq: _id } });
    if (!token) throw correspondenceError('NOT_FOUND', 'That Pegham token was not found.');
    const now = new Date();
    const updated = await CorrespondencePeghamTokens.updateAsync(
      { _id: token._id, status: PeghamTokenStatus.PENDING },
      { $set: { status, endedAt: now, endedBy: user._id, updatedAt: now, updatedBy: user._id } }
    );
    if (!updated) {
      throw correspondenceError(
        'CONFLICT',
        `The Pegham token ${token.tokenNumber} has already been ${token.status}.`
      );
    }
    await recordEntry(
      await getConversation(token.conversationId),
      {
        kind: ConversationEntryKind.ACTION,
        actionType:
          status === PeghamTokenStatus.CLOSED
            ? ConversationActionType.TOKEN_CLOSED
            : ConversationActionType.TOKEN_CANCELLED,
        details: { tokenNumber: token.tokenNumber },
      },
      { type: 'user', user }
    );
  });

export const closeToken = async (_id: string, user: ActingUser) =>
  endToken(_id, PeghamTokenStatus.CLOSED, user);

export const cancelToken = async (_id: string, user: ActingUser) =>
  endToken(_id, PeghamTokenStatus.CANCELLED, user);

/** With the names of who gave each token and who ended it. */
const withNames = async (tokens: CorrespondencePeghamTokenDocument[]) => {
  const names = await namesOfUsers(
    tokens.flatMap(token => [token.createdBy, token.endedBy]).filter(id => id !== undefined)
  );
  const nameOf = (userId?: string) => (userId ? names.get(userId) : undefined);
  return tokens.map(token => ({
    ...token,
    createdByName: nameOf(token.createdBy),
    endedByName: nameOf(token.endedBy),
  }));
};

/** Every token of the conversations about a person's own issues, latest first. */
export const listPersonTokens = async (personId: string) =>
  withNames(
    await CorrespondencePeghamTokens.find(
      { personId: { $eq: personId } },
      { sort: { createdAt: -1, _id: 1 } }
    ).fetchAsync()
  );

/** The tokens that are pending, those that were closed or cancelled, or both. Latest first. */
export async function searchTokens({
  showPending,
  showEnded,
  searchText,
  ...page
}: PageInput & { showPending: boolean; showEnded: boolean; searchText?: string | null }) {
  // A number copied from a response can have the marks around it.
  const text = searchText?.replace(/[\s\u200E\u200F\u2066-\u2069]/g, '');
  const selector = {
    status: {
      $in: [
        ...(showPending ? [PeghamTokenStatus.PENDING] : []),
        ...(showEnded ? [PeghamTokenStatus.CLOSED, PeghamTokenStatus.CANCELLED] : []),
      ],
    },
    ...(text ? { tokenNumber: { $regex: escapeRegExp(text) } } : {}),
  };
  const { skip, limit } = toPage(page);
  const [tokens, totalResults] = await Promise.all([
    CorrespondencePeghamTokens.find(selector, {
      sort: { createdAt: -1, _id: 1 },
      skip,
      limit,
    }).fetchAsync(),
    CorrespondencePeghamTokens.find(selector).countAsync(),
  ]);
  return { data: await withNames(tokens), totalResults };
}
