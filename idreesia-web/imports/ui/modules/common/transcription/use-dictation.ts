import { useEffect, useRef, useState } from 'react';

import {
  readDictationEvents,
  type DictationEvent,
} from 'meteor/idreesia-common/utilities/dictation';

/** In public/tinyasr, as Meteor doesn't bundle workers. See the README there. */
const WORKER_URL = '/tinyasr/worker.js';
const MICROPHONE_URL = '/tinyasr/microphone-worklet.js';
/** For one that was left on. */
const MAX_SESSION_MS = 30 * 60 * 1000;
/** How long to wait for the last words after stopping. A slow computer can be behind. */
const LAST_WORDS_MS = 15_000;

export type DictationLanguage = 'ur' | 'en';
type Status = 'idle' | 'starting' | 'listening' | 'stopping';

interface Options {
  /** Words that are final. */
  onPhrase: (text: string) => void;
  onError: (message: string) => void;
}

type WorkerMessage =
  | { type: 'progress'; percent: number }
  | { type: 'ready' }
  | { type: 'events'; events: DictationEvent[] }
  | { type: 'stopped' }
  | { type: 'error'; reason: 'download' | 'stalled' | 'unsupported' | 'failed' };

const UNSUPPORTED =
  'This browser is too old for dictation. Update it or use another one, or type the text.';
const STOPPED =
  'Dictation has stopped because of a problem. Start it again, or type the text.';
const PROBLEMS = {
  download:
    'Dictation could not be downloaded. Check the internet connection and try again, or type the text.',
  stalled:
    'The download of dictation has stopped moving. Check the internet connection and try again, or type the text.',
  unsupported: UNSUPPORTED,
  failed: STOPPED,
};

const microphoneProblem = (error: unknown) => {
  const { name } = error as Error;
  if (name === 'NotAllowedError')
    return 'The microphone is blocked. Allow it for this site in the browser, or type the text.';
  if (name === 'NotFoundError') return 'No microphone was found. Connect one, or type the text.';
  if (name === 'NotReadableError')
    return 'The microphone could not be opened. Another program may be using it.';
  return 'The microphone could not be started. You can type the text instead.';
};

const openMicrophone = async () => {
  // Browsers leave it out on pages without HTTPS.
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('No access to microphones');
  return navigator.mediaDevices.getUserMedia({ audio: true });
};

const isSupported = () =>
  [
    typeof Worker,
    typeof WebAssembly,
    typeof DecompressionStream,
    typeof AudioContext,
    // Browsers leave it out on pages without HTTPS, where there is no microphone either.
    window.isSecureContext ? typeof AudioWorkletNode : '',
  ].every(type => type !== 'undefined');

/** What one dictation uses, until it is released. */
interface Session {
  worker?: Worker;
  stream?: MediaStream;
  audio?: AudioContext;
  timer?: ReturnType<typeof setTimeout>;
}

const releaseMicrophone = (session: Session) => {
  session.stream?.getTracks().forEach(track => track.stop());
  // Fails if it is closed already.
  session.audio?.close().catch(() => {});
};

const release = (session: Session | null) => {
  if (!session) return;
  clearTimeout(session.timer);
  releaseMicrophone(session);
  session.worker?.terminate();
};

/**
 * Turns speech into text while someone speaks, with TinyASR. It runs in the browser, so the
 * audio never leaves the computer. The first time, the model of the language is downloaded
 * (about 35 MB), and the browser then keeps it.
 */
const useDictation = ({ onPhrase, onError }: Options) => {
  const [status, setStatus] = useState<Status>('idle');
  // Of the model's download, while there is one.
  const [downloadPercent, setDownloadPercent] = useState<number | null>(null);
  // What is being recognised. It still changes, until it becomes a phrase.
  const [partial, setPartial] = useState('');
  const partialRef = useRef('');
  // Whatever belongs to an earlier one is ignored.
  const sessionRef = useRef<Session | null>(null);
  const stopRef = useRef<{ promise: Promise<void>; resolve: () => void } | null>(null);
  const callbacks = useRef({ onPhrase, onError });
  useEffect(() => {
    callbacks.current = { onPhrase, onError };
  });

  const showPartial = (text: string) => {
    partialRef.current = text;
    setPartial(text);
  };

  /** Ends the dictation and releases the microphone. Words not final yet are kept too. */
  const end = (problem?: string) => {
    release(sessionRef.current);
    sessionRef.current = null;
    if (partialRef.current) callbacks.current.onPhrase(partialRef.current);
    showPartial('');
    setDownloadPercent(null);
    setStatus('idle');
    stopRef.current?.resolve();
    stopRef.current = null;
    if (problem) callbacks.current.onError(problem);
  };

  /** Starts passing on what the microphone hears. */
  const listen = async () => {
    const session = sessionRef.current;
    if (!session?.stream || !session.worker) return;
    const { stream, worker } = session;
    const isCurrent = () => sessionRef.current === session;
    try {
      const audio = new AudioContext();
      session.audio = audio;
      await audio.audioWorklet.addModule(MICROPHONE_URL);
      if (!isCurrent()) return;
      const microphone = new AudioWorkletNode(audio, 'microphone');
      microphone.port.onmessage = ({ data: samples }: MessageEvent<Float32Array>) => {
        if (isCurrent()) worker.postMessage({ type: 'audio', samples }, [samples.buffer]);
      };
      audio.createMediaStreamSource(stream).connect(microphone);
      if (audio.state === 'suspended') await audio.resume();
      if (!isCurrent()) return;
      session.timer = setTimeout(() => {
        if (isCurrent())
          end('Dictation was on for a long time and has stopped. Start it again to go on.');
      }, MAX_SESSION_MS);
      setStatus('listening');
    } catch (error) {
      if (isCurrent()) end(microphoneProblem(error));
    }
  };

  const start = async (language: DictationLanguage) => {
    release(sessionRef.current);
    const session: Session = {};
    sessionRef.current = session;
    const isCurrent = () => sessionRef.current === session;
    setDownloadPercent(null);
    setStatus('starting');
    if (!isSupported()) {
      end(UNSUPPORTED);
      return;
    }

    // First, so that a refusal is known before anything is downloaded.
    try {
      session.stream = await openMicrophone();
    } catch (error) {
      if (isCurrent()) end(microphoneProblem(error));
      return;
    }
    if (!isCurrent()) {
      releaseMicrophone(session);
      return;
    }
    // Not when we stop it ourselves.
    session.stream.getAudioTracks()[0]?.addEventListener('ended', () => {
      if (isCurrent() && !stopRef.current)
        end('The microphone was disconnected. Connect it and start again, or type the text.');
    });

    const worker = new Worker(WORKER_URL);
    session.worker = worker;
    worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (!isCurrent()) return;
      if (data.type === 'progress') setDownloadPercent(data.percent);
      else if (data.type === 'ready') listen();
      else if (data.type === 'events') {
        const { phrases, partial: next } = readDictationEvents(data.events);
        if (next !== undefined) showPartial(next);
        phrases.forEach(phrase => callbacks.current.onPhrase(phrase));
      } else if (data.type === 'stopped') {
        // Everything is final by now.
        showPartial('');
        end();
      } else end(PROBLEMS[data.reason]);
    };
    // The worker itself could not be loaded.
    worker.onerror = () => {
      if (isCurrent()) end(PROBLEMS.download);
    };
    worker.postMessage({ type: 'start', language });
  };

  /** Stops listening, or cancels starting. Resolves once the last words have been passed on. */
  const stop = (): Promise<void> => {
    if (stopRef.current) return stopRef.current.promise;
    const session = sessionRef.current;
    if (!session?.worker || status !== 'listening') {
      end();
      return Promise.resolve();
    }
    let resolve = () => {};
    const promise = new Promise<void>(done => {
      resolve = done;
    });
    stopRef.current = { promise, resolve };
    setStatus('stopping');
    releaseMicrophone(session);
    session.worker.postMessage({ type: 'stop' });
    clearTimeout(session.timer);
    session.timer = setTimeout(() => {
      if (sessionRef.current === session) end();
    }, LAST_WORDS_MS);
    return promise;
  };

  // Leaving the page releases the microphone.
  useEffect(
    () => () => {
      release(sessionRef.current);
      sessionRef.current = null;
    },
    []
  );

  return { status, downloadPercent, partial, start, stop };
};

export default useDictation;
