/*
 * Turns speech into text with TinyASR (see README.md), for use-dictation.ts. One worker does
 * one dictation: it's ended afterwards, which also frees the memory of the model.
 *
 * In:  { type: 'start', language: 'ur' | 'en' }, { type: 'audio', samples: Float32Array },
 *      { type: 'stop' }
 * Out: { type: 'progress', percent } while the model is downloaded, { type: 'ready' },
 *      { type: 'events', events } (see utilities/dictation.ts), { type: 'stopped' },
 *      { type: 'error', reason: 'download' | 'stalled' | 'unsupported' | 'failed' }
 */

// The folder of the engine and models. Rename it when any file in it changes, as browsers
// keep the files for good.
const VERSION = 'v10';
const CACHE_PREFIX = 'tinyasr-';
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;
const MODELS = { ur: 'hi-mr-ur.tzf.gz', en: 'en-ru-uk.tzf.gz' };
// The width of the search for the best text: the library's default.
const BEAM = 4;
const ERROR_BYTES = 512;
// A download that receives nothing for this long is given up.
const STALLED_MS = 30_000;

let engine = null;
let session = 0;

class DictationError extends Error {
  constructor(reason, message) {
    super(message);
    this.reason = reason;
  }
}

/** Null if the browser doesn't let us keep files, e.g. because the disk is full. */
async function openCache() {
  try {
    const names = await caches.keys();
    await Promise.all(
      names
        .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        .map(name => caches.delete(name))
    );
    return await caches.open(CACHE_NAME);
  } catch {
    return null;
  }
}

/**
 * Downloads a file. Calls onPercent with each new whole percentage, if the server says how
 * large the file is.
 */
async function download(url, onPercent) {
  const aborter = new AbortController();
  let stalled = false;
  let timer;
  const waitForMore = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      stalled = true;
      aborter.abort();
    }, STALLED_MS);
  };
  try {
    waitForMore();
    const response = await fetch(url, { signal: aborter.signal });
    // Meteor answers with the app's page if there is no such file.
    const isPage = (response.headers.get('Content-Type') || '').includes(
      'text/html'
    );
    if (!response.ok || isPage) throw new Error(`${url}: ${response.status}`);
    // The size is of what is sent, which a proxy may have compressed.
    const total = response.headers.get('Content-Encoding')
      ? 0
      : Number(response.headers.get('Content-Length'));

    const reader = response.body.getReader();
    const pieces = [];
    let loaded = 0;
    let percent = -1;
    for (;;) {
      waitForMore();
      const { done, value } = await reader.read();
      if (done) break;
      pieces.push(value);
      loaded += value.length;
      const next = total ? Math.min(100, Math.floor((loaded / total) * 100)) : -1;
      if (next > percent) {
        percent = next;
        onPercent?.(percent);
      }
    }
    return await new Blob(pieces).arrayBuffer();
  } catch (error) {
    throw new DictationError(stalled ? 'stalled' : 'download', String(error));
  } finally {
    clearTimeout(timer);
  }
}

async function getFile(cache, name, onPercent) {
  const url = `/tinyasr/${VERSION}/${name}`;
  const kept = await cache?.match(url).catch(() => undefined);
  if (kept) return kept.arrayBuffer();

  const bytes = await download(url, onPercent);
  await cache?.put(url, new Response(bytes)).catch(() => {});
  return bytes;
}

async function unpack(buffer) {
  const bytes = new Uint8Array(buffer);
  // Already unpacked on the way here, if a proxy declared it as compressed.
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** The faster build where the browser can run it. */
async function getEngineFile(cache) {
  for (const name of ['tinyasr-relaxed.wasm', 'tinyasr.wasm']) {
    const bytes = await getFile(cache, name);
    if (WebAssembly.validate(bytes)) return bytes;
  }
  throw new DictationError(
    'unsupported',
    'This browser cannot run the engine.'
  );
}

// The engine's memory moves when it grows, so this is looked up each time.
const memory = () => new Uint8Array(engine.memory.buffer);

function write(bytes) {
  const pointer = engine.tinyasr_alloc(bytes.length);
  memory().set(bytes, pointer);
  return pointer;
}

function read(pointer) {
  const bytes = memory();
  return new TextDecoder().decode(
    bytes.subarray(pointer, bytes.indexOf(0, pointer))
  );
}

/** Calls a function of the library that returns null and a message if it fails. */
function create(call) {
  const message = engine.tinyasr_alloc(ERROR_BYTES);
  memory()[message] = 0;
  const pointer = call(message, ERROR_BYTES);
  const text = read(message);
  engine.tinyasr_dealloc(message, ERROR_BYTES);
  if (!pointer) throw new Error(text || 'TinyASR failed without a message.');
  return pointer;
}

const postEvents = pointer => {
  const events = JSON.parse(read(pointer));
  if (events.length) postMessage({ type: 'events', events });
};

async function start(language) {
  const cache = await openCache();
  const [engineFile, model, vad] = await Promise.all([
    getEngineFile(cache),
    // Nearly all of the download, so its progress stands for the whole.
    getFile(cache, MODELS[language], percent =>
      postMessage({ type: 'progress', percent })
    ).then(unpack),
    getFile(cache, 'silero_vad.onnx.gz').then(unpack),
  ]);
  const { instance } = await WebAssembly.instantiate(engineFile, {
    env: { now: () => performance.now() / 1000 },
  });
  engine = instance.exports;

  const modelPointer = write(model);
  const vadPointer = write(vad);
  const models = create((...error) =>
    engine.tinyasr_load(
      modelPointer,
      model.length,
      vadPointer,
      vad.length,
      ...error
    )
  );
  // It has made its own copies.
  engine.tinyasr_dealloc(modelPointer, model.length);
  engine.tinyasr_dealloc(vadPointer, vad.length);

  const code = write(new TextEncoder().encode(`${language}\0`));
  session = create((...error) =>
    engine.tinyasr_session_new(
      models,
      code,
      engine.tinyasr_clock(),
      BEAM,
      0,
      ...error
    )
  );
  postMessage({ type: 'ready' });
}

function hear(samples) {
  const size = samples.length * 4;
  const pointer = engine.tinyasr_alloc(size);
  new Float32Array(engine.memory.buffer, pointer, samples.length).set(samples);
  postEvents(engine.tinyasr_session_push(session, pointer, samples.length));
  engine.tinyasr_dealloc(pointer, size);
}

onmessage = async ({ data }) => {
  try {
    if (data.type === 'start') await start(data.language);
    else if (data.type === 'audio') hear(data.samples);
    else if (data.type === 'stop') {
      postEvents(engine.tinyasr_session_finish(session));
      postMessage({ type: 'stopped' });
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Dictation failed', error);
    postMessage({ type: 'error', reason: error.reason || 'failed' });
  }
};
