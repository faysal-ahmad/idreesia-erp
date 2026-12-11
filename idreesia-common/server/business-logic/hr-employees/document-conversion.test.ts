import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';

import { convertToMarkdown } from './document-conversion';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** A minimal Word document from WordprocessingML body XML. */
async function docx(body: string) {
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );
  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`
  );
  return zip.generateAsync({ type: 'nodebuffer' });
}

const paragraph = (text: string, style?: string) =>
  `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t>${text}</w:t></w:r></w:p>`;
const cell = (text: string) => `<w:tc>${paragraph(text)}</w:tc>`;

/** A one-page PDF with these lines of text, each at its own height. */
function pdf(lines: Array<[string, number]>) {
  const stream = lines.map(([text, y]) => `BT /F1 12 Tf 72 ${y} Td (${text}) Tj ET`).join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let body = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  body += offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(body, 'latin1');
}

describe('convertToMarkdown', () => {
  it('keeps the headings, lists and tables of a Word document', async () => {
    const file = await docx(
      [
        paragraph('Purpose', 'Heading1'),
        paragraph('Keep the kitchen clean.'),
        `<w:tbl>${[
          `<w:tr>${cell('Role')}${cell('Duty')}</w:tr>`,
          `<w:tr>${cell('Cook')}${cell('Wipe | clean')}</w:tr>`,
        ].join('')}</w:tbl>`,
      ].join('')
    );
    const result = await convertToMarkdown(file, DOCX);
    expect(result.format).toBe('docx');
    expect(result.truncated).toBe(false);
    expect(result.content).toBe(
      [
        '# Purpose',
        '',
        'Keep the kitchen clean.',
        '',
        '| Role | Duty |',
        '| --- | --- |',
        '| Cook | Wipe \\| clean |',
      ].join('\n')
    );
  });

  it('turns a PDF into paragraphs and list items', async () => {
    const result = await convertToMarkdown(
      pdf([
        ['Purpose', 720],
        ['Keep the kitchen', 690],
        ['clean at all times.', 676],
        ['- Wipe the tables', 640],
        ['- Sweep the floor', 626],
      ]),
      'application/pdf'
    );
    expect(result.format).toBe('pdf');
    expect(result.content).toContain('Purpose');
    expect(result.content).toContain('Keep the kitchen clean at all times.');
    expect(result.content).toContain('- Wipe the tables\n- Sweep the floor');
  });

  it('refuses other file types and damaged files', async () => {
    await expect(convertToMarkdown(Buffer.from('x'), 'image/png')).rejects.toThrow(/Only Word/);
    await expect(convertToMarkdown(Buffer.from('not a zip'), DOCX)).rejects.toThrow(/could not be read/);
  });
});
