import {
  AcknowledgementMethod,
  HrFileOwnerType,
} from 'meteor/idreesia-common/constants/hr/qms';
import { HrDocumentRevisions, HrFiles } from 'meteor/idreesia-common/server/collections/hr';

import { hrError } from '../hr-common/errors';
import { getPersonHrDocuments, recordHrDocumentAcknowledgements } from './documents';
import { getHrFileDownload, listHrFiles, type HrFileDownload } from './hr-files';
import {
  getCurrentEmployeePerson,
  karachiDate,
  requireCurrentEmployee,
  type SelfServiceUser,
} from './self-service';

/*
 * Employee self-service: the controlled documents that apply to the
 * signed-in employee (through their job or by name). They read the current
 * revision's files and acknowledge it themselves ('self'), the same record HR
 * makes when it records an acknowledgement for them.
 */

export interface MyHrDocumentFile {
  _id: string;
  name: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface MyHrDocument {
  documentId: string;
  documentNo: string;
  title: string;
  category: string;
  description: string | null;
  revisionNo: number | null;
  changeSummary: string | null;
  /** YYYY-MM-DD */
  effectiveDate: string | null;
  acknowledgedAt: Date | null;
  /** 'self' or 'hr-recorded' */
  acknowledgedMethod: string | null;
}

export interface MyHrDocumentDetail extends MyHrDocument {
  files: MyHrDocumentFile[];
}

type PersonDocumentEntry = Awaited<ReturnType<typeof getPersonHrDocuments>>[number];

async function toMyHrDocuments(entries: PersonDocumentEntry[]): Promise<MyHrDocument[]> {
  const revisionIds = entries
    .map(entry => entry.document.currentRevisionId)
    .filter((id): id is string => !!id);
  const revisions = (await HrDocumentRevisions.find({ _id: { $in: revisionIds } }).fetchAsync()) as Array<{
    _id: string;
    revisionNo?: number | null;
    changeSummary?: string | null;
  }>;
  const byId = new Map(revisions.map(revision => [revision._id, revision]));
  return entries.map(({ document, acknowledgement }) => {
    const revision = document.currentRevisionId ? byId.get(document.currentRevisionId) : undefined;
    return {
      documentId: document._id,
      documentNo: document.documentNo ?? '',
      title: document.title ?? '',
      category: document.category ?? '',
      description: document.description ?? null,
      revisionNo: revision?.revisionNo ?? null,
      changeSummary: revision?.changeSummary ?? null,
      effectiveDate: karachiDate(document.effectiveDate),
      acknowledgedAt: acknowledgement?.acknowledgedAt ?? null,
      acknowledgedMethod: acknowledgement?.method ?? null,
    };
  });
}

/** The employee's documents, those still to acknowledge first. */
export async function listMyHrDocuments(
  user: SelfServiceUser | null | undefined
): Promise<MyHrDocument[]> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return [];
  const documents = await toMyHrDocuments(await getPersonHrDocuments(person._id));
  return [
    ...documents.filter(document => !document.acknowledgedAt),
    ...documents.filter(document => document.acknowledgedAt),
  ];
}

/** One document that applies to the employee, or null. */
async function findMyDocument(personId: string, documentId: string) {
  const entries = await getPersonHrDocuments(personId);
  return entries.find(entry => entry.documentId === documentId) ?? null;
}

/** One of the employee's documents, with its current revision's files. */
export async function getMyHrDocument(
  user: SelfServiceUser | null | undefined,
  documentId: string
): Promise<MyHrDocumentDetail | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const entry = await findMyDocument(person._id, documentId);
  if (!entry) return null;
  const [document] = await toMyHrDocuments([entry]);
  const files = await listHrFiles(
    HrFileOwnerType.DOCUMENT_REVISION,
    entry.document.currentRevisionId as string
  );
  return {
    ...document,
    files: files.map(file => ({
      _id: file._id,
      name: file.name,
      fileName: file.fileName,
      mimeType: file.mimeType,
      size: file.size,
    })),
  };
}

/** The employee acknowledges the current revision of one of their documents. */
export async function acknowledgeMyHrDocument(
  user: SelfServiceUser | null | undefined,
  documentId: string
): Promise<MyHrDocumentDetail | null> {
  const { person, actingUser } = await requireCurrentEmployee(user);
  const entry = await findMyDocument(person._id, documentId);
  if (!entry) throw hrError('NOT_FOUND', 'Document not found.');
  if (!entry.acknowledgement) {
    await recordHrDocumentAcknowledgements(
      documentId,
      [person._id],
      new Date(),
      actingUser,
      AcknowledgementMethod.SELF
    );
  }
  return getMyHrDocument(user, documentId);
}

/** A link to a file of the current revision of one of the employee's documents. */
export async function getMyHrDocumentFileDownload(
  user: SelfServiceUser | null | undefined,
  documentId: string,
  fileId: string
): Promise<HrFileDownload | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const entry = await findMyDocument(person._id, documentId);
  if (!entry) return null;
  const file = await HrFiles.findOneAsync({
    _id: { $eq: fileId },
    ownerType: HrFileOwnerType.DOCUMENT_REVISION,
    ownerId: entry.document.currentRevisionId as string,
  });
  if (!file) return null;
  return getHrFileDownload(fileId, { inline: true });
}
