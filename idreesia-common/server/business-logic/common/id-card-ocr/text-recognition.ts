import fs from 'fs';
import * as cv from '@u4/opencv4nodejs';

import {
  TEXT_RECOGNITION_DICT_PATH,
  TEXT_RECOGNITION_MODEL_PATH,
} from './ocr-model-paths';
import type { TextBox } from './text-detection';

export interface RecognizedText {
  text: string;
  // Mean probability of the characters read, 0-1.
  confidence: number;
}

// The recognition model was converted with a fixed input size (see ocr-model-paths.ts): each line
// is scaled to this height, keeping its aspect ratio up to this width, and padded on the right.
const INPUT_HEIGHT = 48;
const INPUT_WIDTH = 320;
// Mid-gray padding, which is 0 after normalization.
const PAD_VALUE = 127;

let net: cv.Net | undefined;
let labels: string[] | undefined;

function getNet(): cv.Net {
  if (!net) {
    net = cv.readNetFromONNX(TEXT_RECOGNITION_MODEL_PATH);
  }
  return net;
}

// PaddleOCR's CTC labels: 0 is the blank, then the dictionary's characters one per line, then a
// space (the model is trained with use_space_char).
function getLabels(): string[] {
  if (!labels) {
    const lines = fs.readFileSync(TEXT_RECOGNITION_DICT_PATH, 'utf8').split(/\r?\n/);
    if (lines[lines.length - 1] === '') lines.pop();
    labels = ['', ...lines, ' '];
  }
  return labels;
}

// cv.Net has no release(); dropping the reference lets the GC free it. See face-detection.ts.
export function unloadTextRecognitionModel(): void {
  net = undefined;
}

/**
 * Reads the single line of text inside `box` of a BGR image with PaddleOCR's
 * PP-OCRv5 English recognizer (letters, digits and punctuation).
 */
export function recognizeText(image: cv.Mat, box: TextBox): RecognizedText {
  const x = Math.max(0, Math.floor(box.x));
  const y = Math.max(0, Math.floor(box.y));
  const width = Math.min(image.cols - x, Math.ceil(box.width));
  const height = Math.min(image.rows - y, Math.ceil(box.height));
  if (width < 1 || height < 1) return { text: '', confidence: 0 };

  const mats: cv.Mat[] = [];
  const keep = (mat: cv.Mat) => {
    mats.push(mat);
    return mat;
  };

  try {
    const crop = keep(image.getRegion(new cv.Rect(x, y, width, height)));
    const scaledWidth = Math.max(
      1,
      Math.min(INPUT_WIDTH, Math.ceil((width * INPUT_HEIGHT) / height))
    );
    const padded = keep(
      keep(crop.resize(INPUT_HEIGHT, scaledWidth)).copyMakeBorder(
        0,
        0,
        0,
        INPUT_WIDTH - scaledWidth,
        cv.BORDER_CONSTANT,
        new cv.Vec3(PAD_VALUE, PAD_VALUE, PAD_VALUE)
      )
    );
    // PaddleOCR's recognition normalization: (x / 255 - 0.5) / 0.5, RGB.
    const blob = keep(
      cv.blobFromImage(
        padded,
        1 / 127.5,
        new cv.Size(INPUT_WIDTH, INPUT_HEIGHT),
        new cv.Vec3(127.5, 127.5, 127.5),
        true,
        false
      )
    );
    const recognizer = getNet();
    recognizer.setInput(blob);
    const output = keep(recognizer.forward());
    return decodeCtc(output);
  } finally {
    mats.forEach(mat => mat.release());
  }
}

// Greedy CTC decoding: take the most likely label per time step, then drop blanks and repeats.
function decodeCtc(output: cv.Mat): RecognizedText {
  const allLabels = getLabels();
  // [1, T, C]; N-dim Mats can't be read directly.
  const [, steps, classes] = output.sizes;
  if (classes !== allLabels.length) {
    throw new Error(
      `Text recognition model has ${classes} classes but its dictionary has ${allLabels.length}`
    );
  }
  const flat = output.flattenFloat(steps, classes);
  const rows = flat.getDataAsArray();
  flat.release();

  let text = '';
  let confidenceSum = 0;
  let count = 0;
  let previous = -1;
  rows.forEach(row => {
    let best = 0;
    for (let c = 1; c < classes; c++) {
      if (row[c] > row[best]) best = c;
    }
    if (best !== 0 && best !== previous) {
      text += allLabels[best];
      confidenceSum += row[best];
      count += 1;
    }
    previous = best;
  });
  return { text: text.trim(), confidence: count ? confidenceSum / count : 0 };
}
