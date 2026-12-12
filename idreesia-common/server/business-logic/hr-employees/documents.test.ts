import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  HrDocumentRevisions,
  HrDocuments,
  Jobs,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  approveHrDocumentRevision,
  countPendingHrDocumentRevisions,
  createHrDocument,
  createHrDocumentRevision,
  getHrDocumentAcknowledgementStatus,
  getHrDocumentAcknowledgementSummary,
  getPersonHrDocuments,
  markHrDocumentObsolete,
  recordHrDocumentAcknowledgements,
  recordHrDocumentReview,
  returnHrDocumentRevision,
  saveHrDocumentRevisionContent,
  searchHrDocuments,
  searchPendingHrDocumentRevisions,
  setHrDocumentAssignments,
  submitHrDocumentRevision,
  updateHrDocument,
  withdrawHrDocumentRevision,
} from './documents';

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

let documentId: string;

const person = (id: string, jobId: string, isEmployee = true) =>
  People.insertAsync({ _id: id, isEmployee, sharedData: { name: id }, employeeData: { jobId } } as any);

/** Writes a draft's English text, which is what submitting needs. */
const addText = async (revisionId: string, english = 'Keep it clean.', urdu: string | null = null) => {
  const revision = await HrDocumentRevisions.findOneAsync(revisionId);
  return saveHrDocumentRevisionContent(revisionId, revision!.version, english, urdu, user);
};

/** The empty draft a new document starts with. */
const firstDraft = (docId = documentId) =>
  HrDocumentRevisions.findOneAsync({ documentId: docId, revisionNo: 1 });

/** A revision taken through to approval. */
const approvedRevision = async (effectiveDate = '2024-06-01') => {
  const revision = await firstDraft();
  await addText(revision!._id);
  await submitHrDocumentRevision(revision!._id, user);
  return approveHrDocumentRevision(revision!._id, day(effectiveDate), user);
};

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await Jobs.insertAsync({ _id: 'cook', name: 'Cook' } as any);
  await Jobs.insertAsync({ _id: 'guard', name: 'Guard' } as any);
  await person('ali', 'cook');
  await person('bilal', 'cook');
  await person('omar', 'guard');
  await person('gone', 'cook', false);
  documentId = (await createHrDocument(
    {
      documentNo: 'HR-POL-001',
      title: 'Code of Conduct',
      category: 'code-of-conduct',
      reviewIntervalMonths: 12,
    },
    user
  ))!._id;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('documents', () => {
  it('refuses a duplicate number, whatever its case, and a bad interval', async () => {
    await expect(
      createHrDocument(
        { documentNo: 'hr-pol-001', title: 'X', category: 'policy', reviewIntervalMonths: 12 },
        user
      )
    ).rejects.toThrow(/already a document numbered HR-POL-001/);
    await expect(
      createHrDocument(
        { documentNo: 'HR-2', title: 'X', category: 'policy', reviewIntervalMonths: 0 },
        user
      )
    ).rejects.toThrow(/1 to 120 months/);
  });

  it('refuses a stale edit, and moves the review date when the interval changes', async () => {
    await approvedRevision();
    const document = await HrDocuments.findOneAsync(documentId);
    const updated = await updateHrDocument(
      documentId,
      document!.version,
      { documentNo: 'HR-POL-001', title: 'Code of Conduct', category: 'policy', reviewIntervalMonths: 6 },
      user
    );
    expect(updated!.reviewDueDate).toEqual(day('2024-12-01'));
    await expect(
      updateHrDocument(
        documentId,
        document!.version,
        { documentNo: 'HR-POL-001', title: 'X', category: 'policy', reviewIntervalMonths: 6 },
        user
      )
    ).rejects.toThrow(/changed by someone else/);
  });

  it('can only be made obsolete with no open revision', async () => {
    const revision = await firstDraft();
    await expect(markHrDocumentObsolete(documentId, user)).rejects.toThrow(/Withdraw the open revision/);
    await withdrawHrDocumentRevision(revision!._id, user);
    const obsolete = await markHrDocumentObsolete(documentId, user);
    expect(obsolete!.status).toBe('obsolete');
    await expect(createHrDocumentRevision(documentId, null, user)).rejects.toThrow(/obsolete/);
  });

  it('finds documents by text and by review due', async () => {
    await approvedRevision('2023-01-01');
    expect((await searchHrDocuments({ text: 'conduct' })).totalResults).toBe(1);
    expect((await searchHrDocuments({ reviewDue: true })).totalResults).toBe(1);
    await recordHrDocumentReview(documentId, day('2024-06-10'), 'Still right', user);
    expect((await searchHrDocuments({ reviewDue: true })).totalResults).toBe(0);
    expect((await HrDocuments.findOneAsync(documentId))!.reviewDueDate).toEqual(day('2025-06-10'));
  });
});

describe('revisions', () => {
  it('starts a new document with an empty draft', async () => {
    const first = await firstDraft();
    expect(first).toMatchObject({ status: 'draft', revisionNo: 1 });
    expect(first!.englishContent).toBeUndefined();
    expect(first!.urduContent).toBeUndefined();
    expect(await HrDocumentRevisions.find({ documentId }).countAsync()).toBe(1);
  });

  it('numbers revisions and allows only one open at a time', async () => {
    const first = await firstDraft();
    await expect(createHrDocumentRevision(documentId, null, user)).rejects.toThrow(/Revision 1 is still open/);
    await withdrawHrDocumentRevision(first!._id, user);
    expect((await createHrDocumentRevision(documentId, null, user))!.revisionNo).toBe(2);
  });

  it('needs the English text to submit; the Urdu text alone is not enough', async () => {
    const revision = await firstDraft();
    await expect(submitHrDocumentRevision(revision!._id, user)).rejects.toThrow(/Write the English text/);
    await addText(revision!._id, '', 'صفائی رکھیں۔');
    await expect(submitHrDocumentRevision(revision!._id, user)).rejects.toThrow(/Write the English text/);
    await addText(revision!._id, 'Keep it clean.', 'صفائی رکھیں۔');
    expect(await submitHrDocumentRevision(revision!._id, user, '  First issue. ')).toMatchObject({
      status: 'submitted',
      changeSummary: 'First issue.',
    });
  });

  it('saves both languages on a draft, cleaned, and only while it is a draft', async () => {
    const revision = await firstDraft();
    const saved = await saveHrDocumentRevisionContent(
      revision!._id,
      revision!.version,
      '# Purpose  \r\nKeep the kitchen clean.\r\n\r\n',
      '## مقصد  \r\nباورچی خانہ صاف رکھیں۔',
      user
    );
    expect(saved!.englishContent).toBe('# Purpose\nKeep the kitchen clean.');
    expect(saved!.urduContent).toBe('## مقصد\nباورچی خانہ صاف رکھیں۔');
    expect(saved!.englishUpdatedAt).toEqual(new Date('2024-06-15T10:00:00Z'));
    expect(saved!.urduUpdatedAt).toEqual(new Date('2024-06-15T10:00:00Z'));
    // An old version is someone else's edit.
    await expect(
      saveHrDocumentRevisionContent(revision!._id, revision!.version, 'Other text', null, user)
    ).rejects.toThrow(/changed by someone else/);
    await submitHrDocumentRevision(revision!._id, user);
    await expect(
      saveHrDocumentRevisionContent(revision!._id, saved!.version, 'Late edit', null, user)
    ).rejects.toThrow(/Only a draft/);
  });

  it('moves a language\'s updated time only when its text changes', async () => {
    const revision = await firstDraft();
    const first = await addText(revision!._id, 'English', 'اردو');
    vi.setSystemTime(new Date('2024-06-16T10:00:00Z'));
    const second = await saveHrDocumentRevisionContent(
      revision!._id,
      first!.version,
      'English, changed',
      'اردو',
      user
    );
    expect(second!.englishUpdatedAt).toEqual(new Date('2024-06-16T10:00:00Z'));
    expect(second!.urduUpdatedAt).toEqual(new Date('2024-06-15T10:00:00Z'));
  });

  it('gives both languages the same updated time when they were made to match', async () => {
    const revision = await firstDraft();
    const first = await addText(revision!._id, 'English', 'اردو');
    vi.setSystemTime(new Date('2024-06-16T10:00:00Z'));
    // The English was updated from the Urdu: only the English text changed.
    const second = await saveHrDocumentRevisionContent(
      revision!._id,
      first!.version,
      'English, from the Urdu',
      'اردو',
      user,
      true
    );
    expect(second!.englishUpdatedAt).toEqual(new Date('2024-06-16T10:00:00Z'));
    expect(second!.urduUpdatedAt).toEqual(new Date('2024-06-16T10:00:00Z'));
  });

  it('starts a new revision from the current revision\'s text in both languages', async () => {
    const first = await firstDraft();
    await addText(first!._id, 'Version one', 'پہلا نسخہ');
    await submitHrDocumentRevision(first!._id, user);
    await approveHrDocumentRevision(first!._id, day('2024-06-01'), user);
    const second = await createHrDocumentRevision(documentId, null, user);
    expect(second).toMatchObject({
      englishContent: 'Version one',
      urduContent: 'پہلا نسخہ',
      englishUpdatedAt: new Date('2024-06-15T10:00:00Z'),
      urduUpdatedAt: new Date('2024-06-15T10:00:00Z'),
    });
  });

  it('clears an empty language', async () => {
    const revision = await firstDraft();
    const saved = await addText(revision!._id, 'Text', 'متن');
    const cleared = await saveHrDocumentRevisionContent(revision!._id, saved!.version, 'Text', '  \n ', user);
    expect(cleared!.englishContent).toBe('Text');
    expect(cleared!.urduContent).toBeUndefined();
    expect(cleared!.urduUpdatedAt).toBeUndefined();
  });

  it('returns a submitted revision to draft with the reason', async () => {
    const revision = await firstDraft();
    await addText(revision!._id);
    await submitHrDocumentRevision(revision!._id, user);
    await expect(returnHrDocumentRevision(revision!._id, '', user)).rejects.toThrow(/reason/i);
    const returned = await returnHrDocumentRevision(revision!._id, 'Wrong logo', user);
    expect(returned).toMatchObject({ status: 'draft', returnReason: 'Wrong logo' });
    await expect(approveHrDocumentRevision(revision!._id, null, user)).rejects.toThrow(/no longer/);
  });

  it('approving makes the revision current and supersedes the previous one', async () => {
    const first = await approvedRevision('2024-06-01');
    let document = await HrDocuments.findOneAsync(documentId);
    expect(document).toMatchObject({
      currentRevisionId: first!._id,
      effectiveDate: day('2024-06-01'),
      reviewDueDate: day('2025-06-01'),
    });

    const second = await createHrDocumentRevision(documentId, 'New dress code', user);
    await addText(second!._id);
    await submitHrDocumentRevision(second!._id, user);
    await approveHrDocumentRevision(second!._id, day('2024-06-15'), user);
    document = await HrDocuments.findOneAsync(documentId);
    expect(document!.currentRevisionId).toBe(second!._id);
    expect((await HrDocumentRevisions.findOneAsync(first!._id))!.status).toBe('superseded');
  });
});

describe('revisions waiting for approval', () => {
  const submitted = async (docId: string) => {
    const revision = await firstDraft(docId);
    await addText(revision!._id);
    await submitHrDocumentRevision(revision!._id, user);
    return revision!._id;
  };

  it('lists and counts submitted revisions by category, oldest first', async () => {
    const sopId = (await createHrDocument(
      { documentNo: 'HR-SOP-001', title: 'Kitchen', category: 'sop', reviewIntervalMonths: 12 },
      user
    ))!._id;
    const otherSopId = (await createHrDocument(
      { documentNo: 'HR-SOP-002', title: 'Gate', category: 'sop', reviewIntervalMonths: 12 },
      user
    ))!._id;
    const first = await submitted(sopId);
    vi.setSystemTime(new Date('2024-06-16T10:00:00Z'));
    const second = await submitted(documentId);
    vi.setSystemTime(new Date('2024-06-17T10:00:00Z'));
    const third = await submitted(otherSopId);
    // A draft doesn't count.
    await createHrDocument(
      { documentNo: 'HR-POL-002', title: 'Leave', category: 'policy', reviewIntervalMonths: 12 },
      user
    );

    expect(await countPendingHrDocumentRevisions()).toEqual([
      { category: 'sop', count: 2 },
      { category: 'code-of-conduct', count: 1 },
    ]);
    const all = await searchPendingHrDocumentRevisions();
    expect(all.totalResults).toBe(3);
    expect(all.data.map(revision => revision._id)).toEqual([first, second, third]);

    const sops = await searchPendingHrDocumentRevisions({ category: 'sop', pageSize: 1, pageIndex: 1 });
    expect(sops.totalResults).toBe(2);
    expect(sops.data.map(revision => revision._id)).toEqual([third]);

    await approveHrDocumentRevision(first, day('2024-06-17'), user);
    expect(await countPendingHrDocumentRevisions()).toEqual([
      { category: 'sop', count: 1 },
      { category: 'code-of-conduct', count: 1 },
    ]);
  });
});

describe('acknowledgements', () => {
  beforeEach(async () => {
    await setHrDocumentAssignments(documentId, ['cook'], ['omar'], user);
  });

  it('applies to current employees in the jobs and the people named', async () => {
    const status = await getHrDocumentAcknowledgementStatus(documentId);
    expect(status.map(row => row.personId)).toEqual(['ali', 'bilal', 'omar']);
  });

  it('needs an approved revision and someone the document applies to', async () => {
    await expect(
      recordHrDocumentAcknowledgements(documentId, ['ali'], null, user)
    ).rejects.toThrow(/no approved revision/);
    await approvedRevision();
    await expect(
      recordHrDocumentAcknowledgements(documentId, ['gone'], null, user)
    ).rejects.toThrow(/applies to/);
    await expect(
      recordHrDocumentAcknowledgements(documentId, ['ali'], day('2024-05-01'), user)
    ).rejects.toThrow(/before the revision took effect/);
  });

  it('records each person once, and a new revision needs acknowledging again', async () => {
    await approvedRevision();
    expect(await recordHrDocumentAcknowledgements(documentId, ['ali', 'omar'], null, user)).toBe(2);
    expect(await recordHrDocumentAcknowledgements(documentId, ['ali', 'bilal'], null, user)).toBe(1);
    let document = await HrDocuments.findOneAsync(documentId);
    expect(await getHrDocumentAcknowledgementSummary(document!)).toEqual({
      audienceCount: 3,
      acknowledgedCount: 3,
    });
    expect((await getPersonHrDocuments('ali'))[0].acknowledgement).not.toBeNull();

    const next = await createHrDocumentRevision(documentId, null, user);
    await addText(next!._id);
    await submitHrDocumentRevision(next!._id, user);
    await approveHrDocumentRevision(next!._id, null, user);
    document = await HrDocuments.findOneAsync(documentId);
    expect(await getHrDocumentAcknowledgementSummary(document!)).toEqual({
      audienceCount: 3,
      acknowledgedCount: 0,
    });
    expect((await getPersonHrDocuments('ali'))[0].acknowledgement).toBeNull();
  });
});
