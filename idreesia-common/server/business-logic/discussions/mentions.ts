import { DISCUSSION_MENTION_ALL } from 'meteor/idreesia-common/constants/discussions';

import type { DiscussionParticipant } from './internal';

// "@name" at the start or after something that can't be part of a name or an
// email address. User names are letters, digits, '.', '-' and '_'.
const MENTION = /(^|[^A-Za-z0-9._@-])@([A-Za-z0-9._-]+)/g;

// Code is shown as it is written, so nothing in it is a mention.
const CODE = /```[\s\S]*?```|`[^`\n]*`/g;

/**
 * The participants a text mentions, the author left out: by user name (in any
 * case), or everyone with @all.
 */
export const findMentions = (
  text: string,
  participants: DiscussionParticipant[],
  authorId: string
): string[] => {
  const others = participants.filter(({ userId }) => userId !== authorId);
  const byUsername = new Map(
    others.flatMap(({ userId, username }) =>
      username ? [[username.toLowerCase(), userId] as const] : []
    )
  );

  const mentioned = new Set<string>();
  for (const [, , typed] of text.replace(CODE, ' ').matchAll(MENTION)) {
    const name = typed.toLowerCase();
    // "@ali." ends a sentence, unless there is someone called "ali.".
    const userId = byUsername.get(name) ?? byUsername.get(name.replace(/[.-]+$/, ''));
    if (userId) mentioned.add(userId);
    else if (name.replace(/[.-]+$/, '') === DISCUSSION_MENTION_ALL) {
      others.forEach(other => mentioned.add(other.userId));
    }
  }
  return [...mentioned];
};
