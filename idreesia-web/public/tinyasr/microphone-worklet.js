/* global AudioWorkletProcessor, registerProcessor, sampleRate */
/*
 * Passes on what the microphone hears as 16 kHz mono, which is what TinyASR needs, in pieces
 * of 40 ms. From TinyASR's web demo. An AudioContext of 16 kHz would do the same, but gives
 * only silence with some microphones.
 */
const TARGET_RATE = 16000;
const PIECE = 640;

class Microphone extends AudioWorkletProcessor {
  constructor() {
    super();
    this.step = sampleRate / TARGET_RATE;
    // Where the next sample is taken, counted from the start of the block.
    this.position = 0;
    this.lastInput = 0;
    this.lastSmoothed = 0;
    this.piece = [];
  }

  process(inputs) {
    const input = inputs[0][0];
    if (!input) return true;
    const count = input.length;

    // Averaging three samples takes out most of what 16 kHz can't hold.
    const smoothed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const before = i > 0 ? input[i - 1] : this.lastInput;
      const after = i + 1 < count ? input[i + 1] : input[i];
      smoothed[i] = this.step >= 2 ? (before + input[i] + after) / 3 : input[i];
    }

    let { position } = this;
    while (position < count - 1) {
      const index = Math.floor(position);
      const from = index < 0 ? this.lastSmoothed : smoothed[index];
      this.piece.push(from + (smoothed[index + 1] - from) * (position - index));
      position += this.step;
    }
    this.position = position - count;
    this.lastInput = input[count - 1];
    this.lastSmoothed = smoothed[count - 1];

    if (this.piece.length >= PIECE) {
      const samples = Float32Array.from(this.piece);
      this.piece = [];
      this.port.postMessage(samples, [samples.buffer]);
    }
    return true;
  }
}

registerProcessor('microphone', Microphone);
