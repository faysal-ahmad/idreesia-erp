import OpenAI from 'openai';
import type {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from 'openai/resources/chat/completions';

/**
 * The one way the ERP calls a language model: DigitalOcean Serverless
 * Inference through its OpenAI-compatible Chat Completions API, so all model
 * spend is billed by DO. The model comes from the caller (the AI settings),
 * never from code.
 *
 * DO_INFERENCE_KEY is a model access key restricted to the models the ERP
 * uses; DO_INFERENCE_URL overrides the endpoint (tests, a proxy).
 */

const DEFAULT_BASE_URL = 'https://inference.do-ai.run/v1';

/** Room for the model's hidden reasoning as well as its answer. */
const DEFAULT_MAX_TOKENS = 8000;

let client: OpenAI | null = null;

export const isLlmConfigured = () => !!process.env.DO_INFERENCE_KEY;

function getClient(): OpenAI {
  if (!process.env.DO_INFERENCE_KEY) {
    throw new Error('The AI assistant is not configured (DO_INFERENCE_KEY is not set).');
  }
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.DO_INFERENCE_KEY,
      baseURL: process.env.DO_INFERENCE_URL || DEFAULT_BASE_URL,
      maxRetries: 2,
      timeout: 120_000,
    });
  }
  return client;
}

/** Lets tests replace the client. */
export function setLlmClientForTests(testClient: OpenAI | null) {
  client = testClient;
}

export interface LlmUsage {
  inputTokens: number;
  outputTokens: number;
  /** Part of outputTokens: the model's hidden reasoning. */
  reasoningTokens: number;
}

export const emptyLlmUsage = (): LlmUsage => ({
  inputTokens: 0,
  outputTokens: 0,
  reasoningTokens: 0,
});

interface RawUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  completion_tokens_details?: { reasoning_tokens?: number } | null;
}

/** Adds a response's usage to the running total (mutated, so callers can read it after a failure). */
function addUsage(total: LlmUsage, usage: RawUsage | null | undefined) {
  if (!usage) return;
  Object.assign(total, {
    inputTokens: total.inputTokens + (usage.prompt_tokens ?? 0),
    outputTokens: total.outputTokens + (usage.completion_tokens ?? 0),
    reasoningTokens: total.reasoningTokens + (usage.completion_tokens_details?.reasoning_tokens ?? 0),
  });
}

export type LlmMessage = ChatCompletionMessageParam;
export type LlmTool = ChatCompletionTool;

// ---------------------------------------------------------------------------
// One-shot completion (drafting, rule extraction).

export interface CompleteParams {
  model: string;
  messages: LlmMessage[];
  /** Ask for a JSON object reply. */
  json?: boolean;
  maxTokens?: number;
}

export async function completeChat({ model, messages, json, maxTokens }: CompleteParams) {
  const request: ChatCompletionCreateParamsNonStreaming = {
    model,
    messages,
    max_tokens: maxTokens ?? DEFAULT_MAX_TOKENS,
  };
  if (json) request.response_format = { type: 'json_object' };
  const response = await getClient().chat.completions.create(request);
  const usage = emptyLlmUsage();
  addUsage(usage, response.usage);
  const choice = response.choices[0];
  return {
    text: choice?.message?.content ?? '',
    finishReason: choice?.finish_reason ?? null,
    usage,
  };
}

// ---------------------------------------------------------------------------
// Streamed answer with tool calls (the assistant chat).

export interface ToolCallRequest {
  id: string;
  name: string;
  /** The raw JSON arguments the model wrote. */
  arguments: string;
}

export interface ToolLoopParams {
  model: string;
  messages: LlmMessage[];
  tools: LlmTool[];
  /** Most tool calls in the whole turn; after that the model must answer. */
  maxToolCalls: number;
  /** Runs one tool call and returns the text sent back to the model. Never throws. */
  executeTool: (call: ToolCallRequest) => Promise<string>;
  /** Answer text as it streams. */
  onText?: (delta: string) => void;
  signal?: AbortSignal;
  maxTokens?: number;
  /** Tokens are added here as each round finishes, so a failed turn's spend can still be logged. */
  usage?: LlmUsage;
}

export interface ToolLoopResult {
  text: string;
  usage: LlmUsage;
  toolCallCount: number;
  /** The model stopped because of max_tokens rather than finishing. */
  truncated: boolean;
}

interface StreamedToolCall {
  id: string;
  name: string;
  arguments: string;
}

/**
 * Streams the model's reply; when it asks for tools, runs them and streams
 * again, until it answers in text or runs out of tool calls. Usage from every
 * round is added up.
 */
export async function runToolLoop(params: ToolLoopParams): Promise<ToolLoopResult> {
  const { model, tools, maxToolCalls, executeTool, onText, signal } = params;
  const messages = [...params.messages];
  const usage = params.usage ?? emptyLlmUsage();
  let toolCallCount = 0;
  let text = '';

  for (;;) {
    const toolsAllowed = toolCallCount < maxToolCalls;
    const stream = await getClient().chat.completions.create(
      {
        model,
        messages,
        max_tokens: params.maxTokens ?? DEFAULT_MAX_TOKENS,
        stream: true,
        stream_options: { include_usage: true },
        ...(toolsAllowed ? { tools } : {}),
      },
      { signal }
    );

    text = '';
    let reasoning = '';
    let finishReason: string | null = null;
    const calls: StreamedToolCall[] = [];

    for await (const chunk of stream) {
      addUsage(usage, chunk.usage);
      const choice = chunk.choices?.[0];
      if (!choice) continue;
      const delta = choice.delta as typeof choice.delta & { reasoning_content?: string };
      if (delta?.reasoning_content) reasoning += delta.reasoning_content;
      if (delta?.content) {
        text += delta.content;
        onText?.(delta.content);
      }
      delta?.tool_calls?.forEach(part => {
        const index = part.index ?? 0;
        calls[index] ??= { id: '', name: '', arguments: '' };
        if (part.id) calls[index].id = part.id;
        if (part.function?.name) calls[index].name += part.function.name;
        if (part.function?.arguments) calls[index].arguments += part.function.arguments;
      });
      if (choice.finish_reason) finishReason = choice.finish_reason;
    }

    const requested = calls.filter(call => call?.name);
    if (requested.length === 0 || !toolsAllowed) {
      return { text, usage, toolCallCount, truncated: finishReason === 'length' };
    }

    // Reasoning models expect their reasoning back while a turn's tool calls
    // are still being worked through.
    messages.push({
      role: 'assistant',
      content: text || null,
      tool_calls: requested.map(call => ({
        id: call.id,
        type: 'function' as const,
        function: { name: call.name, arguments: call.arguments },
      })),
      ...(reasoning ? { reasoning_content: reasoning } : {}),
    } as LlmMessage);

    for (const call of requested) {
      toolCallCount += 1;
      const content =
        toolCallCount > maxToolCalls
          ? 'Error: too many queries for one question. Answer with what you have.'
          : await executeTool(call);
      messages.push({ role: 'tool', tool_call_id: call.id, content });
    }
  }
}
