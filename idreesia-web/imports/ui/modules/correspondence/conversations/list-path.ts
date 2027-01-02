import { default as paths } from '../submodule-paths';

/** Kept in the browser's history while a record is open, to return to where it was opened. */
export interface ListState {
  /** The page and filters of the list. */
  listSearch?: string;
  /** The person whose page a conversation was opened from. */
  personId?: string;
  /** It was opened from the Pegham tokens. */
  isFromPeghamTokens?: boolean;
}

/** Where a conversation was opened from: a person, the Pegham tokens, all conversations, or those in one state. */
export const pathToList = (state: string | undefined, historyState: unknown) => {
  const { listSearch = '', personId, isFromPeghamTokens } = (historyState ?? {}) as ListState;
  if (isFromPeghamTokens) {
    return { pathname: paths.peghamTokensPath, search: listSearch, state: undefined };
  }
  return personId
    ? { pathname: paths.personPath(personId), search: '', state: { listSearch } }
    : {
        pathname: state ? paths.statePath(state) : paths.conversationsPath,
        search: listSearch,
        state: undefined,
      };
};
