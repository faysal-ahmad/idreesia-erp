import { beforeEach, describe, expect, it } from 'vitest';

import { HrDocumentRevisions, HrDocuments } from 'meteor/idreesia-common/server/collections/hr';

import { getSop, searchSops } from './sop-tools';

const document = (_id: string, documentNo: string, title: string, extra: object = {}) =>
  HrDocuments.insertAsync({
    _id,
    documentNo,
    title,
    category: 'sop',
    reviewIntervalMonths: 12,
    status: 'active',
    version: 1,
    ...extra,
  } as any);

const revision = (_id: string, documentId: string, status: string, content?: string) =>
  HrDocumentRevisions.insertAsync({
    _id,
    documentId,
    revisionNo: 1,
    status,
    version: 1,
    ...(content ? { englishContent: content } : {}),
  } as any);

beforeEach(async () => {
  await document('d1', 'HR-SOP-001', 'Leave approval', { currentRevisionId: 'r1' });
  await revision('r1', 'd1', 'approved', '## Procedure\nThe supervisor approves annual leave within 3 days.');
  await document('d2', 'HR-SOP-002', 'Kitchen hygiene', { currentRevisionId: 'r2' });
  await revision('r2', 'd2', 'approved', 'Wash hands before cooking. Leave no food uncovered.');
  // A draft is not in force, and neither is an obsolete document.
  await document('d3', 'HR-SOP-003', 'Leave carry over');
  await revision('r3', 'd3', 'draft', 'Leave carries over.');
  await document('d4', 'HR-SOP-004', 'Old leave rules', { currentRevisionId: 'r4', status: 'obsolete' });
  await revision('r4', 'd4', 'approved', 'Leave rules.');
  // Approved, but its text is only in a file.
  await document('d5', 'HR-POL-001', 'Leave policy', { currentRevisionId: 'r5' });
  await revision('r5', 'd5', 'approved');
});

describe('searchSops', () => {
  it('ranks documents in force by matches, title first', async () => {
    const result = await searchSops('leave approval');
    expect(result.indexOf('HR-SOP-001')).toBe(0);
    expect(result).toContain('HR-SOP-002');
    expect(result).toContain('annual leave');
    expect(result).toContain('HR-POL-001');
    expect(result).toContain('only in an attached file');
    expect(result).not.toContain('HR-SOP-003');
    expect(result).not.toContain('HR-SOP-004');
  });

  it('says when nothing matches or the query is too short', async () => {
    expect(await searchSops('payroll')).toMatch(/No approved document/);
    expect(await searchSops('a b')).toMatch(/^Error/);
  });
});

describe('getSop', () => {
  it('returns the text of a document in force by number', async () => {
    const result = await getSop('hr-sop-001');
    expect(result).toContain('HR-SOP-001 — Leave approval (SOP, revision 1)');
    expect(result).toContain('within 3 days');
    expect(await getSop('HR-SOP-003')).toMatch(/^Error/);
    expect(await getSop('HR-POL-001')).toContain('only in an attached file');
  });
});
