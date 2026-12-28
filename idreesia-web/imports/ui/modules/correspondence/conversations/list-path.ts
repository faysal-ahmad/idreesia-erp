import { default as paths } from '../submodule-paths';

/** Kept in the browser's history while a conversation is open, to return to the same page of its list. */
export interface ListState {
  listSearch?: string;
}

/** The list a conversation was opened from, with its filters. */
export const pathToList = (inboxId: string | undefined, state: unknown) =>
  `${inboxId ? paths.inboxPath(inboxId) : paths.conversationsPath}${(state as ListState | undefined)?.listSearch ?? ''}`;
