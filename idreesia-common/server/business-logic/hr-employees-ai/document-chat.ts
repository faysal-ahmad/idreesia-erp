import {
  HrDocumentCategoryNames,
  MAX_HR_DOCUMENT_CONTENT_LENGTH,
  type HrDocumentCategoryValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import {
  HR_AI_DOCUMENT_CHAT_HISTORY,
  HR_AI_MAX_MESSAGE_LENGTH,
  HrAiFeature,
} from 'meteor/idreesia-common/constants/hr/ai';
import { getHrAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import {
  emptyLlmUsage,
  isLlmConfigured,
  type LlmMessage,
  runToolLoop,
} from 'meteor/idreesia-common/server/ai/llm-client';

import {
  type DraftingUser,
  limitText,
  requireDocument,
  RULES_FOR_STORED_TEXT,
  SECTIONS_BY_CATEGORY,
  stripTitleHeading,
} from './drafting';
import { aiError, aiErrorCode } from './errors';
import { assertWithinBudget, costOf, findModel, logAiUsage } from './usage';

/*
 * Drafting a document's text as a conversation. Each turn the user says what
 * they want, and the model replies; when the text should change it also
 * writes the whole new document. The chat itself is not stored: the page
 * sends the messages so far with each turn, along with the text currently in
 * the editor. Nothing is saved here: the page puts the new text in its editor,
 * and the user saves it. Metered and budgeted as the 'drafting' feature.
 */

const MAX_TOKENS = 16_000;

const DOCUMENT_OPEN = '<document>';
const DOCUMENT_CLOSE = '</document>';
const SUMMARY_PATTERN = /<summary>([\s\S]*?)(?:<\/summary>|$)/;
/** Progress is reported each time this many more characters of the document are written. */
const PROGRESS_STEP = 400;

export interface DocumentChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface DocumentChatInput {
  documentId: string;
  /** The text in the editor now; empty for a new document. */
  content?: string | null;
  /** The conversation so far, oldest first, without the new message. */
  history?: DocumentChatMessage[] | null;
  message: string;
}

export interface DocumentChatCallbacks {
  /** The reply as it is written. */
  onText?: (delta: string) => void;
  /** Characters of the new document written so far. */
  onDocument?: (characters: number) => void;
}

export interface DocumentChatResult {
  reply: string;
  /** The whole new text, or null when the reply doesn't change it. */
  content: string | null;
  changeSummary: string | null;
  costUsd: number;
  /** Budget nearly used up. */
  warning: string | null;
}

/** Splits a finished reply into what is said to the user, the new document and its summary of changes. */
export function parseDocumentChatReply(text: string) {
  const start = text.indexOf(DOCUMENT_OPEN);
  if (start < 0) return { reply: text.trim(), content: null, changeSummary: null };
  const reply = text.slice(0, start).trim();
  const bodyStart = start + DOCUMENT_OPEN.length;
  let end = text.indexOf(DOCUMENT_CLOSE, bodyStart);
  let rest = '';
  if (end >= 0) {
    rest = text.slice(end + DOCUMENT_CLOSE.length);
  } else {
    // No closing tag: the document runs to the summary, or to the end.
    const summaryStart = text.indexOf('<summary>', bodyStart);
    end = summaryStart >= 0 ? summaryStart : text.length;
    rest = text.slice(end);
  }
  let body = text.slice(bodyStart, end).trim();
  // Some models fence the Markdown as code.
  const fenced = /^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/.exec(body);
  if (fenced) body = fenced[1].trim();
  const content = stripTitleHeading(body);
  const summary = SUMMARY_PATTERN.exec(rest)?.[1]?.trim() || null;
  return { reply, content: content || null, changeSummary: summary ? summary.slice(0, 500) : null };
}

/**
 * Follows a reply as it streams: what comes before <document> goes to
 * onText, and the document itself only to onDocument as a count of characters.
 * A tag split across two deltas is held back until it is whole.
 */
export function createReplyStream({ onText, onDocument }: DocumentChatCallbacks) {
  let pending = '';
  let inDocument = false;
  let characters = 0;
  let reported = 0;

  const report = () => {
    if (characters - reported >= PROGRESS_STEP || (reported === 0 && characters > 0)) {
      reported = characters;
      onDocument?.(characters);
    }
  };

  return {
    push(delta: string) {
      if (inDocument) {
        characters += delta.length;
        report();
        return;
      }
      pending += delta;
      const start = pending.indexOf(DOCUMENT_OPEN);
      if (start >= 0) {
        if (start > 0) onText?.(pending.slice(0, start));
        inDocument = true;
        characters = pending.length - start - DOCUMENT_OPEN.length;
        pending = '';
        onDocument?.(characters);
        reported = Math.max(characters, 1);
        return;
      }
      // Keep back an ending that could be the start of <document>.
      let keep = 0;
      for (let length = Math.min(DOCUMENT_OPEN.length - 1, pending.length); length > 0; length -= 1) {
        if (DOCUMENT_OPEN.startsWith(pending.slice(-length))) {
          keep = length;
          break;
        }
      }
      const ready = pending.slice(0, pending.length - keep);
      pending = pending.slice(pending.length - keep);
      if (ready) onText?.(ready);
    },
    /** Whether the model has started writing the document. */
    get writingDocument() {
      return inDocument;
    },
  };
}

function systemPrompt(category: HrDocumentCategoryValue) {
  const sections = SECTIONS_BY_CATEGORY[category];
  return `You help an HR user write and revise one controlled HR document (a policy, SOP, code of conduct or job description), in a conversation. With each message you get the document's current text between <document> and </document>; it may be empty.

When you write the document, write in Markdown:
- Don't start with a title heading: the document's title is shown separately. Use "##" for sections and "###" below them.
- ${sections ? `Use these sections, numbered: ${sections}.` : 'Use the sections that suit the document, numbered.'}
- Short, plain sentences. "Must" for requirements, "should" for recommendations.
- Never invent names, figures, dates or laws you weren't given: write a [placeholder in brackets] where a fact is needed.

How to reply:
- First reply to the user in a few short sentences: what you changed and why, or the answer to their question. If you need facts to write something well, ask for them.
- When the document should change, after your reply write the whole updated document between <document> and </document>, each tag on a line of its own, then one sentence saying what changed between <summary> and </summary>. Keep the parts that don't need to change word for word.
- When the user only asks a question or wants your opinion, don't write the document.
- Never put the document's text in your reply itself.
- ${RULES_FOR_STORED_TEXT}`;
}

const cleanHistory = (history: DocumentChatMessage[] | null | undefined): LlmMessage[] =>
  (Array.isArray(history) ? history : [])
    .filter(
      message =>
        (message?.role === 'user' || message?.role === 'assistant') &&
        typeof message.content === 'string' &&
        message.content.trim()
    )
    .slice(-HR_AI_DOCUMENT_CHAT_HISTORY)
    .map(message => ({ role: message.role, content: message.content.slice(0, HR_AI_MAX_MESSAGE_LENGTH) }));

/** One user's turns run one at a time. */
const busyUsers = new Set<string>();

export async function runDocumentChatTurn(
  user: DraftingUser,
  input: DocumentChatInput,
  callbacks: DocumentChatCallbacks = {},
  signal?: AbortSignal
): Promise<DocumentChatResult> {
  const message = limitText(input.message, 'A message', HR_AI_MAX_MESSAGE_LENGTH);
  if (!message) throw aiError('Type a message.', 'BAD_USER_INPUT');
  const content = limitText(input.content, 'The current text', MAX_HR_DOCUMENT_CONTENT_LENGTH);
  const document = await requireDocument(input.documentId);

  const settings = await getHrAiSettings();
  if (!isLlmConfigured()) throw aiError('AI is not configured on this server.', 'NOT_CONFIGURED');
  if (busyUsers.has(user._id)) {
    throw aiError('Wait for the current reply to finish.', 'TOO_MANY_REQUESTS');
  }

  busyUsers.add(user._id);
  const model = settings.draftingModel;
  const started = Date.now();
  const usage = emptyLlmUsage();
  try {
    const budget = await assertWithinBudget(settings, user._id);
    const category = document.category as HrDocumentCategoryValue;
    const heading = `Document: ${document.documentNo} — ${document.title} (${
      HrDocumentCategoryNames[category] ?? document.category
    })${document.description ? `\nDescription: ${document.description}` : ''}`;
    const stream = createReplyStream(callbacks);

    const result = await runToolLoop({
      model,
      messages: [
        { role: 'system', content: systemPrompt(category) },
        ...cleanHistory(input.history),
        {
          role: 'user',
          content: `${heading}\n\nCurrent text:\n${DOCUMENT_OPEN}\n${content}\n${DOCUMENT_CLOSE}\n\n${message}`,
        },
      ],
      tools: [],
      maxToolCalls: 0,
      executeTool: async () => 'Error: no tools are available.',
      onText: delta => stream.push(delta),
      signal,
      maxTokens: MAX_TOKENS,
      usage,
    });

    if (result.truncated && stream.writingDocument) {
      throw aiError('The document was too long to finish. Ask for a shorter one, or one part at a time.', 'BAD_USER_INPUT');
    }
    const parsed = parseDocumentChatReply(result.text);
    if (!parsed.reply && !parsed.content) throw aiError('The AI returned nothing. Try again.', 'BAD_USER_INPUT');
    const reply =
      (parsed.reply || (parsed.content ? 'Here is the updated text.' : '')) +
      (result.truncated ? '\n\n*(The reply was cut short.)*' : '');

    const costUsd = costOf(usage, findModel(settings, model));
    await logAiUsage({
      userId: user._id,
      feature: HrAiFeature.DRAFTING,
      model,
      usage,
      costUsd,
      latencyMs: Date.now() - started,
      succeeded: true,
    });
    return {
      reply,
      content: parsed.content ? parsed.content.slice(0, MAX_HR_DOCUMENT_CONTENT_LENGTH) : null,
      changeSummary: parsed.content ? parsed.changeSummary : null,
      costUsd,
      warning: budget.warning,
    };
  } catch (error) {
    // A budget refusal made no model call: nothing to log.
    if (aiErrorCode(error) !== 'BUDGET_EXCEEDED') {
      await logAiUsage({
        userId: user._id,
        feature: HrAiFeature.DRAFTING,
        model,
        usage,
        costUsd: costOf(usage, findModel(settings, model)),
        latencyMs: Date.now() - started,
        succeeded: false,
        error: (error as Error).message?.slice(0, 500),
      });
    }
    throw error;
  } finally {
    busyUsers.delete(user._id);
  }
}
