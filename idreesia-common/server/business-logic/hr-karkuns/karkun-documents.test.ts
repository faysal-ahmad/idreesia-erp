import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunDocumentRevisions,
  KarkunDocuments,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  approveKarkunDocumentRevision,
  createKarkunDocument,
  createKarkunDocumentRevision,
  getKarkunDocumentAcknowledgementStatus,
  getKarkunDocumentAcknowledgementSummary,
  getPersonKarkunDocuments,
  listKarkunDocumentAssignments,
  markKarkunDocumentObsolete,
  recordKarkunDocumentAcknowledgements,
  recordKarkunDocumentReview,
  removeKarkunDocumentAcknowledgement,
  returnKarkunDocumentRevision,
  saveKarkunDocumentRevisionContent,
  searchKarkunDocuments,
  setKarkunDocumentAssignments,
  submitKarkunDocumentRevision,
  updateKarkunDocument,
  withdrawKarkunDocumentRevision,
} from './karkun-documents';

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

let documentId: string;

const karkun = (id: string, isKarkun = true) =>
  People.insertAsync({ _id: id, isKarkun, sharedData: { name: id } } as any);

/** Writes a draft's English text, which is what submitting needs. */
const addText = async (revisionId: string, english = 'Be on time.', urdu: string | null = null) => {
  const revision = await KarkunDocumentRevisions.findOneAsync(revisionId);
  return saveKarkunDocumentRevisionContent(revisionId, revision!.version, english, urdu, user);
};

/** The empty draft a new document starts with. */
const firstDraft = () => KarkunDocumentRevisions.findOneAsync({ documentId, revisionNo: 1 });

/** A revision taken through to approval. */
const approvedRevision = async (effectiveDate = '2024-06-01') => {
  const revision = await firstDraft();
  await addText(revision!._id);
  await submitKarkunDocumentRevision(revision!._id, user);
  return approveKarkunDocumentRevision(revision!._id, day(effectiveDate), user);
};

const assign = (targets: { dutyIds?: string[]; teamIds?: string[]; personIds?: string[] }) =>
  setKarkunDocumentAssignments(
    documentId,
    { dutyIds: [], teamIds: [], personIds: [], ...targets },
    user
  );

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await Duties.insertAsync({ _id: 'medical', name: 'Medical', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'security', name: 'Security', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'mehfil', name: 'Mehfil', isMehfilDuty: true } as any);
  await karkun('ali');
  await karkun('bilal');
  await karkun('chand');
  await karkun('omar');
  await karkun('visitor', false);
  await Teams.insertAsync({
    _id: 'medics',
    name: 'Medics',
    dutyId: 'medical',
    members: [{ karkunId: 'ali' }, { karkunId: 'bilal' }, { karkunId: 'visitor' }],
  } as any);
  await Teams.insertAsync({
    _id: 'gate',
    name: 'Gate',
    dutyId: 'security',
    members: [{ karkunId: 'chand' }],
  } as any);
  documentId = (await createKarkunDocument(
    {
      documentNo: 'KR-POL-001',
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

describe('karkun documents', () => {
  it('refuses a duplicate number, whatever its case, a bad interval and an employee category', async () => {
    await expect(
      createKarkunDocument(
        { documentNo: 'kr-pol-001', title: 'X', category: 'policy', reviewIntervalMonths: 12 },
        user
      )
    ).rejects.toThrow(/already a document numbered KR-POL-001/);
    await expect(
      createKarkunDocument(
        { documentNo: 'KR-2', title: 'X', category: 'policy', reviewIntervalMonths: 0 },
        user
      )
    ).rejects.toThrow(/1 to 120 months/);
    await expect(
      createKarkunDocument(
        { documentNo: 'KR-3', title: 'X', category: 'job-description', reviewIntervalMonths: 12 },
        user
      )
    ).rejects.toThrow(/choose a category/);
    const briefing = await createKarkunDocument(
      { documentNo: 'KR-4', title: 'Gate', category: 'duty-briefing', reviewIntervalMonths: 6 },
      user
    );
    expect(briefing!.category).toBe('duty-briefing');
  });

  it('refuses a stale edit, and moves the review date when the interval changes', async () => {
    await approvedRevision();
    const document = await KarkunDocuments.findOneAsync(documentId);
    const updated = await updateKarkunDocument(
      documentId,
      document!.version,
      { documentNo: 'KR-POL-001', title: 'Code of Conduct', category: 'policy', reviewIntervalMonths: 6 },
      user
    );
    expect(updated!.reviewDueDate).toEqual(day('2024-12-01'));
    await expect(
      updateKarkunDocument(
        documentId,
        document!.version,
        { documentNo: 'KR-POL-001', title: 'X', category: 'policy', reviewIntervalMonths: 6 },
        user
      )
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });
  });

  it('can only be made obsolete with no open revision', async () => {
    const revision = await firstDraft();
    await expect(markKarkunDocumentObsolete(documentId, user)).rejects.toThrow(
      /Withdraw the open revision/
    );
    await withdrawKarkunDocumentRevision(revision!._id, user);
    const obsolete = await markKarkunDocumentObsolete(documentId, user);
    expect(obsolete!.status).toBe('obsolete');
    await expect(createKarkunDocumentRevision(documentId, null, user)).rejects.toThrow(/obsolete/);
  });

  it('finds documents by text and by review due', async () => {
    await approvedRevision('2023-01-01');
    expect((await searchKarkunDocuments({ text: 'conduct' })).totalResults).toBe(1);
    expect((await searchKarkunDocuments({ reviewDue: true })).totalResults).toBe(1);
    await recordKarkunDocumentReview(documentId, day('2024-06-10'), 'Still right', user);
    expect((await searchKarkunDocuments({ reviewDue: true })).totalResults).toBe(0);
    expect((await KarkunDocuments.findOneAsync(documentId))!.reviewDueDate).toEqual(
      day('2025-06-10')
    );
  });
});

describe('karkun document revisions', () => {
  it('starts a new document with an empty draft', async () => {
    const first = await firstDraft();
    expect(first).toMatchObject({ status: 'draft', revisionNo: 1 });
    expect(first!.englishContent).toBeUndefined();
    expect(first!.urduContent).toBeUndefined();
    expect(await KarkunDocumentRevisions.find({ documentId }).countAsync()).toBe(1);
  });

  it('numbers revisions and allows only one open at a time', async () => {
    const first = await firstDraft();
    await expect(createKarkunDocumentRevision(documentId, null, user)).rejects.toThrow(
      /Revision 1 is still open/
    );
    await withdrawKarkunDocumentRevision(first!._id, user);
    expect((await createKarkunDocumentRevision(documentId, null, user))!.revisionNo).toBe(2);
  });

  it('needs the English text to submit; the Urdu text alone is not enough', async () => {
    const revision = await firstDraft();
    await expect(submitKarkunDocumentRevision(revision!._id, user)).rejects.toThrow(
      /Write the English text/
    );
    await addText(revision!._id, '', 'وقت پر آئیں۔');
    await expect(submitKarkunDocumentRevision(revision!._id, user)).rejects.toThrow(
      /Write the English text/
    );
    await addText(revision!._id, 'Be on time.', 'وقت پر آئیں۔');
    expect(await submitKarkunDocumentRevision(revision!._id, user, '  First issue. ')).toMatchObject({
      status: 'submitted',
      changeSummary: 'First issue.',
    });
  });

  it('saves both languages on a draft, cleaned, and only while it is a draft', async () => {
    const revision = await firstDraft();
    const saved = await saveKarkunDocumentRevisionContent(
      revision!._id,
      revision!.version,
      '# Purpose  \r\nBe on time.\r\n\r\n',
      '## مقصد  \r\nوقت پر آئیں۔',
      user
    );
    expect(saved!.englishContent).toBe('# Purpose\nBe on time.');
    expect(saved!.urduContent).toBe('## مقصد\nوقت پر آئیں۔');
    expect(saved!.englishUpdatedAt).toEqual(new Date('2024-06-15T10:00:00Z'));
    expect(saved!.urduUpdatedAt).toEqual(new Date('2024-06-15T10:00:00Z'));
    // An old version is someone else's edit.
    await expect(
      saveKarkunDocumentRevisionContent(revision!._id, revision!.version, 'Other text', null, user)
    ).rejects.toThrow(/changed by someone else/);
    await submitKarkunDocumentRevision(revision!._id, user);
    await expect(
      saveKarkunDocumentRevisionContent(revision!._id, saved!.version, 'Late edit', null, user)
    ).rejects.toThrow(/Only a draft/);
  });

  it("moves a language's updated time only when its text changes", async () => {
    const revision = await firstDraft();
    const first = await addText(revision!._id, 'English', 'اردو');
    vi.setSystemTime(new Date('2024-06-16T10:00:00Z'));
    const second = await saveKarkunDocumentRevisionContent(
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
    const second = await saveKarkunDocumentRevisionContent(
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

  it("starts a new revision from the current revision's text in both languages", async () => {
    const first = await firstDraft();
    await addText(first!._id, 'Version one', 'پہلا نسخہ');
    await submitKarkunDocumentRevision(first!._id, user);
    await approveKarkunDocumentRevision(first!._id, day('2024-06-01'), user);
    const second = await createKarkunDocumentRevision(documentId, null, user);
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
    const cleared = await saveKarkunDocumentRevisionContent(
      revision!._id,
      saved!.version,
      'Text',
      '  \n ',
      user
    );
    expect(cleared!.englishContent).toBe('Text');
    expect(cleared!.urduContent).toBeUndefined();
    expect(cleared!.urduUpdatedAt).toBeUndefined();
  });

  it('returns a submitted revision to draft with the reason, and it can be resubmitted', async () => {
    const revision = await firstDraft();
    await addText(revision!._id);
    await submitKarkunDocumentRevision(revision!._id, user);
    await expect(returnKarkunDocumentRevision(revision!._id, '', user)).rejects.toThrow(/reason/i);
    const returned = await returnKarkunDocumentRevision(revision!._id, 'Wrong logo', user);
    expect(returned).toMatchObject({ status: 'draft', returnReason: 'Wrong logo' });
    // A stale approval of the returned revision is refused.
    await expect(approveKarkunDocumentRevision(revision!._id, null, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
    await submitKarkunDocumentRevision(revision!._id, user);
    const approved = await approveKarkunDocumentRevision(revision!._id, null, user);
    expect(approved!.status).toBe('approved');
  });

  it('approving makes the revision current and supersedes the previous one', async () => {
    const first = await approvedRevision('2024-06-01');
    let document = await KarkunDocuments.findOneAsync(documentId);
    expect(document).toMatchObject({
      currentRevisionId: first!._id,
      effectiveDate: day('2024-06-01'),
      reviewDueDate: day('2025-06-01'),
    });

    const second = await createKarkunDocumentRevision(documentId, 'New dress code', user);
    await addText(second!._id);
    await submitKarkunDocumentRevision(second!._id, user);
    await approveKarkunDocumentRevision(second!._id, day('2024-06-15'), user);
    document = await KarkunDocuments.findOneAsync(documentId);
    expect(document!.currentRevisionId).toBe(second!._id);
    expect((await KarkunDocumentRevisions.findOneAsync(first!._id))!.status).toBe('superseded');
  });
});

describe('who a karkun document applies to', () => {
  it('applies to the karkuns on a duty, in a team and named, never non-karkuns', async () => {
    await assign({ dutyIds: ['medical'] });
    expect(
      (await getKarkunDocumentAcknowledgementStatus(documentId)).map(row => row.personId)
    ).toEqual(['ali', 'bilal']);

    await assign({ teamIds: ['gate'], personIds: ['omar'] });
    expect(
      (await getKarkunDocumentAcknowledgementStatus(documentId)).map(row => row.personId)
    ).toEqual(['chand', 'omar']);

    await assign({ dutyIds: ['medical'], teamIds: ['gate'], personIds: ['ali'] });
    expect(
      (await getKarkunDocumentAcknowledgementStatus(documentId)).map(row => row.personId)
    ).toEqual(['ali', 'bilal', 'chand']);
    const rows = await listKarkunDocumentAssignments(documentId);
    expect(rows.map(row => [row.targetType, row.targetName])).toEqual([
      ['duty', 'Medical'],
      ['team', 'Gate'],
      ['person', 'ali'],
    ]);
  });

  it('refuses non-karkuns, mehfil duties and unknown teams', async () => {
    await expect(assign({ personIds: ['visitor'] })).rejects.toThrow(/karkuns was not found/);
    await expect(assign({ dutyIds: ['mehfil'] })).rejects.toThrow(/duties was not found/);
    await expect(assign({ teamIds: ['nope'] })).rejects.toThrow(/teams was not found/);
  });

  it("lists the documents that apply to a karkun through their team's duty", async () => {
    await assign({ dutyIds: ['medical'] });
    expect(await getPersonKarkunDocuments('ali')).toEqual([]);
    await approvedRevision();
    expect((await getPersonKarkunDocuments('ali')).map(row => row.documentId)).toEqual([
      documentId,
    ]);
    expect(await getPersonKarkunDocuments('chand')).toEqual([]);
  });
});

describe('karkun document acknowledgements', () => {
  beforeEach(async () => {
    await assign({ dutyIds: ['medical'], personIds: ['omar'] });
  });

  it('needs an approved revision and a karkun the document applies to', async () => {
    await expect(
      recordKarkunDocumentAcknowledgements(documentId, ['ali'], null, user)
    ).rejects.toThrow(/no approved revision/);
    await approvedRevision();
    await expect(
      recordKarkunDocumentAcknowledgements(documentId, ['chand'], null, user)
    ).rejects.toThrow(/applies to/);
    await expect(
      recordKarkunDocumentAcknowledgements(documentId, ['visitor'], null, user)
    ).rejects.toThrow(/applies to/);
    await expect(
      recordKarkunDocumentAcknowledgements(documentId, ['ali'], day('2024-05-01'), user)
    ).rejects.toThrow(/before the revision took effect/);
    await expect(
      recordKarkunDocumentAcknowledgements(documentId, ['ali'], day('2024-07-01'), user)
    ).rejects.toThrow(/future/);
  });

  it('records each karkun once, and a new revision needs acknowledging again', async () => {
    await approvedRevision();
    expect(await recordKarkunDocumentAcknowledgements(documentId, ['ali', 'omar'], null, user)).toBe(2);
    expect(await recordKarkunDocumentAcknowledgements(documentId, ['ali', 'bilal'], null, user)).toBe(1);
    let document = await KarkunDocuments.findOneAsync(documentId);
    expect(await getKarkunDocumentAcknowledgementSummary(document!)).toEqual({
      audienceCount: 3,
      acknowledgedCount: 3,
    });
    const ali = (await getPersonKarkunDocuments('ali'))[0].acknowledgement;
    expect(ali).toMatchObject({ method: 'hr-recorded', recordedBy: 'u1' });

    await removeKarkunDocumentAcknowledgement(ali!._id, user);
    document = await KarkunDocuments.findOneAsync(documentId);
    expect((await getKarkunDocumentAcknowledgementSummary(document!)).acknowledgedCount).toBe(2);

    const next = await createKarkunDocumentRevision(documentId, null, user);
    await addText(next!._id);
    await submitKarkunDocumentRevision(next!._id, user);
    await approveKarkunDocumentRevision(next!._id, null, user);
    document = await KarkunDocuments.findOneAsync(documentId);
    expect(await getKarkunDocumentAcknowledgementSummary(document!)).toEqual({
      audienceCount: 3,
      acknowledgedCount: 0,
    });
    expect((await getPersonKarkunDocuments('omar'))[0].acknowledgement).toBeNull();
  });
});
