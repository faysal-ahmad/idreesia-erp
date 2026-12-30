import { describe, expect, it } from 'vitest';

import { findMentions } from './mentions';

const people = [
  { userId: 'u1', username: 'ali' },
  { userId: 'u2', username: 'Bilal.k' },
  { userId: 'u3', username: null },
];
const mentions = (text: string, author = 'u9') => findMentions(text, people, author);

describe('findMentions', () => {
  it('finds user names in any case, once each', () => {
    expect(mentions('@ALI and @bilal.k, again @ali')).toEqual(['u1', 'u2']);
  });

  it('allows punctuation after a name', () => {
    expect(mentions('Thanks @ali. (@bilal.k)')).toEqual(['u1', 'u2']);
    expect(mentions('علی @ali، شکریہ')).toEqual(['u1']);
  });

  it('ignores email addresses, code, unknown names and the author', () => {
    expect(mentions('x@ali.com me@ali')).toEqual([]);
    expect(mentions('`@ali` ```\n@bilal.k\n```')).toEqual([]);
    expect(mentions('@nobody @alimentary @here')).toEqual([]);
    expect(mentions('@ali', 'u1')).toEqual([]);
  });

  it('@all is everyone but the author, with or without a user name', () => {
    expect(mentions('@all please read', 'u1')).toEqual(['u2', 'u3']);
    expect(mentions('@All.')).toEqual(['u1', 'u2', 'u3']);
  });
});
