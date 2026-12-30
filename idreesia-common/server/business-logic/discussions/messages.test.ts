import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Committees from 'meteor/idreesia-common/server/collections/admin/committees';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import Notifications from 'meteor/idreesia-common/server/collections/common/notifications';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { DiscussionMessages } from 'meteor/idreesia-common/server/collections/discussions';
import {
  deleteFiles,
  getFile,
  putFile,
} from 'meteor/idreesia-common/server/file-storage';

import {
  countUnreadDiscussionMessages,
  deleteDiscussionMessage,
  discussionsModule,
  editDiscussionMessage,
  getDiscussionFile,
  getDiscussionThreadMessages,
  getOlderDiscussionMessages,
  getPinnedDiscussionMessages,
  getStarredDiscussionMessages,
  markDiscussionRead,
  reactToDiscussionMessage,
  searchDiscussionMessages,
  sendDiscussionMessage,
  setDiscussionMessagePinned,
  setDiscussionMessageStarred,
  syncDiscussionMessages,
  uploadDiscussionFile,
} from './index';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const ali = { _id: 'u1' };
const bilal = { _id: 'u2' };
const options = { fileUrl: (id: string, name: string) => `/files/${id}/${name}` };
const participants = [
  { userId: 'u1', username: 'ali' },
  { userId: 'u2', username: 'bilal' },
];

let ws: string;
let other: string;

const rejectsWith = (promise: Promise<unknown>, code: string) =>
  expect(promise).rejects.toMatchObject({ extensions: { code } });
const sync = (since?: string, actor = ali) =>
  syncDiscussionMessages(ws, actor, { ...options, since });
const texts = (messages: Array<{ text: string }>) => messages.map(m => m.text);
const stored = (id: string) => DiscussionMessages.findOneAsync(id);

beforeEach(async () => {
  vi.clearAllMocks();
  await Users.insertAsync({ _id: 'u1', username: 'ali', personId: 'p1', profile: { name: 'Ali' } } as any);
  await Users.insertAsync({ _id: 'u2', username: 'bilal', personId: 'p2' } as any);
  await People.insertAsync({ _id: 'p2', sharedData: { name: 'Bilal Khan', imageKey: 'k' } } as any);
  const create = async (name: string) =>
    (await discussionsModule.createWorkspace({ name, createdBy: 'u1' })).workspaceId;
  ws = await create('One');
  other = await create('Other');
  await Committees.insertAsync({ _id: 'c1', name: 'C', discussionsWorkspaceId: ws } as any);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('sending and syncing', () => {
  it('shows a message with its sender, seen by each user', async () => {
    const id = await sendDiscussionMessage(ws, bilal, '  hello  ');
    const [mine] = (await sync(undefined, bilal)).messages;
    expect(mine).toMatchObject({
      _id: id,
      text: 'hello',
      senderId: 'u2',
      senderName: 'Bilal Khan',
      senderImageUrl: 'https://storage.test/public',
      isOwn: true,
      isSystem: false,
      threadReplyCount: 0,
    });
    expect((await sync()).messages[0].isOwn).toBe(false);
  });

  it('refuses empty and too long messages, and unknown workspaces', async () => {
    await rejectsWith(sendDiscussionMessage(ws, ali, '  '), 'BAD_USER_INPUT');
    await rejectsWith(sendDiscussionMessage(ws, ali, 'x'.repeat(5001)), 'BAD_USER_INPUT');
    await rejectsWith(sendDiscussionMessage('nope', ali, 'x'), 'NOT_FOUND');
    await rejectsWith(sync('not a time'), 'BAD_USER_INPUT');
  });

  it('syncs what changed since: new, edited, reacted, pinned, starred and deleted', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-01T12:00:00Z'));
    const ids: string[] = [];
    for (const text of ['same', 'edit', 'react', 'pin', 'star', 'delete']) {
      ids.push(await sendDiscussionMessage(ws, ali, text));
    }
    vi.setSystemTime(new Date('2026-06-01T12:05:00Z'));
    const { syncedAt } = await sync();
    // A little before "now", for changes committed after their own time.
    expect(syncedAt).toBe('2026-06-01T12:04:30.000Z');
    expect((await sync(syncedAt)).messages).toEqual([]);

    await editDiscussionMessage(ws, ali, ids[1], 'edited');
    await reactToDiscussionMessage(ws, ali, ids[2], '👍', true);
    await setDiscussionMessagePinned(ws, ali, ids[3], true);
    await setDiscussionMessageStarred(ws, ali, ids[4], true);
    await deleteDiscussionMessage(ws, ali, ids[5]);
    await sendDiscussionMessage(other, ali, 'elsewhere');

    const changes = await sync(syncedAt);
    expect(changes.deletedIds).toEqual([ids[5]]);
    expect(texts(changes.messages).sort()).toEqual(
      ['A message was pinned', 'edited', 'pin', 'react', 'star'].sort()
    );
    expect(changes.messages.find(m => m._id === ids[1])!.editedAt).toBeTruthy();
    expect(texts((await sync()).messages)).not.toContain('delete');
  });

  it('pages back through history', async () => {
    const start = new Date('2026-01-01T00:00:00Z').getTime();
    await DiscussionMessages.rawCollection().insertMany(
      Array.from({ length: 150 }, (_, i) => ({
        _id: `m${i}`,
        workspaceId: ws,
        authorId: 'u1',
        text: `${i}`,
        createdAt: new Date(start + i * 1000),
        updatedAt: new Date(start + i * 1000),
      })) as any
    );
    const latest = await sync();
    expect(latest.messages).toHaveLength(100);
    expect(latest.hasOlder).toBe(true);
    expect(latest.messages[0].text).toBe('50');
    const older = await getOlderDiscussionMessages(ws, ali, {
      ...options,
      before: latest.messages[0].sentAt,
    });
    expect(older.hasMore).toBe(false);
    expect(older.messages.map(m => m.text)).toEqual(
      Array.from({ length: 50 }, (_, i) => `${i}`)
    );
  });
});

describe('isolation and ownership', () => {
  it('a message id only works in its own workspace', async () => {
    const id = await sendDiscussionMessage(other, ali, 'secret');
    await rejectsWith(getDiscussionThreadMessages(ws, ali, id, options), 'NOT_FOUND');
    await rejectsWith(editDiscussionMessage(ws, ali, id, 'x'), 'NOT_FOUND');
    await rejectsWith(deleteDiscussionMessage(ws, ali, id), 'NOT_FOUND');
    await rejectsWith(reactToDiscussionMessage(ws, ali, id, '👍', true), 'NOT_FOUND');
    await rejectsWith(setDiscussionMessagePinned(ws, ali, id, true), 'NOT_FOUND');
    await rejectsWith(setDiscussionMessageStarred(ws, ali, id, true), 'NOT_FOUND');
    await rejectsWith(sendDiscussionMessage(ws, ali, 'x', { threadId: id }), 'NOT_FOUND');
    expect((await stored(id))?.text).toBe('secret');
  });

  it('only the author edits or deletes a message', async () => {
    const id = await sendDiscussionMessage(ws, ali, 'mine');
    await rejectsWith(editDiscussionMessage(ws, bilal, id, 'x'), 'FORBIDDEN');
    await rejectsWith(deleteDiscussionMessage(ws, bilal, id), 'FORBIDDEN');
  });

  it('a deleted message is emptied and can no longer be used', async () => {
    const id = await sendDiscussionMessage(ws, ali, 'gone');
    await deleteDiscussionMessage(ws, ali, id);
    expect(await stored(id)).toMatchObject({ deletedBy: 'u1' });
    expect(await stored(id)).not.toHaveProperty('text');
    await rejectsWith(editDiscussionMessage(ws, ali, id, 'x'), 'NOT_FOUND');
    await rejectsWith(deleteDiscussionMessage(ws, ali, id), 'NOT_FOUND');
  });
});

describe('threads', () => {
  it('counts simultaneous replies correctly', async () => {
    const parent = await sendDiscussionMessage(ws, ali, 'question');
    await Promise.all(
      Array.from({ length: 8 }, (_, i) =>
        sendDiscussionMessage(ws, i % 2 ? ali : bilal, `r${i}`, { threadId: parent })
      )
    );
    const [first, ...replies] = await getDiscussionThreadMessages(ws, ali, parent, options);
    expect(first).toMatchObject({ _id: parent, threadReplyCount: 8 });
    expect(first.threadLastReplyAt).toBeTruthy();
    expect(replies).toHaveLength(8);
    expect(replies.every(r => r.threadId === parent)).toBe(true);
  });

  it('keeps the count in step when replies are deleted', async () => {
    const parent = await sendDiscussionMessage(ws, ali, 'question');
    const one = await sendDiscussionMessage(ws, ali, 'one', { threadId: parent });
    const two = await sendDiscussionMessage(ws, ali, 'two', { threadId: parent });
    await deleteDiscussionMessage(ws, ali, two);
    expect(await stored(parent)).toMatchObject({
      replyCount: 1,
      lastReplyAt: (await stored(one))!.createdAt,
    });
    await deleteDiscussionMessage(ws, ali, one);
    expect((await stored(parent))?.replyCount).toBe(0);
    expect(await stored(parent)).not.toHaveProperty('lastReplyAt');
  });

  it('keeps the replies as ordinary messages when the parent is deleted', async () => {
    const parent = await sendDiscussionMessage(ws, ali, 'question');
    const reply = await sendDiscussionMessage(ws, bilal, 'answer', { threadId: parent });
    await deleteDiscussionMessage(ws, ali, parent);
    const { messages } = await sync();
    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatchObject({ _id: reply, threadId: null });
  });

  it('refuses a thread under a reply', async () => {
    const parent = await sendDiscussionMessage(ws, ali, 'question');
    const reply = await sendDiscussionMessage(ws, ali, 'answer', { threadId: parent });
    await rejectsWith(sendDiscussionMessage(ws, ali, 'x', { threadId: reply }), 'BAD_USER_INPUT');
  });

  it('does not count a reply that could not be stored', async () => {
    const parent = await sendDiscussionMessage(ws, ali, 'question');
    vi.spyOn(DiscussionMessages, 'insertAsync').mockRejectedValueOnce(new Error('db down'));
    await expect(sendDiscussionMessage(ws, ali, 'x', { threadId: parent })).rejects.toThrow('db down');
    expect(await stored(parent)).not.toHaveProperty('replyCount');
  });
});

describe('reactions, stars and pins', () => {
  it('adds and removes reactions, once per user, also at the same time', async () => {
    const id = await sendDiscussionMessage(ws, ali, 'x');
    await Promise.all([
      reactToDiscussionMessage(ws, ali, id, '👍', true),
      reactToDiscussionMessage(ws, bilal, id, '👍', true),
      reactToDiscussionMessage(ws, ali, id, '❤️', true),
    ]);
    await reactToDiscussionMessage(ws, ali, id, '👍', true);
    const read = async () => (await sync()).messages[0].reactions;
    const thumbs = (await read()).find(r => r.emoji === '👍')!;
    expect(thumbs).toMatchObject({ count: 2, reactedByMe: true });
    expect([...thumbs.usernames].sort()).toEqual(['ali', 'bilal']);

    await reactToDiscussionMessage(ws, ali, id, '❤️', false);
    await reactToDiscussionMessage(ws, ali, id, '👍', false);
    expect(await read()).toEqual([
      { emoji: '👍', count: 1, usernames: ['bilal'], reactedByMe: false },
    ]);
  });

  it('takes any one emoji and nothing else', async () => {
    const id = await sendDiscussionMessage(ws, ali, 'x');
    for (const emoji of ['👍🏽', '👨‍👩‍👧', '🇵🇰', '1️⃣', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', '🤷🏽‍♀️']) {
      await reactToDiscussionMessage(ws, ali, id, emoji, true);
    }
    for (const text of ['', 'hi', '👍👍', '<b>', ':smile:', '1']) {
      await rejectsWith(reactToDiscussionMessage(ws, ali, id, text, true), 'BAD_USER_INPUT');
    }
  });

  it('stars are personal, pins are for everyone', async () => {
    const id = await sendDiscussionMessage(ws, ali, 'x');
    await setDiscussionMessageStarred(ws, ali, id, true);
    await setDiscussionMessageStarred(ws, ali, id, true);
    expect(await getStarredDiscussionMessages(ws, ali, options)).toHaveLength(1);
    expect(await getStarredDiscussionMessages(ws, bilal, options)).toHaveLength(0);
    await setDiscussionMessageStarred(ws, ali, id, false);
    expect(await getStarredDiscussionMessages(ws, ali, options)).toHaveLength(0);

    await setDiscussionMessagePinned(ws, ali, id, true);
    await setDiscussionMessagePinned(ws, ali, id, true);
    expect(texts(await getPinnedDiscussionMessages(ws, bilal, options))).toEqual(['x']);
    // One notice, not one per call.
    expect((await sync()).messages.filter(m => m.isSystem)).toHaveLength(1);
    await setDiscussionMessagePinned(ws, ali, id, false);
    expect(await getPinnedDiscussionMessages(ws, bilal, options)).toHaveLength(0);
  });
});

describe('search', () => {
  it('matches text literally, in any case, in this workspace only', async () => {
    await sendDiscussionMessage(ws, ali, 'Budget (50%) is a.b');
    await sendDiscussionMessage(ws, ali, 'میٹنگ کل ہوگی');
    await sendDiscussionMessage(other, ali, 'budget elsewhere');
    const search = async (searchText: string) =>
      texts((await searchDiscussionMessages(ws, ali, { ...options, searchText })).messages);
    expect(await search('BUDGET (50%)')).toEqual(['Budget (50%) is a.b']);
    expect(await search('a.b')).toHaveLength(1);
    expect(await search('.*')).toEqual([]);
    expect(await search('(')).toHaveLength(1);
    expect(await search('میٹنگ')).toHaveLength(1);
    expect(await search('  ')).toEqual([]);
    await rejectsWith(search('x'.repeat(201)), 'BAD_USER_INPUT');
  });

  it('pages', async () => {
    for (let i = 0; i < 52; i += 1) await sendDiscussionMessage(ws, ali, `item ${i}`);
    const first = await searchDiscussionMessages(ws, ali, { ...options, searchText: 'item' });
    expect(first.messages).toHaveLength(50);
    expect(first.hasMore).toBe(true);
    const next = await searchDiscussionMessages(ws, ali, { ...options, searchText: 'item', offset: 50 });
    expect(next.messages).toHaveLength(2);
    expect(next.hasMore).toBe(false);
  });
});

describe('files', () => {
  const file = (fileName: string, mimeType: string) => ({
    buffer: Buffer.from('data'),
    fileName,
    mimeType,
  });
  beforeEach(() => {
    vi.mocked(getFile).mockResolvedValue({ body: Buffer.from('data'), contentType: 'x' });
  });

  it('posts a file as a message and serves it back', async () => {
    const id = await uploadDiscussionFile(ws, ali, file('رپورٹ 1.pdf', 'application/pdf'));
    const [attachment] = (await stored(id))!.attachments!;
    expect(attachment.fileKey).toBe(`discussion-files/${ws}/${attachment._id}.pdf`);
    expect(putFile).toHaveBeenCalledWith(attachment.fileKey, expect.any(Buffer), 'application/pdf');
    const [message] = (await sync()).messages;
    expect(message.attachments).toEqual([
      {
        kind: 'file',
        title: 'رپورٹ 1.pdf',
        mimeType: 'application/pdf',
        size: 4,
        url: `/files/${attachment._id}/${encodeURIComponent('رپورٹ 1.pdf')}`,
      },
    ]);
    expect(await getDiscussionFile(ws, attachment._id)).toMatchObject({
      fileName: 'رپورٹ 1.pdf',
      contentType: 'application/pdf',
      inline: true,
    });
    await rejectsWith(getDiscussionFile(other, attachment._id), 'NOT_FOUND');
  });

  it.each([
    ['page.html', 'text/html'],
    ['picture.svg', 'image/svg+xml'],
    ['data.xml', 'application/xml'],
    ['code.js', 'text/javascript'],
  ])('never serves %s as something a browser runs', async (name, type) => {
    const id = await uploadDiscussionFile(ws, ali, file(name, type));
    const fileId = (await stored(id))!.attachments![0]._id;
    expect(await getDiscussionFile(ws, fileId)).toMatchObject({
      contentType: 'application/octet-stream',
      inline: false,
    });
  });

  it('is gone once its message is deleted', async () => {
    const id = await uploadDiscussionFile(ws, ali, file('a.png', 'image/png'));
    const [{ _id, fileKey }] = (await stored(id))!.attachments!;
    await deleteDiscussionMessage(ws, ali, id);
    expect(deleteFiles).toHaveBeenCalledWith([fileKey]);
    await rejectsWith(getDiscussionFile(ws, _id), 'NOT_FOUND');
  });

  it('leaves no file behind when the message cannot be stored, and refuses big ones', async () => {
    vi.spyOn(DiscussionMessages, 'insertAsync').mockRejectedValueOnce(new Error('db down'));
    await expect(uploadDiscussionFile(ws, ali, file('a.png', 'image/png'))).rejects.toThrow('db down');
    expect(deleteFiles).toHaveBeenCalledOnce();
    vi.mocked(putFile).mockClear();
    await rejectsWith(
      uploadDiscussionFile(ws, ali, { ...file('a', 'x'), buffer: Buffer.alloc(25 * 1024 * 1024 + 1) }),
      'PAYLOAD_TOO_LARGE'
    );
    expect(putFile).not.toHaveBeenCalled();
  });
});

describe('mention notifications', () => {
  const notified = async () =>
    (await Notifications.find({}).fetchAsync()).map((n: any) => n.recipientUserId).sort();

  it('are published, follow edits, and go with the message', async () => {
    const id = await sendDiscussionMessage(ws, ali, 'Hi @bilal and @ali', { participants });
    const [notification] = (await Notifications.find({}).fetchAsync()) as any[];
    expect(notification).toMatchObject({
      _id: `discussions:mention:${id}:u2`,
      committeeId: 'c1',
      entityId: id,
      eventDetails: 'Ali mentioned you: Hi @bilal and @ali',
      recipientUserId: 'u2',
      actorUserId: 'u1',
    });
    await editDiscussionMessage(ws, ali, id, 'Hi', { participants });
    expect(await notified()).toEqual([]);
    expect(await stored(id)).not.toHaveProperty('mentions');
    await editDiscussionMessage(ws, ali, id, 'Hi @all', { participants });
    expect(await notified()).toEqual(['u2']);
    await deleteDiscussionMessage(ws, ali, id);
    expect(await notified()).toEqual([]);
  });

  it('are not sent for a message that was not stored', async () => {
    vi.spyOn(DiscussionMessages, 'insertAsync').mockRejectedValueOnce(new Error('db down'));
    await expect(sendDiscussionMessage(ws, ali, '@bilal', { participants })).rejects.toThrow();
    expect(await notified()).toEqual([]);
  });
});

describe('unread messages', () => {
  const unread = async (userId = 'u2') =>
    (await countUnreadDiscussionMessages([ws, other], userId)).get(ws) ?? 0;

  it('counts messages by others after the last read time', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-01T12:00:00Z'));
    const first = await sendDiscussionMessage(ws, ali, 'one');
    vi.setSystemTime(new Date('2026-06-01T12:00:01Z'));
    const second = await sendDiscussionMessage(ws, ali, 'two', { threadId: first });
    await setDiscussionMessagePinned(ws, ali, first, true); // a notice: not counted
    expect(await unread()).toBe(2);
    expect(await unread('u1')).toBe(0);

    await markDiscussionRead(ws, 'u2', (await stored(first))!.createdAt);
    expect(await unread()).toBe(1);
    await deleteDiscussionMessage(ws, ali, second);
    expect(await unread()).toBe(0);
  });

  it('never moves back, or into the future', async () => {
    await sendDiscussionMessage(ws, ali, 'one');
    await markDiscussionRead(ws, 'u2', new Date(Date.now() + 1e9));
    await markDiscussionRead(ws, 'u2', new Date(0));
    expect(await unread()).toBe(0);
    await new Promise(resolve => {
      setTimeout(resolve, 5);
    });
    await sendDiscussionMessage(ws, ali, 'two');
    expect(await unread()).toBe(1);
  });

  it('stops counting at 100', async () => {
    await DiscussionMessages.rawCollection().insertMany(
      Array.from({ length: 120 }, () => ({
        workspaceId: ws,
        authorId: 'u1',
        text: 'x',
        createdAt: new Date(),
        updatedAt: new Date(),
      })) as any
    );
    expect(await unread()).toBe(100);
  });
});
