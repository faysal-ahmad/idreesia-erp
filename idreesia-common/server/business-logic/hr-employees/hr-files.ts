import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  ALLOWED_HR_FILE_TYPES,
  HR_FILE_DOWNLOAD_URL_EXPIRY_SECONDS,
  HR_FILE_UPLOAD_URL_EXPIRY_SECONDS,
  AppraisalStatus,
  HrAuditStatus,
  HrDocumentRevisionStatus,
  OPEN_NCR_STATUSES,
  HrFileOwnerType,
  HrFileStatus,
  MAX_HR_FILE_SIZE,
  type HrFileOwnerTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import {
  afterCommit,
  runInTransaction,
} from 'meteor/idreesia-common/server/collections';
import {
  Appraisals,
  DisciplinaryActions,
  EmployeeCompetences,
  HrAudits,
  HrDocumentRevisions,
  HrFiles,
  Ncrs,
  TrainingSessions,
  type HrFileDocument,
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
 * Files HR keeps against its quality records: evidence of a competence, a
 * training session's attendance sheet. They go straight to object storage
 * under StorageFolders.HrFiles (never Attachments or the DMS) and are served
 * through short-lived presigned URLs.
 *
 * An upload takes three steps: createHrFileUpload hands out a URL, the
 * browser PUTs the file to it, then completeHrFileUpload checks what was
 * stored and makes the file visible.
 */

interface OwnerRule {
  collection: { findOneAsync(selector: object): Promise<unknown> };
  // Throws when the record's files can't be added or removed any more.
  assertWritable?(owner: unknown): void;
}

const OWNERS: Record<HrFileOwnerTypeValue, OwnerRule> = {
  [HrFileOwnerType.COMPETENCE]: { collection: EmployeeCompetences },
  [HrFileOwnerType.TRAINING_SESSION]: { collection: TrainingSessions },
  // A revision's files are what gets approved: they are fixed once submitted.
  [HrFileOwnerType.DOCUMENT_REVISION]: {
    collection: HrDocumentRevisions,
    assertWritable: owner => {
      if ((owner as { status?: string }).status !== HrDocumentRevisionStatus.DRAFT) {
        throw hrError('CONFLICT', "A revision's files can only change while it is a draft.");
      }
    },
  },
  [HrFileOwnerType.APPRAISAL]: {
    collection: Appraisals,
    assertWritable: owner => {
      const { status } = owner as { status?: string };
      if (status === AppraisalStatus.CLOSED || status === AppraisalStatus.CANCELLED) {
        throw hrError('CONFLICT', 'A closed or cancelled appraisal\'s files can not change.');
      }
    },
  },
  [HrFileOwnerType.NCR]: {
    collection: Ncrs,
    assertWritable: owner => {
      if (!(OPEN_NCR_STATUSES as string[]).includes((owner as { status?: string }).status ?? '')) {
        throw hrError('CONFLICT', 'A closed or cancelled NCR\'s files can not change.');
      }
    },
  },
  [HrFileOwnerType.DISCIPLINARY]: { collection: DisciplinaryActions },
  [HrFileOwnerType.AUDIT]: {
    collection: HrAudits,
    assertWritable: owner => {
      const { status } = owner as { status?: string };
      if (status === HrAuditStatus.COMPLETED || status === HrAuditStatus.CANCELLED) {
        throw hrError('CONFLICT', 'A completed or cancelled audit\'s files can not change.');
      }
    },
  },
};

const MIME_TYPE_PATTERN = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/;

const isMimeTypeAllowed = (mimeType: string) =>
  ALLOWED_HR_FILE_TYPES.some(pattern =>
    pattern.endsWith('/*')
      ? mimeType.startsWith(pattern.slice(0, -1))
      : mimeType === pattern
  );

export interface HrFileUploadInput {
  ownerType: HrFileOwnerTypeValue;
  ownerId: string;
  fileName: string;
  mimeType: string;
  /** Exact size in bytes of the file that will be uploaded. */
  size: number;
  /** Defaults to the file name. */
  name?: string | null;
}

export interface HrFileUploadTicket {
  uploadId: string;
  /** PUT the file here with the given Content-Type. */
  url: string;
  contentType: string;
}

export interface HrFileDownload {
  url: string;
  fileName: string;
  mimeType: string;
}

function normalizeFile({
  fileName,
  mimeType,
  size,
}: Pick<HrFileUploadInput, 'fileName' | 'mimeType' | 'size'>) {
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
  if (size > MAX_HR_FILE_SIZE) {
    throw hrError(
      'BAD_USER_INPUT',
      `Files can be at most ${MAX_HR_FILE_SIZE / (1024 * 1024)} MB.`
    );
  }
  return { fileName: name, mimeType: type };
}

async function requireOwner(
  ownerType: HrFileOwnerTypeValue,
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
  `${StorageFolders.HrFiles}/${ownerType}/${ownerId}/${fileId}.${getFileExtension(fileName, mimeType)}`;

async function deleteFilesQuietly(keys: string[]) {
  if (!keys.length) return;
  try {
    await deleteFiles(keys);
  } catch (error) {
    // A leftover file is harmless, so it is only reported.
    // eslint-disable-next-line no-console
    console.error(`[hr] Could not delete ${keys.length} stored files`, error);
  }
}

const audit = (
  file: Pick<HrFileDocument, '_id' | 'ownerType' | 'ownerId' | 'name'>,
  operationType: string,
  user: ActingUser
) =>
  createAuditLog({
    entityId: file._id,
    entityType: EntityType.HR_FILE,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues: { ownerType: file.ownerType, ownerId: file.ownerId, name: file.name },
  });

/** A stored (not pending) file. */
export async function getHrFile(_id: string): Promise<HrFileDocument> {
  const file = await HrFiles.findOneAsync({
    _id: { $eq: _id },
    status: HrFileStatus.READY,
  });
  if (!file) throw hrError('NOT_FOUND', 'File not found.');
  return file;
}

/** Starts an upload: returns the URL the browser PUTs the file to. */
export async function createHrFileUpload(
  input: HrFileUploadInput,
  user: ActingUser
): Promise<HrFileUploadTicket> {
  const { fileName, mimeType } = normalizeFile(input);
  await requireOwner(input.ownerType, input.ownerId, { forWrite: true });
  const name = requireText(cleanText(input.name) ?? fileName, 'The file name', 255);

  const uploadId = Random.id();
  const fileKey = fileKeyOf(input.ownerType, input.ownerId, uploadId, fileName, mimeType);
  const url = await getUploadUrl(fileKey, mimeType, HR_FILE_UPLOAD_URL_EXPIRY_SECONDS);
  const now = new Date();
  await HrFiles.insertAsync({
    _id: uploadId,
    ownerType: input.ownerType,
    ownerId: input.ownerId,
    name,
    fileName,
    mimeType,
    size: input.size,
    fileKey,
    status: HrFileStatus.PENDING,
    uploadExpiresAt: new Date(now.getTime() + HR_FILE_UPLOAD_URL_EXPIRY_SECONDS * 1000),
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
export async function completeHrFileUpload(
  uploadId: string,
  user: ActingUser
): Promise<HrFileDocument> {
  return runInTransaction(async () => {
    const upload = await HrFiles.findOneAsync({
      _id: { $eq: uploadId },
      status: HrFileStatus.PENDING,
    });
    if (!upload) throw hrError('NOT_FOUND', 'Upload not found.');
    if (upload.createdBy !== user._id) {
      throw hrError('FORBIDDEN', 'Only the user who started an upload can finish it.');
    }
    if (upload.uploadExpiresAt && upload.uploadExpiresAt <= new Date()) {
      throw hrError('BAD_USER_INPUT', 'The upload has expired. Start again.');
    }
    await requireOwner(upload.ownerType as HrFileOwnerTypeValue, upload.ownerId, {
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
    const changed = await HrFiles.updateAsync(
      { _id: upload._id, status: HrFileStatus.PENDING },
      {
        $set: { status: HrFileStatus.READY, updatedAt: new Date(), updatedBy: user._id },
        $unset: { uploadExpiresAt: 1 },
      }
    );
    if (!changed) throw hrError('CONFLICT', 'The upload was already completed or aborted.');
    await audit(upload, OperationType.CREATE, user);
    return getHrFile(uploadId);
  });
}

/** Cancels a pending upload and removes anything already uploaded. */
export async function abortHrFileUpload(uploadId: string, user: ActingUser): Promise<void> {
  await runInTransaction(async () => {
    const upload = await HrFiles.findOneAsync({
      _id: { $eq: uploadId },
      status: HrFileStatus.PENDING,
    });
    if (!upload) throw hrError('NOT_FOUND', 'Upload not found.');
    if (upload.createdBy !== user._id) {
      throw hrError('FORBIDDEN', 'Only the user who started an upload can cancel it.');
    }
    await HrFiles.removeAsync({ _id: upload._id, status: HrFileStatus.PENDING });
    await afterCommit(() => deleteFilesQuietly([upload.fileKey]));
  });
}

/** A record's files, oldest first. */
export async function listHrFiles(
  ownerType: HrFileOwnerTypeValue,
  ownerId: string
): Promise<HrFileDocument[]> {
  return HrFiles.find(
    { ownerType, ownerId, status: HrFileStatus.READY },
    { sort: { createdAt: 1, _id: 1 } }
  ).fetchAsync();
}

/** A short-lived link that saves the file under its own name (or shows it inline). */
export async function getHrFileDownload(
  _id: string,
  { inline = false }: { inline?: boolean } = {}
): Promise<HrFileDownload> {
  const file = await getHrFile(_id);
  const url = await getFileUrl(file.fileKey, HR_FILE_DOWNLOAD_URL_EXPIRY_SECONDS, {
    downloadFileName: file.fileName,
    inline,
  });
  return { url, fileName: file.fileName, mimeType: file.mimeType };
}

/** Permanently deletes a file and its stored copy. */
export async function deleteHrFile(_id: string, user: ActingUser): Promise<HrFileDocument> {
  return runInTransaction(async () => {
    const file = await getHrFile(_id);
    await requireOwner(file.ownerType as HrFileOwnerTypeValue, file.ownerId, { forWrite: true });
    await HrFiles.removeAsync({ _id: file._id, status: HrFileStatus.READY });
    await audit(file, OperationType.DELETE, user);
    await afterCommit(() => deleteFilesQuietly([file.fileKey]));
    return file;
  });
}

/**
 * Removes every file of a record that is being deleted, with their stored
 * copies once the transaction commits. Call it inside that transaction.
 */
export async function deleteOwnerHrFiles(
  ownerType: HrFileOwnerTypeValue,
  ownerId: string
): Promise<void> {
  const files = await HrFiles.find({ ownerType, ownerId }).fetchAsync();
  if (files.length === 0) return;
  await HrFiles.removeAsync({ ownerType, ownerId });
  await afterCommit(() => deleteFilesQuietly(files.map(file => file.fileKey)));
}

/** How many stored files each record has. */
export async function countHrFiles(
  ownerType: HrFileOwnerTypeValue,
  ownerIds: string[]
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (!ownerIds.length) return counts;
  const files = await HrFiles.find(
    { ownerType, ownerId: { $in: ownerIds }, status: HrFileStatus.READY },
    { fields: { ownerId: 1 } }
  ).fetchAsync();
  files.forEach(file => counts.set(file.ownerId, (counts.get(file.ownerId) ?? 0) + 1));
  return counts;
}
