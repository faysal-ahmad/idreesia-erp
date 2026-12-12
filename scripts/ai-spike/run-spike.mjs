#!/usr/bin/env node
/**
 * Phase 0 spike for the HR AI plan (_plan_documents/hr-ai-plan.md).
 *
 * Runs a fixed set of HR questions (tool calling + MongoDB queries) and drafting
 * tasks against one or more DO Serverless Inference models, and writes the
 * transcripts and token usage to a JSON file for review.
 *
 *   node scripts/ai-spike/run-spike.mjs --out <dir> [--models a,b] [--only q1,d2]
 *
 * Reads DO_INFERENCE_KEY from idreesia-web/.env. Connects to SPIKE_MONGO_URL,
 * default the local docker Mongo. Queries are read-only (aggregate only) and
 * pass through a cut-down version of the access policy planned for run_query:
 * payroll collections are refused and personal identifiers are stripped.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import dotenv from 'dotenv';
import mongodb from 'mongodb';
import OpenAI from 'openai';

const { BSON, MongoClient } = mongodb;
const { EJSON } = BSON;

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(here, '../../idreesia-web/.env'), quiet: true });

const { values: args } = parseArgs({
  options: {
    out: { type: 'string' },
    models: { type: 'string', default: 'deepseek-v4-flash-0731' },
    only: { type: 'string' },
  },
});
if (!args.out) throw new Error('--out <dir> is required');
if (!process.env.DO_INFERENCE_KEY) throw new Error('DO_INFERENCE_KEY not set');

const MONGO_URL =
  process.env.SPIKE_MONGO_URL ||
  'mongodb://localhost:27017/idreesia-erp?directConnection=true';
const TODAY = new Date().toISOString().slice(0, 10);
const MAX_TOOL_ROUNDS = 8;
const ROW_CAP = 200;
const RESULT_CHAR_CAP = 50_000;

const client = new OpenAI({
  apiKey: process.env.DO_INFERENCE_KEY,
  baseURL: 'https://inference.do-ai.run/v1',
});
const mongo = new MongoClient(MONGO_URL, { readPreference: 'secondaryPreferred' });
const db = mongo.db();

// ---------------------------------------------------------------------------
// Access policy (spike version)

const ALLOWED = new Set([
  'common-people',
  'hr-jobs',
  'hr-employment-events',
  'hr-employee-day-attendances',
  'hr-leave-types',
  'hr-leave-requests',
  'hr-leave-adjustments',
  'hr-ncrs',
  'hr-documents',
  'hr-document-revisions',
  'hr-training-courses',
  'hr-training-sessions',
  'hr-competencies',
  'hr-employee-competences',
]);
const BANNED_STAGES = new Set(['$out', '$merge', '$function', '$accumulator', '$where']);
const STRIPPED_FIELDS = new Set([
  'cnicNumber',
  'contactNumber1',
  'contactNumber2',
  'contactNumber1Subscribed',
  'contactNumber2Subscribed',
  'currentAddress',
  'bankAccountDetails',
  'imageVectorData',
  'imageKey',
  'imageThumbnailKey',
  'salary',
  'benefits',
]);

class PolicyError extends Error {}

function checkPipeline(collection, pipeline, depth = 0) {
  if (!ALLOWED.has(collection)) {
    throw new PolicyError(
      `Access denied: the user is not permitted to query "${collection}".`
    );
  }
  if (!Array.isArray(pipeline)) throw new PolicyError('pipeline must be an array');
  if (pipeline.length > 50) throw new PolicyError('pipeline has more than 50 stages');
  for (const stage of pipeline) {
    const [name] = Object.keys(stage);
    if (BANNED_STAGES.has(name)) throw new PolicyError(`stage ${name} is not allowed`);
    const body = stage[name];
    if (name === '$lookup' || name === '$graphLookup') {
      checkPipeline(body.from, body.pipeline || [], depth + 1);
    } else if (name === '$unionWith') {
      const coll = typeof body === 'string' ? body : body.coll;
      checkPipeline(coll, typeof body === 'string' ? [] : body.pipeline || [], depth + 1);
    } else if (name === '$facet') {
      for (const sub of Object.values(body)) checkPipeline(collection, sub, depth + 1);
    }
  }
  const text = JSON.stringify(pipeline);
  if (text.includes('"$where"') || text.includes('"$function"')) {
    throw new PolicyError('server-side JavaScript is not allowed');
  }
}

function strip(value) {
  if (Array.isArray(value)) return value.map(strip);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (!STRIPPED_FIELDS.has(k)) out[k] = strip(v);
    }
    return out;
  }
  return value;
}

async function runQuery({ collection, pipeline }) {
  const parsed = EJSON.deserialize(pipeline ?? [], { relaxed: true });
  checkPipeline(collection, parsed);
  const capped = [...parsed, { $limit: ROW_CAP }];
  const started = Date.now();
  const rows = await db
    .collection(collection)
    .aggregate(capped, { maxTimeMS: 8000 })
    .toArray();
  const ms = Date.now() - started;
  let text = EJSON.stringify(strip(rows), { relaxed: true });
  let truncated = false;
  if (text.length > RESULT_CHAR_CAP) {
    text = text.slice(0, RESULT_CHAR_CAP);
    truncated = true;
  }
  return { rowCount: rows.length, ms, truncated, text };
}

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'run_query',
      description:
        'Run a read-only MongoDB aggregation pipeline on one collection and return the result rows as JSON. ' +
        `At most ${ROW_CAP} rows are returned, so aggregate ($group, $count) instead of listing when you need totals.`,
      parameters: {
        type: 'object',
        properties: {
          collection: { type: 'string', description: 'Collection name from the data dictionary' },
          pipeline: {
            type: 'array',
            items: { type: 'object' },
            description: 'Aggregation pipeline stages. Write BSON dates as {"$date": "<ISO-8601>"}.',
          },
        },
        required: ['collection', 'pipeline'],
      },
    },
  },
];

const dictionary = fs.readFileSync(path.join(here, 'data-dictionary.md'), 'utf8');

const QUERY_SYSTEM_PROMPT = `You are the HR assistant in an organisation's ERP. You answer questions about HR – Employees data by querying the database with the run_query tool.

Today is ${TODAY}.

The user asking has these HR permissions:
- View employees and their QMS records (NCRs, documents, training): yes
- View payroll (salaries, loans, bonuses): no
- View restricted NCRs: no

Rules:
- Always get facts from run_query; never guess numbers or names.
- If a tool result says access is denied, tell the user plainly that they don't have permission to see that data. Don't try to work around it.
- If a query returns an error, fix the query and try again.
- Answer briefly, in plain language. Use a short table when listing several rows. Don't show ids.
- If the data needed doesn't exist (an empty collection, no matching records), say so.

${dictionary}`;

// ---------------------------------------------------------------------------
// Tasks

const QUESTIONS = [
  ['q01', 'How many current employees are there?'],
  ['q02', 'How many current employees are there in each job?'],
  ['q03', 'Which job has the most employees, and how many?'],
  ['q04', 'Which jobs currently have no employees?'],
  ['q05', 'How many employees joined in 2025?'],
  ['q06', 'How many employees have exited in the last 12 months, and why did they leave?'],
  ['q07', 'Who is the longest-serving current employee, and since when?'],
  ['q08', 'What is the average length of service of current employees, in years?'],
  ['q09', 'How many current employees have an ERP user account?'],
  ['q10', 'How many employees are on probation right now?'],
  ['q11', 'How many employment events of each type have been recorded?'],
  ['q12', 'Which employees have been absent the most days since 1 December 2026? Show the top 5.'],
  ['q13', 'How many absences were recorded on 5 December 2026, by job?'],
  ['q14', 'Which Kitchen Staff employees were absent on 2 December 2026?'],
  ['q15', 'What was the absence rate for each job over the last 7 days?'],
  ['q16', 'What leave types do we have, and which ones are unpaid?'],
  ['q17', 'Are there any open NCRs? List them by severity.'],
  ['q18', 'Which employees changed jobs this year?'],
  ['q19', 'What is the salary of the employees in the Kitchen Staff job?'],
  ['q20', 'How many current employees have no employment start date recorded?'],
];

const SOP_SYSTEM_PROMPT = `You draft controlled documents (SOPs) for an organisation's HR quality management system. Write in Markdown with these sections, in this order, as level-2 headings: Purpose, Scope, Responsibilities, Procedure, Records, References. Number the procedure steps. Be specific and practical; don't invent laws or standards by name. Output only the document.`;

const NCR_SYSTEM_PROMPT = `You turn an incident description into a draft non-conformance report (NCR) for an HR quality management system. Reply with only a JSON object with exactly these keys:
- "title": short title, at most 80 characters
- "source": one of "audit", "appraisal", "complaint", "incident", "grievance", "other"
- "severity": one of "minor", "major", "critical"
- "description": what happened, factual, 2-5 sentences
- "rootCause": the likely root cause if the text suggests one, otherwise null
- "suggestedActions": array of 1-4 short corrective or preventive actions`;

const DRAFTS = [
  {
    id: 'd01',
    kind: 'sop',
    prompt:
      'Draft an SOP for kitchen hygiene in a langar (community kitchen) that serves about 3,000 meals a day. Staff work in two shifts. Notes: hand washing before each shift and after handling raw meat, hair covers, daily cleaning of the tandoor area, weekly deep clean, a sick staff member must not handle food.',
  },
  {
    id: 'd02',
    kind: 'sop',
    prompt:
      'Draft an SOP for how employees request leave and how HR approves it. Leave types: casual, sick, annual, unpaid. HR enters requests on behalf of employees and checks with the employee\'s reports-to before approving. Sick leave over 2 days needs a medical certificate.',
  },
  {
    id: 'd03',
    kind: 'review',
    prompt: `Review this SOP revision and suggest changes. Reply in Markdown with two sections: "Suggested changes" (a numbered list, each saying what to change and why) and "Change summary" (one paragraph suitable for a revision history).

# SOP-HR-004 Attendance

## Purpose
To record attendance.

## Procedure
1. Employees come on time.
2. The supervisor marks attendance.
3. Late employees are warned.

## Records
Attendance register.`,
  },
  {
    id: 'd04',
    kind: 'ncr',
    prompt:
      'Yesterday at about 1pm the lunch langar was served 45 minutes late because the tandoor gas cylinder ran out and no spare was available. The purchasing staff said the cylinder order was not placed last week because the person responsible was on leave and nobody covered for him. Around 400 people waited.',
  },
  {
    id: 'd05',
    kind: 'ncr',
    prompt:
      'A visitor complained that a security staff member at the cycle stand spoke rudely to her and refused to let her park, even though there was space. Another staff member confirmed the exchange. This is the second complaint about the same person this month.',
  },
];

// ---------------------------------------------------------------------------
// Runner

function usageOf(response) {
  const u = response.usage || {};
  return {
    input: u.prompt_tokens || 0,
    output: u.completion_tokens || 0,
    reasoning: u.completion_tokens_details?.reasoning_tokens || 0,
  };
}

function addUsage(total, u) {
  total.input += u.input;
  total.output += u.output;
  total.reasoning += u.reasoning;
}

async function runQuestion(model, id, question) {
  const messages = [
    { role: 'system', content: QUERY_SYSTEM_PROMPT },
    { role: 'user', content: question },
  ];
  const usage = { input: 0, output: 0, reasoning: 0 };
  const queries = [];
  const started = Date.now();
  let answer = null;
  let error = null;
  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round += 1) {
      const response = await client.chat.completions.create({
        model,
        messages,
        tools: TOOLS,
        max_tokens: 8000,
      });
      addUsage(usage, usageOf(response));
      const message = response.choices[0].message;
      messages.push(message);
      if (!message.tool_calls?.length) {
        answer = message.content;
        break;
      }
      if (round === MAX_TOOL_ROUNDS) {
        error = 'too many tool rounds';
        break;
      }
      for (const call of message.tool_calls) {
        let content;
        const entry = { arguments: call.function.arguments };
        try {
          const callArgs = JSON.parse(call.function.arguments);
          const result = await runQuery(callArgs);
          entry.rowCount = result.rowCount;
          entry.ms = result.ms;
          content = result.truncated
            ? `${result.text}\n[truncated: result too large, aggregate further]`
            : result.text;
        } catch (e) {
          entry.error = e.message;
          content = `Error: ${e.message}`;
        }
        queries.push(entry);
        messages.push({ role: 'tool', tool_call_id: call.id, content });
      }
    }
  } catch (e) {
    error = e.message;
  }
  return { id, kind: 'question', question, answer, error, queries, usage, ms: Date.now() - started };
}

async function runDraft(model, task) {
  const system =
    task.kind === 'ncr' ? NCR_SYSTEM_PROMPT : SOP_SYSTEM_PROMPT;
  const started = Date.now();
  const request = {
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: task.prompt },
    ],
    max_tokens: 8000,
  };
  if (task.kind === 'ncr') request.response_format = { type: 'json_object' };
  try {
    const response = await client.chat.completions.create(request);
    const output = response.choices[0].message.content;
    const result = { id: task.id, kind: task.kind, prompt: task.prompt, output, usage: usageOf(response), ms: Date.now() - started };
    if (task.kind === 'ncr') {
      try {
        const parsed = JSON.parse(output);
        const problems = [];
        for (const key of ['title', 'source', 'severity', 'description', 'rootCause', 'suggestedActions']) {
          if (!(key in parsed)) problems.push(`missing ${key}`);
        }
        if (!['audit', 'appraisal', 'complaint', 'incident', 'grievance', 'other'].includes(parsed.source)) problems.push('bad source');
        if (!['minor', 'major', 'critical'].includes(parsed.severity)) problems.push('bad severity');
        result.jsonValid = problems.length === 0;
        result.jsonProblems = problems;
      } catch (e) {
        result.jsonValid = false;
        result.jsonProblems = [`not JSON: ${e.message}`];
      }
    }
    return result;
  } catch (e) {
    return { id: task.id, kind: task.kind, prompt: task.prompt, error: e.message, ms: Date.now() - started };
  }
}

async function main() {
  await mongo.connect();
  const only = args.only ? new Set(args.only.split(',')) : null;
  const models = args.models.split(',');
  fs.mkdirSync(args.out, { recursive: true });
  for (const model of models) {
    const results = [];
    for (const [id, question] of QUESTIONS) {
      if (only && !only.has(id)) continue;
      process.stdout.write(`${model} ${id} ... `);
      const r = await runQuestion(model, id, question);
      results.push(r);
      console.log(r.error ? `ERROR ${r.error}` : `${r.queries.length} queries, ${r.usage.input}/${r.usage.output} tokens, ${r.ms} ms`);
    }
    for (const task of DRAFTS) {
      if (only && !only.has(task.id)) continue;
      process.stdout.write(`${model} ${task.id} ... `);
      const r = await runDraft(model, task);
      results.push(r);
      console.log(r.error ? `ERROR ${r.error}` : `${r.usage.input}/${r.usage.output} tokens, ${r.ms} ms${r.jsonValid === false ? ' INVALID JSON' : ''}`);
    }
    const file = path.join(args.out, `${model}.json`);
    fs.writeFileSync(file, JSON.stringify(results, null, 2));
    console.log(`wrote ${file}`);
  }
  await mongo.close();
}

main().catch(async (e) => {
  console.error(e);
  await mongo.close();
  process.exit(1);
});
