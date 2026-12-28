import { default as paths } from '../submodule-paths';

/** Kept in the browser's history while a conversation is open, to return to the same page of its list. */
export interface ListState {
  listSearch?: string;
}

/** The list a conversation was opened from, with its filters: all, or those in one state. */
export const pathToList = (state: string | undefined, historyState: unknown) =>
  `${state ? paths.statePath(state) : paths.conversationsPath}${(historyState as ListState | undefined)?.listSearch ?? ''}`;
