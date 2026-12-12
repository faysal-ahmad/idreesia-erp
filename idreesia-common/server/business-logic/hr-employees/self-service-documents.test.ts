import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  HrDocumentAcknowledgements,
  HrDocumentRevisions,
  Jobs,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  approveHrDocumentRevision,
  createHrDocument,
  saveHrDocumentRevisionContent,
  setHrDocumentAssignments,
  submitHrDocumentRevision,
} from './documents';
import {
  acknowledgeMyHrDocument,
  getMyHrDocument,
  listMyHrDocuments,
} from './self-service-documents';

const hr = { _id: 'u-hr' };
const ali = { _id: 'u-ali', personId: 'ali' };
const omar = { _id: 'u-omar', personId: 'omar' };

/** A document for cooks, with an approved revision in English and Urdu. */
const cookDocument = async (documentNo: string) => {
  const document = await createHrDocument(
    { documentNo, title: `Title ${documentNo}`, category: 'policy', reviewIntervalMonths: 12 },
    hr
  );
  const revision = await HrDocumentRevisions.findOneAsync({ documentId: document!._id });
  await saveHrDocumentRevisionContent(
    revision!._id,
    revision!.version,
    `${documentNo} in English`,
    `${documentNo} اردو میں`,
    hr
  );
  await submitHrDocumentRevision(revision!._id, hr);
  await approveHrDocumentRevision(revision!._id, new Date('2024-06-01T00:00:00Z'), hr);
  await setHrDocumentAssignments(document!._id, ['cook'], [], hr);
  return document!._id;
};

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  await Jobs.insertAsync({ _id: 'guard', name: 'Guard' } as any);
  await People.insertAsync({ _id: 'ali', isEmployee: true, sharedData: { name: 'Ali' }, employeeData: { jobId: 'cook' } } as any);
  await People.insertAsync({ _id: 'omar', isEmployee: true, sharedData: { name: 'Omar' }, employeeData: { jobId: 'guard' } } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('my documents', () => {
  it('lists only the documents that apply to me, those to acknowledge first', async () => {
    const first = await cookDocument('HR-1');
    const second = await cookDocument('HR-2');
    await acknowledgeMyHrDocument(ali, first);

    expect((await listMyHrDocuments(ali)).map(document => document.documentId)).toEqual([second, first]);
    expect(await listMyHrDocuments(omar)).toEqual([]);
    expect(await getMyHrDocument(omar, first)).toBeNull();
  });

  it('opens a document with its text in both languages, and acknowledges it as self, once', async () => {
    const documentId = await cookDocument('HR-1');
    const document = await getMyHrDocument(ali, documentId);
    expect(document).toMatchObject({ documentNo: 'HR-1', revisionNo: 1, acknowledgedAt: null });
    expect(document).toMatchObject({ englishContent: 'HR-1 in English', urduContent: 'HR-1 اردو میں' });

    const acknowledged = await acknowledgeMyHrDocument(ali, documentId);
    expect(acknowledged).toMatchObject({ acknowledgedMethod: 'self' });
    await acknowledgeMyHrDocument(ali, documentId);
    expect(
      await HrDocumentAcknowledgements.find({ documentId, personId: 'ali' }).fetchAsync()
    ).toEqual([expect.objectContaining({ method: 'self', recordedBy: 'u-ali' })]);

    await expect(acknowledgeMyHrDocument(omar, documentId)).rejects.toThrow('not found');
  });
});
