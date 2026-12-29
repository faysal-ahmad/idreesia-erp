import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import type { RealtimeConnection } from '@elevenlabs/client';

import { CREATE_CORRESPONDENCE_TRANSCRIPTION_TOKEN } from './gql';

const MODEL_ID = 'scribe_v3_live';
/** A pause this long ends a phrase, which then no longer changes. */
const PAUSE_SECONDS = 1.2;
/** How long to wait for the last words after stopping. */
const LAST_WORDS_MS = 3000;

export type DictationLanguage = 'ur' | 'en';
type Status = 'idle' | 'starting' | 'listening' | 'stopping';

interface Options {
  /** Words that are final. */
  onPhrase: (text: string) => void;
  onError: (message: string) => void;
}

const microphoneProblem = (error: unknown) => {
  const { name } = error as Error;
  if (name === 'NotAllowedError')
    return 'The microphone is blocked. Allow it for this site in the browser, or type the letter.';
  if (name === 'NotFoundError') return 'No microphone was found. Connect one, or type the letter.';
  if (name === 'NotReadableError')
    return 'The microphone could not be opened. Another program may be using it.';
  return 'The microphone could not be started. You can type the letter instead.';
};

/** Asks for the microphone, so that a refusal is known before anything else is started. */
async function checkMicrophone() {
  // Browsers leave it out on pages without HTTPS.
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('No access to microphones');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  stream.getTracks().forEach(track => track.stop());
}

const dictationProblem = (type: string) => {
  if (type === 'session_time_limit_exceeded')
    return 'Dictation was on for a long time and has stopped. Start it again to go on.';
  if (type === 'insufficient_audio_activity')
    return 'Dictation has stopped, because nothing was heard. Start it again to go on.';
  return 'Dictation has stopped because of a problem. Start it again, or type the letter.';
};

/**
 * Turns speech into text while someone speaks, with ElevenLabs. The audio goes from the
 * browser straight to ElevenLabs and isn't kept by us.
 */
const useDictation = ({ onPhrase, onError }: Options) => {
  const [status, setStatus] = useState<Status>('idle');
  // What is being recognised. It still changes, until it becomes a phrase.
  const [partial, setPartial] = useState('');
  const partialRef = useRef('');
  const connectionRef = useRef<RealtimeConnection | null>(null);
  // Goes up with every start and end, so that whatever belongs to an earlier one is ignored.
  const runRef = useRef(0);
  const stopRef = useRef<{ promise: Promise<void>; resolve: () => void } | null>(null);
  const callbacks = useRef({ onPhrase, onError });
  useEffect(() => {
    callbacks.current = { onPhrase, onError };
  });
  const [createToken] = useMutation(CREATE_CORRESPONDENCE_TRANSCRIPTION_TOKEN);

  const showPartial = (text: string) => {
    partialRef.current = text;
    setPartial(text);
  };

  /** Ends the dictation and releases the microphone. Words not final yet are kept too. */
  const end = (problem?: string) => {
    runRef.current += 1;
    connectionRef.current?.close();
    connectionRef.current = null;
    if (partialRef.current.trim()) callbacks.current.onPhrase(partialRef.current.trim());
    showPartial('');
    setStatus('idle');
    stopRef.current?.resolve();
    stopRef.current = null;
    if (problem) callbacks.current.onError(problem);
  };

  const start = async (language: DictationLanguage) => {
    runRef.current += 1;
    const run = runRef.current;
    const isCurrent = () => runRef.current === run;
    setStatus('starting');

    try {
      await checkMicrophone();
    } catch (error) {
      if (isCurrent()) end(microphoneProblem(error));
      return;
    }
    try {
      if (!isCurrent()) return;
      // Only loaded by those who dictate.
      const { CommitStrategy, RealtimeEvents, Scribe } = await import('@elevenlabs/client').catch(
        () => {
          throw new Error('Dictation could not be loaded. Reload the page, or type the letter.');
        }
      );
      if (!isCurrent()) return;
      const { data } = await createToken();
      const token = data?.createCorrespondenceTranscriptionToken;
      if (!isCurrent()) return;
      if (!token) throw new Error('Dictation is not available right now.');

      const connection = Scribe.connect({
        token,
        modelId: MODEL_ID,
        languageCode: language,
        commitStrategy: CommitStrategy.VAD,
        vadSilenceThresholdSecs: PAUSE_SECONDS,
        microphone: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      connectionRef.current = connection;
      connection.on(RealtimeEvents.AUDIO_STARTED, () => {
        if (isCurrent()) setStatus(current => (current === 'starting' ? 'listening' : current));
      });
      connection.on(RealtimeEvents.PARTIAL_TRANSCRIPT, ({ text }) => {
        if (isCurrent()) showPartial(text);
      });
      connection.on(RealtimeEvents.COMMITTED_TRANSCRIPT, ({ text }) => {
        if (!isCurrent()) return;
        showPartial('');
        if (text.trim()) callbacks.current.onPhrase(text.trim());
        if (stopRef.current) end();
      });
      connection.on(RealtimeEvents.ERROR, ({ message_type: type }) => {
        if (!isCurrent()) return;
        // While stopping, there was nothing left to finish.
        if (stopRef.current) end();
        else if (type !== 'commit_throttled') end(dictationProblem(type));
      });
      connection.on(RealtimeEvents.CLOSE, () => {
        if (isCurrent()) end(stopRef.current ? undefined : dictationProblem('closed'));
      });
    } catch (error) {
      if (isCurrent()) end((error as Error).message);
    }
  };

  /** Stops listening. Resolves once the last words have been passed on. */
  const stop = (): Promise<void> => {
    if (stopRef.current) return stopRef.current.promise;
    const connection = connectionRef.current;
    if (!connection || status !== 'listening') {
      end();
      return Promise.resolve();
    }
    const run = runRef.current;
    let resolve = () => {};
    const promise = new Promise<void>(done => {
      resolve = done;
    });
    stopRef.current = { promise, resolve };
    setStatus('stopping');
    try {
      connection.mute();
      connection.commit();
    } catch {
      // It has just been closed.
      end();
      return promise;
    }
    setTimeout(() => {
      if (runRef.current === run) end();
    }, LAST_WORDS_MS);
    return promise;
  };

  // Leaving the page releases the microphone.
  useEffect(
    () => () => {
      runRef.current += 1;
      connectionRef.current?.close();
      connectionRef.current = null;
    },
    []
  );

  return { status, partial, start, stop };
};

export default useDictation;
