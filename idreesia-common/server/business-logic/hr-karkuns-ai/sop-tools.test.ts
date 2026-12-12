import { beforeEach, describe, expect, it } from 'vitest';

import { KarkunDocumentRevisions, KarkunDocuments } from 'meteor/idreesia-common/server/collections/hr';

import { getSop, searchSops } from './sop-tools';

const document = (_id: string, documentNo: string, title: string, extra: object = {}) =>
  KarkunDocuments.insertAsync({
    _id,
    documentNo,
    title,
    category: 'sop',
    reviewIntervalMonths: 12,
    status: 'active',
    version: 1,
    ...extra,
  } as any);

const revision = (_id: string, documentId: string, status: string, content?: string, urdu?: string) =>
  KarkunDocumentRevisions.insertAsync({
    _id,
    documentId,
    revisionNo: 1,
    status,
    version: 1,
    ...(content ? { englishContent: content } : {}),
    ...(urdu ? { urduContent: urdu } : {}),
  } as any);

beforeEach(async () => {
  await document('d1', 'KR-SOP-001', 'Gate duty', { currentRevisionId: 'r1' });
  await revision('r1', 'd1', 'approved', '## Procedure\nThe gate coordinator checks every visitor card at the gate.');
  await document('d2', 'KR-SOP-002', 'Langar hygiene', { currentRevisionId: 'r2' });
  await revision('r2', 'd2', 'approved', 'Wash hands before cooking. Leave no food uncovered at the gate kitchen.');
  // A draft is not in force, and neither is an obsolete document.
  await document('d3', 'KR-SOP-003', 'Gate shifts');
  await revision('r3', 'd3', 'draft', 'Gate shifts rotate.');
  await document('d4', 'KR-SOP-004', 'Old gate rules', { currentRevisionId: 'r4', status: 'obsolete' });
  await revision('r4', 'd4', 'approved', 'Gate rules.');
  // Approved, but with Urdu text only: the assistant reads the English text.
  await document('d5', 'KR-POL-001', 'Gate policy', { currentRevisionId: 'r5' });
  await revision('r5', 'd5', 'approved', undefined, 'گیٹ کی پالیسی');
});

describe('searchSops', () => {
  it('ranks documents in force by matches, title first', async () => {
    const result = await searchSops('gate duty');
    expect(result.indexOf('KR-SOP-001')).toBe(0);
    expect(result).toContain('KR-SOP-002');
    expect(result).toContain('visitor card');
    expect(result).toContain('KR-POL-001');
    expect(result).toContain('no English text yet');
    expect(result).not.toContain('گیٹ');
    expect(result).not.toContain('KR-SOP-003');
    expect(result).not.toContain('KR-SOP-004');
  });

  it('says when nothing matches or the query is too short', async () => {
    expect(await searchSops('payroll')).toMatch(/No approved document/);
    expect(await searchSops('a b')).toMatch(/^Error/);
  });
});

describe('getSop', () => {
  it('returns the English text of a document in force by number', async () => {
    const result = await getSop('kr-sop-001');
    expect(result).toContain('KR-SOP-001 — Gate duty (SOP, revision 1)');
    expect(result).toContain('visitor card');
    expect(await getSop('KR-SOP-003')).toMatch(/^Error/);
    expect(await getSop('KR-POL-001')).toContain('HR - Karkuns → Documents');
  });
});
