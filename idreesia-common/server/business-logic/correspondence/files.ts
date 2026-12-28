import { Random } from 'meteor/random';

import {
  ALLOWED_CORRESPONDENCE_FILE_TYPES,
  CORRESPONDENCE_FILE_DOWNLOAD_URL_EXPIRY_SECONDS,
  CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS,
  CORRESPONDENCE_UNSENT_FILE_LIFETIME_MS,
  CorrespondenceFileStatus,
  MAX_CORRESPONDENCE_FILE_SIZE,
  MAX_FILES_PER_MESSAGE,
} from 'meteor/idreesia-common/constants/correspondence';
import {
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

import { correspondenceError, requireText, type ActingUser } from './internal';

/*
 * Files sent with messages. They go straight to object storage under
 * StorageFolders.CorrespondenceFiles and are served through short-lived
 * presigned URLs.
 *
 * Files are uploaded before the message is saved: createFileUpload hands out
 * a URL, the browser PUTs the file to it, completeFileUpload checks what was
 * stored. Saving the message then attaches them (attachFiles), after which
 * they can't be changed or removed. Only the uploader can finish, send or
 * discard an unsent file.
 */

const MIME_TYPE_PATTERN = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/;

const isMimeTypeAllowed = (mimeType: string) =>
  ALLOWED_CORRESPONDENCE_FILE_TYPES.some(pattern =>
    pattern.endsWith('/*') ? mimeType.startsWith(pattern.slice(0, -1)) : mimeType === pattern
  );

export interface FileUploadInput {
  inboxId: string;
  fileName: string;
  mimeType: string;
  /** Exact size in bytes of the file that will be uploaded. */
  size: number;
}

function normalizeFile({ fileName, mimeType, size }: FileUploadInput) {
  const name = requireText(fileName, 'The file name');
  if (name === '.' || name === '..' || /[/\\]/.test(name)) {
    throw correspondenceError('BAD_USER_INPUT', 'The file name contains invalid characters.');
  }
  const type = (mimeType ?? '').split(';')[0].trim().toLowerCase();
  if (!MIME_TYPE_PATTERN.test(type)) {
    throw correspondenceError('BAD_USER_INPUT', 'A valid file type is required.');
  }
  if (!isMimeTypeAllowed(type)) {
    throw correspondenceError('BAD_USER_INPUT', `Files of type ${type} can't be added.`);
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw correspondenceError('BAD_USER_INPUT', 'A valid file size is required.');
  }
  if (size > MAX_CORRESPONDENCE_FILE_SIZE) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `Files can be at most ${MAX_CORRESPONDENCE_FILE_SIZE / (1024 * 1024)} MB.`
    );
  }
  return { fileName: name, mimeType: type };
}

async function deleteStoredFilesQuietly(keys: string[]) {
  if (!keys.length) return;
  try {
    await deleteFiles(keys);
  } catch (error) {
    // A leftover file is harmless, so it is only reported.
    // eslint-disable-next-line no-console
    console.error(`[correspondence] Could not delete ${keys.length} stored files`, error);
  }
}

/** Removes the files the user uploaded a while ago and never sent. */
async function removeStaleUnsentFiles(user: ActingUser) {
  const stale = await CorrespondenceFiles.find({
    createdBy: user._id,
    status: { $ne: CorrespondenceFileStatus.ATTACHED },
    createdAt: { $lt: new Date(Date.now() - CORRESPONDENCE_UNSENT_FILE_LIFETIME_MS) },
  }).fetchAsync();
  for (const file of stale) {
    // The status is checked again, in case it is being sent right now.
    const removed = await CorrespondenceFiles.removeAsync({
      _id: file._id,
      status: { $ne: CorrespondenceFileStatus.ATTACHED },
    });
    if (removed) await deleteStoredFilesQuietly([file.fileKey]);
  }
}

/** Starts an upload: returns the URL the browser PUTs the file to. */
export async function createFileUpload(input: FileUploadInput, user: ActingUser) {
  const { fileName, mimeType } = normalizeFile(input);
  await removeStaleUnsentFiles(user);

  const uploadId = Random.id();
  const fileKey = `${StorageFolders.CorrespondenceFiles}/${uploadId}.${getFileExtension(fileName, mimeType)}`;
  const url = await getUploadUrl(
    fileKey,
    mimeType,
    CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS
  );
  const now = new Date();
  await CorrespondenceFiles.insertAsync({
    _id: uploadId,
    inboxId: input.inboxId,
    fileName,
    mimeType,
    size: input.size,
    fileKey,
    status: CorrespondenceFileStatus.PENDING,
    uploadExpiresAt: new Date(
      now.getTime() + CORRESPONDENCE_FILE_UPLOAD_URL_EXPIRY_SECONDS * 1000
    ),
    createdAt: now,
    createdBy: user._id,
    updatedAt: now,
    updatedBy: user._id,
  });
  return { uploadId, url, contentType: mimeType };
}

/** The user's own file that isn't part of a message yet. */
async function getUnsentFile(fileId: string, user: ActingUser) {
  const file = await CorrespondenceFiles.findOneAsync({
    _id: { $eq: fileId },
    createdBy: user._id,
    status: { $ne: CorrespondenceFileStatus.ATTACHED },
  });
  if (!file) throw correspondenceError('NOT_FOUND', 'Upload not found.');
  return file;
}

/** Finishes an upload once the file was PUT, after checking what was stored. */
export async function completeFileUpload(
  uploadId: string,
  user: ActingUser
): Promise<CorrespondenceFileDocument> {
  const upload = await getUnsentFile(uploadId, user);
  if (upload.status === CorrespondenceFileStatus.UPLOADED) return upload;
  if (upload.uploadExpiresAt && upload.uploadExpiresAt <= new Date()) {
    throw correspondenceError('BAD_USER_INPUT', 'The upload has expired. Start again.');
  }
  const info = await getFileInfo(upload.fileKey);
  if (!info) throw correspondenceError('BAD_USER_INPUT', 'The file has not been uploaded yet.');
  if (info.size !== upload.size) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `The uploaded file is ${info.size} bytes, not the ${upload.size} declared.`
    );
  }
  await CorrespondenceFiles.updateAsync(
    { _id: upload._id, status: CorrespondenceFileStatus.PENDING },
    {
      $set: {
        status: CorrespondenceFileStatus.UPLOADED,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
      $unset: { uploadExpiresAt: 1 },
    }
  );
  return getUnsentFile(uploadId, user);
}

/** Discards a file that hasn't been sent. */
export async function discardFileUpload(uploadId: string, user: ActingUser): Promise<true> {
  const upload = await getUnsentFile(uploadId, user);
  const removed = await CorrespondenceFiles.removeAsync({
    _id: upload._id,
    status: { $ne: CorrespondenceFileStatus.ATTACHED },
  });
  if (removed) await deleteStoredFilesQuietly([upload.fileKey]);
  return true;
}

export function cleanFileIds(fileIds: string[] | null | undefined): string[] {
  const ids = [...new Set(fileIds ?? [])];
  if (ids.length > MAX_FILES_PER_MESSAGE) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `A message can have at most ${MAX_FILES_PER_MESSAGE} files.`
    );
  }
  return ids;
}

/**
 * Makes uploaded files part of a message. Runs in the transaction that saves
 * the message.
 */
export async function attachFiles(
  fileIds: string[],
  target: { inboxId: string; conversationId: string; threadId: string; entryId: string },
  user: ActingUser
) {
  for (const fileId of fileIds) {
    const attached = await CorrespondenceFiles.updateAsync(
      {
        _id: fileId,
        inboxId: target.inboxId,
        createdBy: user._id,
        status: CorrespondenceFileStatus.UPLOADED,
      },
      {
        $set: {
          status: CorrespondenceFileStatus.ATTACHED,
          conversationId: target.conversationId,
          threadId: target.threadId,
          entryId: target.entryId,
          updatedAt: new Date(),
          updatedBy: user._id,
        },
      }
    );
    if (!attached) {
      throw correspondenceError(
        'BAD_USER_INPUT',
        'A file could not be added to the message. Remove it and add it again.'
      );
    }
  }
}

/**
 * A short-lived link that saves the file under its own name (or shows it
 * inline). A file that isn't part of a message yet is only for its uploader.
 */
export async function getFileDownload(
  _id: string,
  user: ActingUser,
  { inline = false } = {}
) {
  const file = await CorrespondenceFiles.findOneAsync({
    _id: { $eq: _id },
    $or: [
      { status: CorrespondenceFileStatus.ATTACHED },
      { status: CorrespondenceFileStatus.UPLOADED, createdBy: user._id },
    ],
  });
  if (!file) throw correspondenceError('NOT_FOUND', 'File not found.');
  const url = await getFileUrl(file.fileKey, CORRESPONDENCE_FILE_DOWNLOAD_URL_EXPIRY_SECONDS, {
    downloadFileName: file.fileName,
    inline,
  });
  return { url, fileName: file.fileName, mimeType: file.mimeType };
}
