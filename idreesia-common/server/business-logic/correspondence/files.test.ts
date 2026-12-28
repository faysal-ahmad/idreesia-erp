import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { CorrespondenceFiles } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  addMessage,
  addResponse,
  completeFileUpload,
  createCorrespondenceIndexes,
  createCustomer,
  createFileUpload,
  createIssueCategory,
  discardFileUpload,
  findCustomers,
  getFileDownload,
  getTimeline,
  logCall,
} from './index';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const code = (value: string) => ({ extensions: { code: value } });

let donations: string;

/** The customer with the number, added on first use. */
const person = async (mobileNumber = '0300 1234567', name = 'Bilal') =>
  ((await findCustomers({ mobileNumber }))[0] ??
    (await createCustomer({ mobileNumber, name }, ali)))._id;

/** A call from the person about issue categories. */
const call = async (
  issueCategoryIds = [donations],
  { customerId, text = 'Salam' }: { customerId?: string; text?: string } = {}
) =>
  logCall(
    {
      customerId: customerId ?? (await person()),
      conversations: issueCategoryIds.map(issueCategoryId => ({ issueCategoryId, text })),
    },
    ali
  );

const start = async () => (await call())[0];

const kinds = async (conversationId: string) =>
  (await getTimeline(conversationId)).map(entry => entry.actionType ?? entry.direction);

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))
    ._id as string;
});

describe('files', () => {
  const upload = async (user = ali) => {
    const { uploadId } = await createFileUpload(
      { fileName: 'receipt.pdf', mimeType: 'application/pdf', size: 5 },
      user
    );
    return uploadId;
  };

  it('are attached with a message or a response', async () => {
    const fileId = await upload();
    await completeFileUpload(fileId, ali);
    // Until it is sent, only its uploader can open it.
    await expect(getFileDownload(fileId, sara)).rejects.toMatchObject(code('NOT_FOUND'));
    expect(await getFileDownload(fileId, ali)).toMatchObject({ fileName: 'receipt.pdf' });
    const { _id } = await start();
    const { version } = await addMessage(_id, { direction: 'received', fileIds: [fileId] }, ali);
    await expect(discardFileUpload(fileId, ali)).rejects.toMatchObject(code('NOT_FOUND'));
    expect(await getFileDownload(fileId, sara)).toMatchObject({ fileName: 'receipt.pdf' });

    const letter = await upload();
    await completeFileUpload(letter, ali);
    await addResponse({ conversationId: _id, fileIds: [letter], version }, ali);
    const timeline = await getTimeline(_id);
    expect(timeline.slice(-2).map(entry => entry.files.map(file => file._id))).toEqual([
      [fileId],
      [letter],
    ]);
  });

  it("cannot be another person's, or unfinished", async () => {
    const pending = await upload();
    const theirs = await upload(sara);
    await completeFileUpload(theirs, sara);
    const { _id } = await start();
    for (const fileId of [pending, theirs]) {
      await expect(
        addMessage(_id, { direction: 'received', text: 'Hi', fileIds: [fileId] }, ali)
      ).rejects.toThrow(/could not be added/);
    }
    expect(await kinds(_id)).toEqual(['started', 'received']);
    await expect(completeFileUpload(pending, sara)).rejects.toMatchObject(code('NOT_FOUND'));
  });

  it('are removed when never sent, at the next upload', async () => {
    const old = await upload();
    await CorrespondenceFiles.updateAsync(old, {
      $set: { createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000) },
    });
    const recent = await upload();
    expect(await CorrespondenceFiles.findOneAsync(old)).toBeUndefined();
    expect(await CorrespondenceFiles.findOneAsync(recent)).toBeDefined();
  });

  it('refuses types that are not allowed', async () => {
    await expect(
      createFileUpload(
        { fileName: 'a.exe', mimeType: 'application/x-msdownload', size: 1 },
        ali
      )
    ).rejects.toMatchObject(code('BAD_USER_INPUT'));
  });
});
