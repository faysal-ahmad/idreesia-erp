import {
  KarkunDocumentCategoryNames,
  KarkunDocumentStatus,
  type KarkunDocumentCategoryValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  KarkunDocumentRevisions,
  KarkunDocuments,
  type KarkunDocumentDocument,
} from 'meteor/idreesia-common/server/collections/hr';
import type { LlmTool } from 'meteor/idreesia-common/server/ai/llm-client';

/*
 * The karkun assistant's document tools: search the karkun documents (SOPs,
 * policies, duty briefings...) and read one. Only active documents and their current approved
 * revision are searched, so answers follow what is in force. The documents
 * are few, so the search is a simple word match in memory rather than a
 * search index.
 */

export const SEARCH_SOPS_TOOL: LlmTool = {
  type: 'function',
  function: {
    name: 'search_sops',
    description:
      'Search the approved karkun documents in force (SOPs, policies, codes of conduct, duty briefings, forms) ' +
      'for words or a topic. Returns the best matches with a snippet. Read a match with get_sop.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words to look for, e.g. "leave approval"' },
      },
      required: ['query'],
    },
  },
};

export const GET_SOP_TOOL: LlmTool = {
  type: 'function',
  function: {
    name: 'get_sop',
    description: 'Read the full text of an approved karkun document in force, by its document number.',
    parameters: {
      type: 'object',
      properties: {
        documentNo: { type: 'string', description: 'The document number, e.g. "KR-SOP-001"' },
      },
      required: ['documentNo'],
    },
  },
};

/** Most of a document's text sent to the model. */
const DOCUMENT_TEXT_LIMIT = 40_000;
const MAX_MATCHES = 8;
const SNIPPET_LENGTH = 240;

interface InForce {
  document: KarkunDocumentDocument;
  revisionNo: number;
  content: string;
}

async function documentsInForce(): Promise<InForce[]> {
  const documents = (await KarkunDocuments.find(
    { status: KarkunDocumentStatus.ACTIVE, currentRevisionId: { $exists: true } },
    { sort: { documentNo: 1 } }
  ).fetchAsync()) as KarkunDocumentDocument[];
  const revisions = await KarkunDocumentRevisions.find(
    { _id: { $in: documents.map(document => document.currentRevisionId as string) } },
    // The English text is the reference version; the Urdu text is a translation of it.
    { fields: { _id: 1, revisionNo: 1, englishContent: 1 } }
  ).fetchAsync();
  const byId = new Map(revisions.map(revision => [revision._id, revision]));
  return documents.map(document => {
    const revision = byId.get(document.currentRevisionId as string);
    return { document, revisionNo: revision?.revisionNo ?? 0, content: revision?.englishContent ?? '' };
  });
}

const header = ({ document, revisionNo }: InForce) =>
  `${document.documentNo} — ${document.title} (${
    KarkunDocumentCategoryNames[document.category as KarkunDocumentCategoryValue] ?? document.category
  }, revision ${revisionNo})`;

const countOf = (text: string, word: string) => {
  let count = 0;
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) count += 1;
  return count;
};

function snippet(content: string, words: string[]) {
  const lower = content.toLowerCase();
  const at = Math.min(...words.map(word => lower.indexOf(word)).filter(index => index >= 0));
  if (!Number.isFinite(at)) return content.slice(0, SNIPPET_LENGTH).replace(/\s+/g, ' ');
  const start = Math.max(0, at - SNIPPET_LENGTH / 3);
  return `${start > 0 ? '…' : ''}${content.slice(start, start + SNIPPET_LENGTH).replace(/\s+/g, ' ')}…`;
}

/** The documents in force that best match the query, as text for the model. */
export async function searchSops(query: string): Promise<string> {
  const words = [
    ...new Set(
      (query ?? '')
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(word => word.length >= 3)
    ),
  ];
  if (!words.length) return 'Error: give at least one word of three letters or more to search for.';
  const scored = (await documentsInForce())
    .map(item => {
      const title = `${item.document.documentNo} ${item.document.title} ${item.document.description ?? ''}`.toLowerCase();
      const content = item.content.toLowerCase();
      const score = words.reduce(
        (total, word) => total + countOf(title, word) * 5 + countOf(content, word),
        0
      );
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_MATCHES);
  if (!scored.length) return 'No approved document in force matches those words.';
  return scored
    .map(({ item }) =>
      item.content
        ? `${header(item)}\n${snippet(item.content, words)}`
        : `${header(item)}\n(It has no English text yet.)`
    )
    .join('\n\n');
}

/** One document in force, by number, as text for the model. */
export async function getSop(documentNo: string): Promise<string> {
  const wanted = (documentNo ?? '').trim().toLowerCase();
  const item = (await documentsInForce()).find(
    ({ document }) => document.documentNo.toLowerCase() === wanted
  );
  if (!item) return `Error: no approved document in force is numbered "${documentNo}". Use search_sops.`;
  if (!item.content) {
    return `${header(item)}\nIt has no English text yet. Tell the user to open the document in HR - Karkuns → Documents.`;
  }
  const text =
    item.content.length > DOCUMENT_TEXT_LIMIT
      ? `${item.content.slice(0, DOCUMENT_TEXT_LIMIT)}\n[The rest of the document was cut.]`
      : item.content;
  return `${header(item)}\n\n${text}`;
}
