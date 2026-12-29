import { Random } from 'meteor/random';

import {
  ConversationActionType,
  ConversationEntryKind,
  ConversationSource,
  CORRESPONDENCE_FILE_DOWNLOAD_URL_EXPIRY_SECONDS,
  CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS,
  correspondenceFileProblem,
  CorrespondenceFileStatus,
  type ConversationActionTypeValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { afterCommit, runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondenceEntries,
  CorrespondenceFiles,
  type CorrespondenceFileDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import {
  deleteFiles,
  getFileExtension,
  getFileInfo,
  getFileUrl,
  getUploadUrl,
  StorageFolders,
} from 'meteor/idreesia-common/server/file-storage';

import { getConversation, recordEntry, requireActive } from './conversations';
import { correspondenceError, requireText, type ActingUser } from './internal';

/*
 * Files kept with a conversation that has a letter, such as a scan of it. They go
 * straight to object storage and are served through short-lived presigned URLs.
 *
 * An upload takes three steps: createFileUpload hands out a URL, the browser PUTs
 * the file to it, then completeFileUpload checks what was stored and makes the file
 * visible. Adding and deleting a file are on the timeline. Files can't change while
 * the conversation is closed.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

export interface FileUploadInput {
  conversationId: string;
  fileName: string;
  mimeType: string;
  /** Exact size in bytes of the file that will be uploaded. */
  size: number;
}

/** Whether a letter started or continued the conversation. */
export const hasLetter = async (conversationId: string): Promise<boolean> =>
  !!(await CorrespondenceEntries.findOneAsync(
    { conversationId, 'details.source': ConversationSource.LETTER },
    { fields: { _id: 1 } }
  ));

/** The conversation, refused unless its files can change. */
async function getWritableConversation(conversationId: string) {
  const conversation = await getConversation(conversationId);
  requireActive(conversation);
  if (!(await hasLetter(conversationId))) {
    throw correspondenceError(
      'CONFLICT',
      'Files can only be added to a conversation that has a letter.'
    );
  }
  return conversation;
}

async function recordFileEntry(
  file: CorrespondenceFileDocument,
  actionType: ConversationActionTypeValue,
  user: ActingUser
) {
  await recordEntry(
    await getWritableConversation(file.conversationId),
    {
      kind: ConversationEntryKind.ACTION,
      actionType,
      details: { fileId: file._id, fileName: file.fileName },
    },
    { type: 'user', user }
  );
}

async function deleteStoredFile(fileKey: string) {
  try {
    await deleteFiles([fileKey]);
  } catch (error) {
    // A leftover file is harmless, so it is only reported.
    // eslint-disable-next-line no-console
    console.error('[correspondence] Could not delete a stored file', error);
  }
}

/** A stored (not pending) file. */
async function getFile(_id: string) {
  const file = await CorrespondenceFiles.findOneAsync({
    _id: { $eq: _id },
    status: CorrespondenceFileStatus.READY,
  });
  if (!file) throw correspondenceError('NOT_FOUND', 'That file was not found.');
  return file;
}

/** An upload that isn't finished, which only the user who started it can go on with. */
async function getOwnUpload(uploadId: string, user: ActingUser) {
  const upload = await CorrespondenceFiles.findOneAsync({
    _id: { $eq: uploadId },
    status: CorrespondenceFileStatus.PENDING,
  });
  if (!upload) throw correspondenceError('NOT_FOUND', 'That upload was not found.');
  if (upload.createdBy !== user._id) {
    throw correspondenceError('FORBIDDEN', 'Someone else started this upload.');
  }
  return upload;
}

/** Starts an upload: returns the URL the browser PUTs the file to. */
export async function createFileUpload(input: FileUploadInput, user: ActingUser) {
  const { conversationId, size } = input;
  const fileName = requireText(input.fileName, 'The file name');
  if (/[/\\]/.test(fileName)) {
    throw correspondenceError('BAD_USER_INPUT', 'The file name contains invalid characters.');
  }
  const mimeType = input.mimeType.split(';')[0].trim().toLowerCase();
  const problem = correspondenceFileProblem(mimeType, size);
  if (problem) throw correspondenceError('BAD_USER_INPUT', problem);
  await getWritableConversation(conversationId);

  const uploadId = Random.id();
  const fileKey = `${StorageFolders.CorrespondenceFiles}/${conversationId}/${uploadId}.${getFileExtension(fileName, mimeType)}`;
  const url = await getUploadUrl(fileKey, mimeType, CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS);
  const now = new Date();
  await CorrespondenceFiles.insertAsync({
    _id: uploadId,
    conversationId,
    fileName,
    mimeType,
    size,
    fileKey,
    status: CorrespondenceFileStatus.PENDING,
    uploadExpiresAt: new Date(now.getTime() + CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS * 1000),
    createdAt: now,
    createdBy: user._id,
    updatedAt: now,
    updatedBy: user._id,
  });
  return { uploadId, url, contentType: mimeType };
}

/**
 * Finishes an upload once the file was PUT. If that fails it stays pending, so it can
 * be tried again or aborted.
 */
export async function completeFileUpload(uploadId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const upload = await getOwnUpload(uploadId, user);
    if (upload.uploadExpiresAt && upload.uploadExpiresAt <= new Date()) {
      throw correspondenceError('BAD_USER_INPUT', 'The upload took too long. Add the file again.');
    }
    const info = await getFileInfo(upload.fileKey);
    if (!info) throw correspondenceError('BAD_USER_INPUT', 'The file has not been uploaded yet.');
    if (info.size !== upload.size) {
      throw correspondenceError('BAD_USER_INPUT', 'The file was not uploaded completely.');
    }
    await CorrespondenceFiles.updateAsync(
      { _id: uploadId },
      {
        $set: {
          status: CorrespondenceFileStatus.READY,
          updatedAt: new Date(),
          updatedBy: user._id,
        },
        $unset: { uploadExpiresAt: 1 },
      }
    );
    await recordFileEntry(upload, ConversationActionType.FILE_ADDED, user);
    return getFile(uploadId);
  });
}

/** Cancels an upload and removes anything already stored. */
export async function abortFileUpload(uploadId: string, user: ActingUser) {
  await runInTransaction(async () => {
    const upload = await getOwnUpload(uploadId, user);
    await CorrespondenceFiles.removeAsync({ _id: uploadId });
    await afterCommit(() => deleteStoredFile(upload.fileKey));
  });
}

/** Deletes a file for good. The timeline keeps its name. */
export async function deleteFile(_id: string, user: ActingUser) {
  await runInTransaction(async () => {
    const file = await getFile(_id);
    await recordFileEntry(file, ConversationActionType.FILE_DELETED, user);
    await CorrespondenceFiles.removeAsync({ _id });
    await afterCommit(() => deleteStoredFile(file.fileKey));
  });
}

/** A conversation's files, oldest first. */
export const listFiles = (conversationId: string) =>
  CorrespondenceFiles.find(
    { conversationId, status: CorrespondenceFileStatus.READY },
    { sort: { createdAt: 1, _id: 1 } }
  ).fetchAsync();

/** A short-lived link that shows the file (inline) or saves it under its own name. */
export async function getFileLink(_id: string, { inline }: { inline: boolean }) {
  const file = await getFile(_id);
  return getFileUrl(file.fileKey, CORRESPONDENCE_FILE_DOWNLOAD_URL_EXPIRY_SECONDS, {
    downloadFileName: file.fileName,
    inline,
  });
}
