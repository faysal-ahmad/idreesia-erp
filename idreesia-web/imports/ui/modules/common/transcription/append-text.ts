/** Adds a text below the one that is there, if any, as a new paragraph. */
const appendText = (current: string | null | undefined, added: string) =>
  current?.trim() ? `${current.trimEnd()}\n\n${added}` : added;

export default appendText;
