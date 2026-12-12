import { AcknowledgementMethod } from 'meteor/idreesia-common/constants/hr/qms';
import { HrDocumentRevisions } from 'meteor/idreesia-common/server/collections/hr';

import { hrError } from '../hr-common/errors';
import { getPersonHrDocuments, recordHrDocumentAcknowledgements } from './documents';
import {
  getCurrentEmployeePerson,
  karachiDate,
  requireCurrentEmployee,
  type SelfServiceUser,
} from './self-service';

/*
 * Employee self-service: the controlled documents that apply to the
 * signed-in employee (through their job or by name). They read the current
 * revision's text (English, and Urdu when there is one) and acknowledge it
 * themselves ('self'), the same record HR makes when it records an
 * acknowledgement for them.
 */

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
  /** The current revision's text in Markdown: English, and Urdu when there is one. */
  englishContent: string | null;
  urduContent: string | null;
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

/** One of the employee's documents, with its current revision's text in both languages. */
export async function getMyHrDocument(
  user: SelfServiceUser | null | undefined,
  documentId: string
): Promise<MyHrDocumentDetail | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const entry = await findMyDocument(person._id, documentId);
  if (!entry) return null;
  const [document] = await toMyHrDocuments([entry]);
  const revision = await HrDocumentRevisions.findOneAsync(entry.document.currentRevisionId as string, {
    fields: { englishContent: 1, urduContent: 1 },
  });
  return {
    ...document,
    englishContent: revision?.englishContent ?? null,
    urduContent: revision?.urduContent ?? null,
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
