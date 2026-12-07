import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  EmployeeCompetences,
  HrFiles,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  deleteFiles,
  getFileInfo,
  getUploadUrl,
} from 'meteor/idreesia-common/server/file-storage';

import {
  abortHrFileUpload,
  completeHrFileUpload,
  countHrFiles,
  createHrFileUpload,
  deleteHrFile,
  getHrFileDownload,
  listHrFiles,
} from './hr-files';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
let recordId: string;

const upload = (values: Record<string, unknown> = {}) =>
  createHrFileUpload(
    {
      ownerType: 'competence',
      ownerId: recordId,
      fileName: 'cert.pdf',
      mimeType: 'application/pdf',
      size: 5,
      ...values,
    } as any,
    user
  );

beforeEach(async () => {
  vi.clearAllMocks();
  recordId = await EmployeeCompetences.insertAsync({
    personId: 'ali',
    competencyId: 'c1',
    level: 1,
    achievedOn: new Date('2024-01-01T00:00:00Z'),
    source: 'manual',
    isCurrent: true,
  } as any);
});

describe('HR files', () => {
  it("stores the file under the HR folder and lists it once it's complete", async () => {
    const ticket = await upload();
    const pending = await HrFiles.findOneAsync(ticket.uploadId);
    expect(pending!.fileKey).toBe(`hr-files/competence/${recordId}/${ticket.uploadId}.pdf`);
    expect(getUploadUrl).toHaveBeenCalledWith(pending!.fileKey, 'application/pdf', 900);
    expect(await listHrFiles('competence', recordId)).toEqual([]);

    const file = await completeHrFileUpload(ticket.uploadId, user);
    expect(file.status).toBe('ready');
    expect((await listHrFiles('competence', recordId)).map(f => f._id)).toEqual([ticket.uploadId]);
    expect((await countHrFiles('competence', [recordId])).get(recordId)).toBe(1);
    expect((await getHrFileDownload(ticket.uploadId)).url).toBe('https://storage.test/file');
  });

  it('checks the owner, the type and the size', async () => {
    await expect(upload({ ownerId: 'nope' })).rejects.toThrow(/not found/);
    await expect(upload({ ownerType: 'salary' })).rejects.toThrow(/can not have files/);
    await expect(upload({ mimeType: 'application/x-msdownload' })).rejects.toThrow(/can't be added/);
    await expect(upload({ size: 11 * 1024 * 1024 })).rejects.toThrow(/at most 10 MB/);
    await expect(upload({ fileName: '../x.pdf' })).rejects.toThrow(/invalid characters/);
  });

  it('refuses to complete when the stored size differs, or for another user', async () => {
    const ticket = await upload();
    await expect(completeHrFileUpload(ticket.uploadId, { _id: 'u2' })).rejects.toThrow(/Only the user/);
    vi.mocked(getFileInfo).mockResolvedValueOnce({ size: 4, etag: 'e' } as any);
    await expect(completeHrFileUpload(ticket.uploadId, user)).rejects.toThrow(/4 bytes/);
    // Still pending, so it can be retried.
    expect((await completeHrFileUpload(ticket.uploadId, user)).status).toBe('ready');
  });

  it('aborts a pending upload and deletes a stored file with its copy', async () => {
    const aborted = await upload();
    await abortHrFileUpload(aborted.uploadId, user);
    expect(await HrFiles.findOneAsync(aborted.uploadId)).toBeUndefined();

    const ticket = await upload();
    const file = await completeHrFileUpload(ticket.uploadId, user);
    await deleteHrFile(file._id, user);
    expect(await HrFiles.find({}).countAsync()).toBe(0);
    expect(deleteFiles).toHaveBeenLastCalledWith([file.fileKey]);
  });
});
