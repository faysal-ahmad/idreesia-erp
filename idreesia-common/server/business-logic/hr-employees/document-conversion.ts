import mammoth from 'mammoth';
import TurndownService from 'turndown';

import {
  HrFileOwnerType,
  MAX_HR_DOCUMENT_CONTENT_LENGTH,
} from 'meteor/idreesia-common/constants/hr/qms';
import { getFile } from 'meteor/idreesia-common/server/file-storage';

import { hrError } from '../hr-common/errors';
import { getHrFile } from './hr-files';

/*
 * "Convert to Markdown": turns a document revision's Word or PDF file into
 * Markdown, for HR to check in the editor and save as a revision's content.
 * The conversion is plain text extraction, with no AI, so the wording stays
 * exactly as it was in the file.
 *
 * Word (.docx) keeps its headings, lists and tables. PDF has no structure to
 * keep, so it becomes paragraphs and list items that HR formats by hand.
 */

const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const PDF_TYPE = 'application/pdf';

export const CONVERTIBLE_HR_FILE_TYPES = [DOCX_TYPE, PDF_TYPE];

export interface ConvertedDocument {
  content: string;
  /** The text was longer than a revision's content can be, and was cut. */
  truncated: boolean;
  /** 'docx' or 'pdf' */
  format: string;
}

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.js');

// pdf.js is loaded on first use, not at server start: on load it tries to
// polyfill DOMMatrix and Path2D from the optional `canvas` package and warns
// when that is missing. Those are only needed to draw pages; text extraction
// works without them.
let pdfjsLoading: Promise<PdfJs> | null = null;

function loadPdfJs(): Promise<PdfJs> {
  if (!pdfjsLoading) {
    pdfjsLoading = (async () => {
      // pdf.js runs its parser in a "fake worker" on the server; giving it the
      // worker module up front keeps it from loading the file by path.
      const pdfjsWorker = await import('pdfjs-dist/legacy/build/pdf.worker.js');
      (globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = pdfjsWorker;
      return import('pdfjs-dist/legacy/build/pdf.js');
    })().catch(error => {
      pdfjsLoading = null;
      throw error;
    });
  }
  return pdfjsLoading;
}

// ---------------------------------------------------------------------------
// Word
// ---------------------------------------------------------------------------

const cellText = (cell: Element) =>
  (cell.textContent ?? '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();

/** A table as a Markdown (GFM) table, its first row as the header. */
function tableToMarkdown(table: Element) {
  const rows = Array.from(table.querySelectorAll('tr')).map(row =>
    Array.from(row.querySelectorAll('th, td')).map(cellText)
  );
  if (!rows.length) return '';
  const width = Math.max(...rows.map(row => row.length));
  const pad = (row: string[]) => [...row, ...Array(width - row.length).fill('')];
  const line = (row: string[]) => `| ${pad(row).join(' | ')} |`;
  const [header, ...body] = rows;
  return `\n\n${[line(header), line(Array(width).fill('---')), ...body.map(line)].join('\n')}\n\n`;
}

function createTurndown() {
  const turndown = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
  });
  turndown.remove(['img', 'script', 'style']);
  turndown.addRule('table', {
    filter: 'table',
    replacement: (_content, node) => tableToMarkdown(node as unknown as Element),
  });
  return turndown;
}

export async function docxToMarkdown(buffer: Buffer): Promise<string> {
  const { value: html } = await mammoth.convertToHtml(
    { buffer },
    // Pictures are left out: content is text only.
    { convertImage: mammoth.images.imgElement(async () => ({ src: '' })) }
  );
  return createTurndown().turndown(html);
}

// ---------------------------------------------------------------------------
// PDF
// ---------------------------------------------------------------------------

interface PdfTextItem {
  str: string;
  hasEOL?: boolean;
  height?: number;
  transform?: number[];
}

const BULLET = /^[•●▪◦‣∙·○■□–-]\s*/;
const NUMBERED = /^(\d+(\.\d+)*[.)]|[a-z][.)])\s+/i;

/** Joins a page's lines into paragraphs and list items. */
function linesToMarkdown(paragraphs: string[][]) {
  return paragraphs
    .map(lines => {
      const blocks: string[] = [];
      lines.forEach(raw => {
        const line = raw.replace(/\s+/g, ' ').trim();
        if (!line) return;
        if (BULLET.test(line)) blocks.push(`- ${line.replace(BULLET, '')}`);
        else if (NUMBERED.test(line) || !blocks.length) blocks.push(line);
        else blocks[blocks.length - 1] += ` ${line}`;
      });
      return blocks.join('\n');
    })
    .filter(Boolean)
    .join('\n\n');
}

export async function pdfToMarkdown(buffer: Buffer): Promise<string> {
  const pdfjs = await loadPdfJs();
  const loading = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    // Never compile code from the file (CVE-2024-4367), and don't load fonts.
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    verbosity: 0,
  });
  const pdf = await loading.promise;
  try {
    const pages: string[] = [];
    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
      const page = await pdf.getPage(pageNo);
      const { items } = await page.getTextContent();
      const paragraphs: string[][] = [[]];
      let line = '';
      let lastY: number | null = null;
      (items as PdfTextItem[]).forEach(item => {
        if (typeof item.str !== 'string') return;
        const y = item.transform?.[5] ?? null;
        const height = item.height || 10;
        // A gap of more than about a line and a half starts a new paragraph.
        if (lastY !== null && y !== null && Math.abs(lastY - y) > height * 1.8 && !line.trim()) {
          paragraphs.push([]);
        }
        line += item.str;
        if (y !== null && item.str.trim()) lastY = y;
        if (item.hasEOL) {
          paragraphs[paragraphs.length - 1].push(line);
          line = '';
        }
      });
      if (line.trim()) paragraphs[paragraphs.length - 1].push(line);
      pages.push(linesToMarkdown(paragraphs));
      page.cleanup();
    }
    return pages.filter(Boolean).join('\n\n');
  } finally {
    await loading.destroy();
  }
}

// ---------------------------------------------------------------------------
// A revision's file
// ---------------------------------------------------------------------------

/** Tidies converted text and keeps it within a revision's content limit. */
function finish(markdown: string, format: string): ConvertedDocument {
  const text = markdown
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const truncated = text.length > MAX_HR_DOCUMENT_CONTENT_LENGTH;
  return {
    content: truncated ? text.slice(0, MAX_HR_DOCUMENT_CONTENT_LENGTH) : text,
    truncated,
    format,
  };
}

/** Converts bytes of a Word or PDF file to Markdown. */
export async function convertToMarkdown(buffer: Buffer, mimeType: string): Promise<ConvertedDocument> {
  try {
    if (mimeType === DOCX_TYPE) return finish(await docxToMarkdown(buffer), 'docx');
    if (mimeType === PDF_TYPE) return finish(await pdfToMarkdown(buffer), 'pdf');
  } catch {
    throw hrError('BAD_USER_INPUT', 'The file could not be read. It may be damaged or password protected.');
  }
  throw hrError('BAD_USER_INPUT', 'Only Word (.docx) and PDF files can be converted.');
}

/** Converts one of a document revision's files to Markdown. */
export async function convertHrDocumentFile(fileId: string): Promise<ConvertedDocument> {
  const file = await getHrFile(fileId);
  if (file.ownerType !== HrFileOwnerType.DOCUMENT_REVISION) {
    throw hrError('BAD_USER_INPUT', 'Only the files of a document revision can be converted.');
  }
  if (!CONVERTIBLE_HR_FILE_TYPES.includes(file.mimeType)) {
    throw hrError('BAD_USER_INPUT', 'Only Word (.docx) and PDF files can be converted.');
  }
  const { body } = await getFile(file.fileKey);
  const converted = await convertToMarkdown(body, file.mimeType);
  if (!converted.content) {
    throw hrError(
      'BAD_USER_INPUT',
      'No text was found in the file. A scanned PDF holds pictures of pages, not text.'
    );
  }
  return converted;
}
