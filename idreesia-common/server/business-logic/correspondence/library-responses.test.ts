import { beforeEach, describe, expect, it } from 'vitest';

import {
  createIssueCategory,
  createLibraryResponse,
  getLibraryResponse,
  listLibraryResponsesToUse,
  removeIssueCategory,
  removeLibraryResponse,
  updateIssueCategory,
  updateLibraryResponse,
  type LibraryResponseValues,
} from './index';

const ali = { _id: 'ali' };
const code = (value: string) => ({ extensions: { code: value } });

let cards: string;
let donations: string;

const newCategory = async (name: string) =>
  (await createIssueCategory({ name, isActive: true }, ali))._id as string;
const add = async (name: string, values: Partial<LibraryResponseValues> = {}) =>
  (await createLibraryResponse({ name, urduText: `**${name}**`, isActive: true, ...values }, ali))
    ._id as string;
const offered = async (...issueCategoryIds: string[]) =>
  (await listLibraryResponsesToUse(issueCategoryIds)).map(response => response.name);

beforeEach(async () => {
  cards = await newCategory('Cards');
  donations = await newCategory('Donations');
});

describe('a library response', () => {
  it('needs a name of its own, but no text', async () => {
    const _id = await add('Ready');
    await expect(add(' ready ')).rejects.toMatchObject(code('CONFLICT'));
    const empty = await add('Empty', { urduText: ' ', englishText: null });
    expect(await getLibraryResponse(empty)).toMatchObject({ urduText: '', englishText: '' });
    await expect(add('Long', { englishText: 'a'.repeat(10001) })).rejects.toThrow(/English.*too long/);
    await expect(add('Other', { issueCategoryId: 'gone' })).rejects.toMatchObject(
      code('BAD_USER_INPUT')
    );
    await removeLibraryResponse(_id, ali);
    await expect(getLibraryResponse(_id)).rejects.toMatchObject(code('NOT_FOUND'));
  });

  it('is offered for its category first, then for every category, while active', async () => {
    await add('Anyone');
    await add('Ready', { issueCategoryId: cards });
    await add('Thanks', { issueCategoryId: donations });
    await add('Old', { isActive: false });
    expect(await offered(cards)).toEqual(['Ready', 'Anyone']);
    expect(await offered(donations)).toEqual(['Thanks', 'Anyone']);
    expect(await offered(cards, donations)).toEqual(['Ready', 'Thanks', 'Anyone']);
    // A conversation started from a letter has no category.
    expect(await offered()).toEqual(['Anyone']);
  });

  it('can get, keep and lose its category', async () => {
    const _id = await add('Ready');
    const update = (issueCategoryId: string | null) =>
      updateLibraryResponse(
        _id,
        { name: 'Ready', urduText: 'آئیں', englishText: 'Come *in*', isActive: true, issueCategoryId },
        ali
      );
    expect(await update(cards)).toMatchObject({
      issueCategoryId: cards,
      urduText: 'آئیں',
      englishText: 'Come *in*',
    });
    for (const [id, name] of [
      [cards, 'Cards'],
      [donations, 'Donations'],
    ]) {
      await updateIssueCategory(id, { name, isActive: false }, ali);
    }
    expect(await update(cards)).toMatchObject({ issueCategoryId: cards });
    await expect(update(donations)).rejects.toThrow(/inactive/);
    // A category in use can't be deleted.
    await expect(removeIssueCategory(cards, ali)).rejects.toMatchObject(code('CONFLICT'));
    expect((await update(null)).issueCategoryId).toBeUndefined();
    await expect(removeIssueCategory(cards, ali)).resolves.toBe(true);
  });
});
