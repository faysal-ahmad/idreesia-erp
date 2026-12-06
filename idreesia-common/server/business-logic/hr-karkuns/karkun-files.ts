import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  ALLOWED_KARKUN_FILE_TYPES,
  KARKUN_FILE_DOWNLOAD_URL_EXPIRY_SECONDS,
  KARKUN_FILE_UPLOAD_URL_EXPIRY_SECONDS,
  KarkunAuditStatus,
  KarkunDocumentRevisionStatus,
  KarkunFileOwnerType,
  KarkunFileStatus,
  MAX_KARKUN_FILE_SIZE,
  OPEN_KARKUN_NCR_STATUSES,
  type KarkunFileOwnerTypeValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  afterCommit,
  runInTransaction,
} from 'meteor/idreesia-common/server/collections';
import {
  KarkunAudits,
  KarkunCompetences,
  KarkunDocumentRevisions,
  KarkunFiles,
  KarkunNcrs,
  KarkunTrainingSessions,
  type KarkunFileDocument,
} from 'meteor/idreesia-common/server/collections/hr';
import {
  deleteFiles,
  getFileExtension,
  getFileInfo,
  getFileUrl,
  getUploadUrl,
  StorageFolders,
} from 'meteor/idreesia-common/server/file-storage';

import { createAuditLog } from '../common/audit-logs';
import { hrError } from '../hr-common/errors';
import { cleanText, requireText, type ActingUser } from '../hr-common/internal';

/*
 * Files kept against karkun quality records: evidence of a competence, a
 * training session's attendance sheet, a document revision's content, an
 * NCR's or a duty readiness audit's evidence. They go straight to object storage
 * under StorageFolders.HrKarkunFiles (never Attachments or the DMS) and are
 * served through short-lived presigned URLs. Kept apart from the HR -
 * Employees files.
 *
 * An upload takes three steps: createKarkunFileUpload hands out a URL, the
 * browser PUTs the file to it, then completeKarkunFileUpload checks what was
 * stored and makes the file visible.
 */

interface OwnerRule {
  collection: { findOneAsync(selector: object): Promise<unknown> };
  // Throws when the record's files can't be added or removed any more.
  assertWritable?(owner: unknown): void;
}

const OWNERS: Record<KarkunFileOwnerTypeValue, OwnerRule> = {
  [KarkunFileOwnerType.COMPETENCE]: { collection: KarkunCompetences },
  [KarkunFileOwnerType.TRAINING_SESSION]: { collection: KarkunTrainingSessions },
  // A revision's files are what gets approved: they are fixed once submitted.
  [KarkunFileOwnerType.DOCUMENT_REVISION]: {
    collection: KarkunDocumentRevisions,
    assertWritable: owner => {
      if ((owner as { status?: string }).status !== KarkunDocumentRevisionStatus.DRAFT) {
        throw hrError('CONFLICT', "A revision's files can only change while it is a draft.");
      }
    },
  },
  [KarkunFileOwnerType.NCR]: {
    collection: KarkunNcrs,
    assertWritable: owner => {
      const status = (owner as { status?: string }).status ?? '';
      if (!(OPEN_KARKUN_NCR_STATUSES as string[]).includes(status)) {
        throw hrError('CONFLICT', "A closed or cancelled NCR's files can not change.");
      }
    },
  },
  [KarkunFileOwnerType.AUDIT]: {
    collection: KarkunAudits,
    assertWritable: owner => {
      const { status } = owner as { status?: string };
      if (status === KarkunAuditStatus.COMPLETED || status === KarkunAuditStatus.CANCELLED) {
        throw hrError('CONFLICT', "A completed or cancelled audit's files can not change.");
      }
    },
  },
};

const MIME_TYPE_PATTERN = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/;

const isMimeTypeAllowed = (mimeType: string) =>
  ALLOWED_KARKUN_FILE_TYPES.some(pattern =>
    pattern.endsWith('/*')
      ? mimeType.startsWith(pattern.slice(0, -1))
      : mimeType === pattern
  );

export interface KarkunFileUploadInput {
  ownerType: KarkunFileOwnerTypeValue;
  ownerId: string;
  fileName: string;
  mimeType: string;
  /** Exact size in bytes of the file that will be uploaded. */
  size: number;
  /** Defaults to the file name. */
  name?: string | null;
}

export interface KarkunFileUploadTicket {
  uploadId: string;
  /** PUT the file here with the given Content-Type. */
  url: string;
  contentType: string;
}

export interface KarkunFileDownload {
  url: string;
  fileName: string;
  mimeType: string;
}

function normalizeFile({
  fileName,
  mimeType,
  size,
}: Pick<KarkunFileUploadInput, 'fileName' | 'mimeType' | 'size'>) {
  const name = requireText(fileName, 'The file name', 255);
  if (name === '.' || name === '..' || /[/\\]/.test(name)) {
    throw hrError('BAD_USER_INPUT', 'The file name contains invalid characters.');
  }
  const type = (mimeType ?? '').split(';')[0].trim().toLowerCase();
  if (!MIME_TYPE_PATTERN.test(type)) {
    throw hrError('BAD_USER_INPUT', 'A valid file type is required.');
  }
  if (!isMimeTypeAllowed(type)) {
    throw hrError('BAD_USER_INPUT', `Files of type ${type} can't be added.`);
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw hrError('BAD_USER_INPUT', 'A valid file size is required.');
  }
  if (size > MAX_KARKUN_FILE_SIZE) {
    throw hrError(
      'BAD_USER_INPUT',
      `Files can be at most ${MAX_KARKUN_FILE_SIZE / (1024 * 1024)} MB.`
    );
  }
  return { fileName: name, mimeType: type };
}

async function requireOwner(
  ownerType: KarkunFileOwnerTypeValue,
  ownerId: string,
  { forWrite = false }: { forWrite?: boolean } = {}
) {
  const rule = OWNERS[ownerType];
  if (!rule) throw hrError('BAD_USER_INPUT', 'That can not have files.');
  const owner = await rule.collection.findOneAsync({ _id: { $eq: ownerId } });
  if (!owner) throw hrError('NOT_FOUND', 'The record was not found.');
  if (forWrite) rule.assertWritable?.(owner);
}

const fileKeyOf = (
  ownerType: string,
  ownerId: string,
  fileId: string,
  fileName: string,
  mimeType: string
) =>
  `${StorageFolders.HrKarkunFiles}/${ownerType}/${ownerId}/${fileId}.${getFileExtension(fileName, mimeType)}`;

async function deleteFilesQuietly(keys: string[]) {
  if (!keys.length) return;
  try {
    await deleteFiles(keys);
  } catch (error) {
    // A leftover file is harmless, so it is only reported.
    // eslint-disable-next-line no-console
    console.error(`[hr-karkuns] Could not delete ${keys.length} stored files`, error);
  }
}

const audit = (
  file: Pick<KarkunFileDocument, '_id' | 'ownerType' | 'ownerId' | 'name'>,
  operationType: string,
  user: ActingUser
) =>
  createAuditLog({
    entityId: file._id,
    entityType: EntityType.HR_KARKUN_FILE,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues: { ownerType: file.ownerType, ownerId: file.ownerId, name: file.name },
  });

/** A stored (not pending) file. */
export async function getKarkunFile(_id: string): Promise<KarkunFileDocument> {
  const file = await KarkunFiles.findOneAsync({
    _id: { $eq: _id },
    status: KarkunFileStatus.READY,
  });
  if (!file) throw hrError('NOT_FOUND', 'File not found.');
  return file;
}

/** Starts an upload: returns the URL the browser PUTs the file to. */
export async function createKarkunFileUpload(
  input: KarkunFileUploadInput,
  user: ActingUser
): Promise<KarkunFileUploadTicket> {
  const { fileName, mimeType } = normalizeFile(input);
  await requireOwner(input.ownerType, input.ownerId, { forWrite: true });
  const name = requireText(cleanText(input.name) ?? fileName, 'The file name', 255);

  const uploadId = Random.id();
  const fileKey = fileKeyOf(input.ownerType, input.ownerId, uploadId, fileName, mimeType);
  const url = await getUploadUrl(fileKey, mimeType, KARKUN_FILE_UPLOAD_URL_EXPIRY_SECONDS);
  const now = new Date();
  await KarkunFiles.insertAsync({
    _id: uploadId,
    ownerType: input.ownerType,
    ownerId: input.ownerId,
    name,
    fileName,
    mimeType,
    size: input.size,
    fileKey,
    status: KarkunFileStatus.PENDING,
    uploadExpiresAt: new Date(now.getTime() + KARKUN_FILE_UPLOAD_URL_EXPIRY_SECONDS * 1000),
    createdAt: now,
    createdBy: user._id,
    updatedAt: now,
    updatedBy: user._id,
  });
  return { uploadId, url, contentType: mimeType };
}

/**
 * Finishes an upload once the file was PUT: checks what was stored and makes
 * the file visible. On failure the upload stays pending so it can be retried
 * or aborted.
 */
export async function completeKarkunFileUpload(
  uploadId: string,
  user: ActingUser
): Promise<KarkunFileDocument> {
  return runInTransaction(async () => {
    const upload = await KarkunFiles.findOneAsync({
      _id: { $eq: uploadId },
      status: KarkunFileStatus.PENDING,
    });
    if (!upload) throw hrError('NOT_FOUND', 'Upload not found.');
    if (upload.createdBy !== user._id) {
      throw hrError('FORBIDDEN', 'Only the user who started an upload can finish it.');
    }
    if (upload.uploadExpiresAt && upload.uploadExpiresAt <= new Date()) {
      throw hrError('BAD_USER_INPUT', 'The upload has expired. Start again.');
    }
    await requireOwner(upload.ownerType as KarkunFileOwnerTypeValue, upload.ownerId, {
      forWrite: true,
    });
    const info = await getFileInfo(upload.fileKey);
    if (!info) throw hrError('BAD_USER_INPUT', 'The file has not been uploaded yet.');
    if (info.size !== upload.size) {
      throw hrError(
        'BAD_USER_INPUT',
        `The uploaded file is ${info.size} bytes, not the ${upload.size} declared.`
      );
    }
    const changed = await KarkunFiles.updateAsync(
      { _id: upload._id, status: KarkunFileStatus.PENDING },
      {
        $set: { status: KarkunFileStatus.READY, updatedAt: new Date(), updatedBy: user._id },
        $unset: { uploadExpiresAt: 1 },
      }
    );
    if (!changed) throw hrError('CONFLICT', 'The upload was already completed or aborted.');
    await audit(upload, OperationType.CREATE, user);
    return getKarkunFile(uploadId);
  });
}

/** Cancels a pending upload and removes anything already uploaded. */
export async function abortKarkunFileUpload(uploadId: string, user: ActingUser): Promise<void> {
  await runInTransaction(async () => {
    const upload = await KarkunFiles.findOneAsync({
      _id: { $eq: uploadId },
      status: KarkunFileStatus.PENDING,
    });
    if (!upload) throw hrError('NOT_FOUND', 'Upload not found.');
    if (upload.createdBy !== user._id) {
      throw hrError('FORBIDDEN', 'Only the user who started an upload can cancel it.');
    }
    await KarkunFiles.removeAsync({ _id: upload._id, status: KarkunFileStatus.PENDING });
    await afterCommit(() => deleteFilesQuietly([upload.fileKey]));
  });
}

/** A record's files, oldest first. */
export async function listKarkunFiles(
  ownerType: KarkunFileOwnerTypeValue,
  ownerId: string
): Promise<KarkunFileDocument[]> {
  return KarkunFiles.find(
    { ownerType, ownerId, status: KarkunFileStatus.READY },
    { sort: { createdAt: 1, _id: 1 } }
  ).fetchAsync();
}

/** A short-lived link that saves the file under its own name (or shows it inline). */
export async function getKarkunFileDownload(
  _id: string,
  { inline = false }: { inline?: boolean } = {}
): Promise<KarkunFileDownload> {
  const file = await getKarkunFile(_id);
  const url = await getFileUrl(file.fileKey, KARKUN_FILE_DOWNLOAD_URL_EXPIRY_SECONDS, {
    downloadFileName: file.fileName,
    inline,
  });
  return { url, fileName: file.fileName, mimeType: file.mimeType };
}

/** Permanently deletes a file and its stored copy. */
export async function deleteKarkunFile(_id: string, user: ActingUser): Promise<KarkunFileDocument> {
  return runInTransaction(async () => {
    const file = await getKarkunFile(_id);
    await requireOwner(file.ownerType as KarkunFileOwnerTypeValue, file.ownerId, { forWrite: true });
    await KarkunFiles.removeAsync({ _id: file._id, status: KarkunFileStatus.READY });
    await audit(file, OperationType.DELETE, user);
    await afterCommit(() => deleteFilesQuietly([file.fileKey]));
    return file;
  });
}

/**
 * Removes every file of a record that is being deleted, with their stored
 * copies once the transaction commits. Call it inside that transaction.
 */
export async function deleteOwnerKarkunFiles(
  ownerType: KarkunFileOwnerTypeValue,
  ownerId: string
): Promise<void> {
  const files = await KarkunFiles.find({ ownerType, ownerId }).fetchAsync();
  if (files.length === 0) return;
  await KarkunFiles.removeAsync({ ownerType, ownerId });
  await afterCommit(() => deleteFilesQuietly(files.map(file => file.fileKey)));
}

/** How many stored files each record has. */
export async function countKarkunFiles(
  ownerType: KarkunFileOwnerTypeValue,
  ownerIds: string[]
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (!ownerIds.length) return counts;
  const files = await KarkunFiles.find(
    { ownerType, ownerId: { $in: ownerIds }, status: KarkunFileStatus.READY },
    { fields: { ownerId: 1 } }
  ).fetchAsync();
  files.forEach(file => counts.set(file.ownerId, (counts.get(file.ownerId) ?? 0) + 1));
  return counts;
}
