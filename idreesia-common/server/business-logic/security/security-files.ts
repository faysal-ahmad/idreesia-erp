import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  ALLOWED_SECURITY_FILE_TYPES,
  MAX_SECURITY_FILE_SIZE,
  OPEN_SECURITY_INCIDENT_STATUSES,
  SecurityInspectionStatus,
  SecurityLostFoundStatus,
  SecurityRestrictionStatus,
  SECURITY_FILE_DOWNLOAD_URL_EXPIRY_SECONDS,
  SECURITY_FILE_UPLOAD_URL_EXPIRY_SECONDS,
  SecurityFileOwnerType,
  SecurityFileStatus,
  type SecurityFileOwnerTypeValue,
} from 'meteor/idreesia-common/constants/security';
import {
  afterCommit,
  runInTransaction,
} from 'meteor/idreesia-common/server/collections';
import {
  SecurityFiles,
  SecurityDrills,
  SecurityIncidents,
  SecurityInspections,
  SecurityLostFoundItems,
  SecurityRestrictions,
  type SecurityFileDocument,
} from 'meteor/idreesia-common/server/collections/security';
import {
  deleteFiles,
  getFileExtension,
  getFileInfo,
  getFileUrl,
  getUploadUrl,
  StorageFolders,
} from 'meteor/idreesia-common/server/file-storage';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import { cleanText, requireText, type ActingUser } from './internal';

/*
 * Files kept against security records: an incident's evidence (photos,
 * video clips, CCTV snapshots, statements), photos of people on the ban /
 * watch list and of lost and found items. They go straight to object
 * storage under StorageFolders.SecurityFiles (never Attachments) and are
 * served through short-lived presigned URLs.
 *
 * An upload takes three steps: createSecurityFileUpload hands out a URL, the
 * browser PUTs the file to it, then completeSecurityFileUpload checks what
 * was stored and makes the file visible. Once its record is finished (an
 * incident closed or cancelled, a restriction lifted, an item returned or
 * disposed of), a file can't be added or deleted.
 */

interface OwnerRule {
  collection: { findOneAsync(selector: object): Promise<unknown> };
  // Throws when the record's files can't be added or removed any more.
  assertWritable?(owner: unknown): void;
}

const OWNERS: Record<SecurityFileOwnerTypeValue, OwnerRule> = {
  [SecurityFileOwnerType.INCIDENT]: {
    collection: SecurityIncidents,
    assertWritable: owner => {
      const status = (owner as { status?: string }).status ?? '';
      if (!(OPEN_SECURITY_INCIDENT_STATUSES as string[]).includes(status)) {
        throw securityError('CONFLICT', "A closed or cancelled incident's files can not change.");
      }
    },
  },
  [SecurityFileOwnerType.RESTRICTION]: {
    collection: SecurityRestrictions,
    assertWritable: owner => {
      if ((owner as { status?: string }).status === SecurityRestrictionStatus.LIFTED) {
        throw securityError('CONFLICT', "A lifted restriction's files can not change.");
      }
    },
  },
  [SecurityFileOwnerType.LOST_FOUND_ITEM]: {
    collection: SecurityLostFoundItems,
    assertWritable: owner => {
      const status = (owner as { status?: string }).status;
      if (status === SecurityLostFoundStatus.RETURNED || status === SecurityLostFoundStatus.DISPOSED) {
        throw securityError('CONFLICT', "A returned or disposed item's photos can not change.");
      }
    },
  },
  [SecurityFileOwnerType.INSPECTION]: {
    collection: SecurityInspections,
    assertWritable: owner => {
      if ((owner as { status?: string }).status === SecurityInspectionStatus.CANCELLED) {
        throw securityError('CONFLICT', "A cancelled inspection's files can not change.");
      }
    },
  },
  [SecurityFileOwnerType.DRILL]: {
    collection: SecurityDrills,
  },
};

const MIME_TYPE_PATTERN = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/;

const isMimeTypeAllowed = (mimeType: string) =>
  ALLOWED_SECURITY_FILE_TYPES.some(pattern =>
    pattern.endsWith('/*')
      ? mimeType.startsWith(pattern.slice(0, -1))
      : mimeType === pattern
  );

export interface SecurityFileUploadInput {
  ownerType: SecurityFileOwnerTypeValue;
  ownerId: string;
  fileName: string;
  mimeType: string;
  /** Exact size in bytes of the file that will be uploaded. */
  size: number;
  /** Defaults to the file name. */
  name?: string | null;
}

export interface SecurityFileUploadTicket {
  uploadId: string;
  /** PUT the file here with the given Content-Type. */
  url: string;
  contentType: string;
}

export interface SecurityFileDownload {
  url: string;
  fileName: string;
  mimeType: string;
}

function normalizeFile({
  fileName,
  mimeType,
  size,
}: Pick<SecurityFileUploadInput, 'fileName' | 'mimeType' | 'size'>) {
  const name = requireText(fileName, 'The file name', 255);
  if (name === '.' || name === '..' || /[/\\]/.test(name)) {
    throw securityError('BAD_USER_INPUT', 'The file name contains invalid characters.');
  }
  const type = (mimeType ?? '').split(';')[0].trim().toLowerCase();
  if (!MIME_TYPE_PATTERN.test(type)) {
    throw securityError('BAD_USER_INPUT', 'A valid file type is required.');
  }
  if (!isMimeTypeAllowed(type)) {
    throw securityError('BAD_USER_INPUT', `Files of type ${type} can't be added.`);
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw securityError('BAD_USER_INPUT', 'A valid file size is required.');
  }
  if (size > MAX_SECURITY_FILE_SIZE) {
    throw securityError(
      'BAD_USER_INPUT',
      `Files can be at most ${MAX_SECURITY_FILE_SIZE / (1024 * 1024)} MB.`
    );
  }
  return { fileName: name, mimeType: type };
}

async function requireOwner(
  ownerType: SecurityFileOwnerTypeValue,
  ownerId: string,
  { forWrite = false }: { forWrite?: boolean } = {}
) {
  const rule = OWNERS[ownerType];
  if (!rule) throw securityError('BAD_USER_INPUT', 'That can not have files.');
  const owner = await rule.collection.findOneAsync({ _id: { $eq: ownerId } });
  if (!owner) throw securityError('NOT_FOUND', 'The record was not found.');
  if (forWrite) rule.assertWritable?.(owner);
}

const fileKeyOf = (
  ownerType: string,
  ownerId: string,
  fileId: string,
  fileName: string,
  mimeType: string
) =>
  `${StorageFolders.SecurityFiles}/${ownerType}/${ownerId}/${fileId}.${getFileExtension(fileName, mimeType)}`;

async function deleteFilesQuietly(keys: string[]) {
  if (!keys.length) return;
  try {
    await deleteFiles(keys);
  } catch (error) {
    // A leftover file is harmless, so it is only reported.
    // eslint-disable-next-line no-console
    console.error(`[security] Could not delete ${keys.length} stored files`, error);
  }
}

const audit = (
  file: Pick<SecurityFileDocument, '_id' | 'ownerType' | 'ownerId' | 'name'>,
  operationType: string,
  user: ActingUser
) =>
  createAuditLog({
    entityId: file._id,
    entityType: EntityType.SECURITY_FILE,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues: { ownerType: file.ownerType, ownerId: file.ownerId, name: file.name },
  });

/** A stored (not pending) file. */
export async function getSecurityFile(_id: string): Promise<SecurityFileDocument> {
  const file = await SecurityFiles.findOneAsync({
    _id: { $eq: _id },
    status: SecurityFileStatus.READY,
  });
  if (!file) throw securityError('NOT_FOUND', 'File not found.');
  return file;
}

/** Starts an upload: returns the URL the browser PUTs the file to. */
export async function createSecurityFileUpload(
  input: SecurityFileUploadInput,
  user: ActingUser
): Promise<SecurityFileUploadTicket> {
  const { fileName, mimeType } = normalizeFile(input);
  await requireOwner(input.ownerType, input.ownerId, { forWrite: true });
  const name = requireText(cleanText(input.name) ?? fileName, 'The file name', 255);

  const uploadId = Random.id();
  const fileKey = fileKeyOf(input.ownerType, input.ownerId, uploadId, fileName, mimeType);
  const url = await getUploadUrl(fileKey, mimeType, SECURITY_FILE_UPLOAD_URL_EXPIRY_SECONDS);
  const now = new Date();
  await SecurityFiles.insertAsync({
    _id: uploadId,
    ownerType: input.ownerType,
    ownerId: input.ownerId,
    name,
    fileName,
    mimeType,
    size: input.size,
    fileKey,
    status: SecurityFileStatus.PENDING,
    uploadExpiresAt: new Date(now.getTime() + SECURITY_FILE_UPLOAD_URL_EXPIRY_SECONDS * 1000),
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
export async function completeSecurityFileUpload(
  uploadId: string,
  user: ActingUser
): Promise<SecurityFileDocument> {
  return runInTransaction(async () => {
    const upload = await SecurityFiles.findOneAsync({
      _id: { $eq: uploadId },
      status: SecurityFileStatus.PENDING,
    });
    if (!upload) throw securityError('NOT_FOUND', 'Upload not found.');
    if (upload.createdBy !== user._id) {
      throw securityError('FORBIDDEN', 'Only the user who started an upload can finish it.');
    }
    if (upload.uploadExpiresAt && upload.uploadExpiresAt <= new Date()) {
      throw securityError('BAD_USER_INPUT', 'The upload has expired. Start again.');
    }
    await requireOwner(upload.ownerType as SecurityFileOwnerTypeValue, upload.ownerId, {
      forWrite: true,
    });
    const info = await getFileInfo(upload.fileKey);
    if (!info) throw securityError('BAD_USER_INPUT', 'The file has not been uploaded yet.');
    if (info.size !== upload.size) {
      throw securityError(
        'BAD_USER_INPUT',
        `The uploaded file is ${info.size} bytes, not the ${upload.size} declared.`
      );
    }
    const changed = await SecurityFiles.updateAsync(
      { _id: upload._id, status: SecurityFileStatus.PENDING },
      {
        $set: { status: SecurityFileStatus.READY, updatedAt: new Date(), updatedBy: user._id },
        $unset: { uploadExpiresAt: 1 },
      }
    );
    if (!changed) throw securityError('CONFLICT', 'The upload was already completed or aborted.');
    await audit(upload, OperationType.CREATE, user);
    return getSecurityFile(uploadId);
  });
}

/** Cancels a pending upload and removes anything already uploaded. */
export async function abortSecurityFileUpload(uploadId: string, user: ActingUser): Promise<void> {
  await runInTransaction(async () => {
    const upload = await SecurityFiles.findOneAsync({
      _id: { $eq: uploadId },
      status: SecurityFileStatus.PENDING,
    });
    if (!upload) throw securityError('NOT_FOUND', 'Upload not found.');
    if (upload.createdBy !== user._id) {
      throw securityError('FORBIDDEN', 'Only the user who started an upload can cancel it.');
    }
    await SecurityFiles.removeAsync({ _id: upload._id, status: SecurityFileStatus.PENDING });
    await afterCommit(() => deleteFilesQuietly([upload.fileKey]));
  });
}

/** A record's files, oldest first. */
export async function listSecurityFiles(
  ownerType: SecurityFileOwnerTypeValue,
  ownerId: string
): Promise<SecurityFileDocument[]> {
  return SecurityFiles.find(
    { ownerType, ownerId, status: SecurityFileStatus.READY },
    { sort: { createdAt: 1, _id: 1 } }
  ).fetchAsync();
}

/** A short-lived link that saves the file under its own name (or shows it inline). */
export async function getSecurityFileDownload(
  _id: string,
  { inline = false }: { inline?: boolean } = {}
): Promise<SecurityFileDownload> {
  const file = await getSecurityFile(_id);
  const url = await getFileUrl(file.fileKey, SECURITY_FILE_DOWNLOAD_URL_EXPIRY_SECONDS, {
    downloadFileName: file.fileName,
    inline,
  });
  return { url, fileName: file.fileName, mimeType: file.mimeType };
}

/** Permanently deletes a file and its stored copy. */
export async function deleteSecurityFile(_id: string, user: ActingUser): Promise<SecurityFileDocument> {
  return runInTransaction(async () => {
    const file = await getSecurityFile(_id);
    await requireOwner(file.ownerType as SecurityFileOwnerTypeValue, file.ownerId, { forWrite: true });
    await SecurityFiles.removeAsync({ _id: file._id, status: SecurityFileStatus.READY });
    await audit(file, OperationType.DELETE, user);
    await afterCommit(() => deleteFilesQuietly([file.fileKey]));
    return file;
  });
}

/**
 * Removes every file of a record that is being deleted, with their stored
 * copies once the transaction commits. Call it inside that transaction.
 */
export async function deleteOwnerSecurityFiles(
  ownerType: SecurityFileOwnerTypeValue,
  ownerId: string
): Promise<void> {
  const files = await SecurityFiles.find({ ownerType, ownerId }).fetchAsync();
  if (files.length === 0) return;
  await SecurityFiles.removeAsync({ ownerType, ownerId });
  await afterCommit(() => deleteFilesQuietly(files.map(file => file.fileKey)));
}

/** How many stored files each record has. */
export async function countSecurityFiles(
  ownerType: SecurityFileOwnerTypeValue,
  ownerIds: string[]
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (!ownerIds.length) return counts;
  const files = await SecurityFiles.find(
    { ownerType, ownerId: { $in: ownerIds }, status: SecurityFileStatus.READY },
    { fields: { ownerId: 1 } }
  ).fetchAsync();
  files.forEach(file => counts.set(file.ownerId, (counts.get(file.ownerId) ?? 0) + 1));
  return counts;
}
