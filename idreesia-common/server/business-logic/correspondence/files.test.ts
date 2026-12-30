import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  CorrespondenceEntries,
  CorrespondenceFiles,
} from 'meteor/idreesia-common/server/collections/correspondence';
import * as storage from 'meteor/idreesia-common/server/file-storage';

import {
  abortFileUpload,
  addContactNote,
  closeConversation,
  completeFileUpload,
  createConversationFromLetter,
  createCorrespondenceIndexes,
  createPerson,
  createFileUpload,
  createIssueCategory,
  deleteFile,
  getConversation,
  getFileLink,
  getTimeline,
  hasLetter,
  listFiles,
  logCall,
} from './index';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('../../test-utils/file-storage-mock')
);

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const code = (value: string) => ({ extensions: { code: value } });
// The size the stand-in for file storage reports.
const scan = { fileName: 'scan.pdf', mimeType: 'application/pdf', size: 5 };

let personId: string;
let conversationId: string;
const start = async (file = {}) => createFileUpload({ conversationId, ...scan, ...file }, ali);
const add = async () => completeFileUpload((await start()).uploadId, ali);
const close = async () =>
  closeConversation(
    { conversationId, version: (await getConversation(conversationId)).version },
    { type: 'user', user: ali }
  );

beforeEach(async () => {
  vi.clearAllMocks();
  await createCorrespondenceIndexes();
  personId = (await createPerson({ mobileNumber: '0300 1234567', name: 'Bilal' }, ali))._id;
  conversationId = (await createConversationFromLetter({ personId, text: 'Salam' }, ali))._id;
});

describe('files of a letter', () => {
  it('are added in steps, and listed once they are stored', async () => {
    const { uploadId, contentType } = await start();
    expect(contentType).toBe('application/pdf');
    expect(await listFiles(conversationId)).toEqual([]);
    await completeFileUpload(uploadId, ali);
    const [file] = await listFiles(conversationId);
    expect(file).toMatchObject({ _id: uploadId, fileName: 'scan.pdf', createdBy: 'ali' });
    expect(file.fileKey).toBe(`correspondence-files/${conversationId}/${uploadId}.pdf`);
    expect((await getTimeline(conversationId)).at(-1)).toMatchObject({
      actionType: 'file-added',
      fileName: 'scan.pdf',
      createdBy: 'ali',
    });
    expect(await getFileLink(uploadId, { inline: true })).toBe('https://storage.test/file');
  });

  it('are deleted with what is stored, which stays on the timeline', async () => {
    const file = await add();
    await deleteFile(file._id, sara);
    expect(await listFiles(conversationId)).toEqual([]);
    expect(storage.deleteFiles).toHaveBeenCalledWith([file.fileKey]);
    expect((await getTimeline(conversationId)).at(-1)).toMatchObject({
      actionType: 'file-deleted',
      fileName: 'scan.pdf',
      createdBy: 'sara',
    });
  });

  it('must be of an allowed type and size', async () => {
    for (const wrong of [
      { mimeType: 'image/svg+xml' },
      { mimeType: '' },
      { size: 0 },
      { size: 26 * 1024 * 1024 },
      { fileName: '../scan.pdf' },
      { fileName: ' ' },
    ]) {
      await expect(start(wrong)).rejects.toMatchObject(code('BAD_USER_INPUT'));
    }
  });

  it('are only accepted once completely stored', async () => {
    const { uploadId } = await start({ size: 6 });
    await expect(completeFileUpload(uploadId, ali)).rejects.toMatchObject(code('BAD_USER_INPUT'));
    await expect(completeFileUpload(uploadId, sara)).rejects.toMatchObject(code('FORBIDDEN'));
    await abortFileUpload(uploadId, ali);
    expect(await CorrespondenceFiles.find({}).countAsync()).toBe(0);
    expect(storage.deleteFiles).toHaveBeenCalledTimes(1);
  });

  it('are not added if the timeline entry fails', async () => {
    const { uploadId } = await start();
    vi.spyOn(CorrespondenceEntries, 'insertAsync').mockRejectedValueOnce(new Error('no'));
    await expect(completeFileUpload(uploadId, ali)).rejects.toThrow('no');
    expect(await listFiles(conversationId)).toEqual([]);
    expect((await getConversation(conversationId)).version).toBe(2);
  });

  it("can't change once the conversation is closed", async () => {
    const file = await add();
    const { uploadId } = await start();
    await close();
    await expect(start()).rejects.toMatchObject(code('CONFLICT'));
    await expect(completeFileUpload(uploadId, ali)).rejects.toMatchObject(code('CONFLICT'));
    await expect(deleteFile(file._id, ali)).rejects.toMatchObject(code('CONFLICT'));
    expect(await listFiles(conversationId)).toHaveLength(1);
  });

  it('are for conversations with a letter, also one started by a call', async () => {
    const issueCategoryId = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))
      ._id as string;
    const call = await logCall(
      {
        personWithIssueId: personId,
        personReportingId: personId,
        issueCategoryIds: [issueCategoryId],
        text: 'Hi',
      },
      ali
    );
    conversationId = call._id;
    expect(await hasLetter(conversationId)).toBe(false);
    await expect(start()).rejects.toMatchObject(code('CONFLICT'));
    await addContactNote({ conversationId, text: 'News?', source: 'call' }, ali);
    expect(await hasLetter(conversationId)).toBe(false);
    await addContactNote({ conversationId, text: 'Salam', source: 'letter' }, ali);
    expect(await hasLetter(conversationId)).toBe(true);
    await add();
    expect(await listFiles(conversationId)).toHaveLength(1);
  });
});
