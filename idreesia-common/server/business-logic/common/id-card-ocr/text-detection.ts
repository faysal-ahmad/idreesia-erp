import * as cv from '@u4/opencv4nodejs';

import { TEXT_DETECTION_MODEL_PATH } from './ocr-model-paths';

export interface TextBox {
  x: number;
  y: number;
  width: number;
  height: number;
  // Mean text probability inside the box, 0-1.
  score: number;
  // The line's slope in degrees, -45 to 45; positive when it rises to the right as shown.
  angle: number;
}

// The image is scaled so its long side is at most this, then to multiples of 32 (DBNet's stride).
const MAX_SIDE = 960;
const STRIDE = 32;
// PaddleOCR's DB post-processing defaults: pixel threshold, minimum box score, and how far a box
// is grown back out (DBNet predicts shrunken text regions).
const PIXEL_THRESHOLD = 0.3;
const BOX_THRESHOLD = 0.6;
const UNCLIP_RATIO = 1.6;
const MIN_BOX_SIDE = 3;
// PaddleOCR's detection input normalization (ImageNet), per RGB channel: (x / 255 - mean) / std.
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

let net: cv.Net | undefined;

function getNet(): cv.Net {
  if (!net) {
    net = cv.readNetFromONNX(TEXT_DETECTION_MODEL_PATH);
  }
  return net;
}

// cv.Net has no release(); dropping the reference lets the GC free it. See face-detection.ts.
export function unloadTextDetectionModel(): void {
  net = undefined;
}

/**
 * Finds the lines of text in a BGR image with PaddleOCR's DBNet detector.
 * Returns axis-aligned boxes in image coordinates, so the image should be
 * upright (see alignIdCard()).
 */
export function detectTextBoxes(image: cv.Mat): TextBox[] {
  const ratio = Math.min(1, MAX_SIDE / Math.max(image.rows, image.cols));
  const inputW = Math.max(STRIDE, Math.round((image.cols * ratio) / STRIDE) * STRIDE);
  const inputH = Math.max(STRIDE, Math.round((image.rows * ratio) / STRIDE) * STRIDE);

  const mats: cv.Mat[] = [];
  const keep = (mat: cv.Mat) => {
    mats.push(mat);
    return mat;
  };

  try {
    const resized = keep(image.resize(inputH, inputW));
    const blob = keep(normalizedBlob(resized, keep));
    const detector = getNet();
    detector.setInput(blob);
    const output = keep(detector.forward());
    // [1, 1, H, W] probability map; N-dim Mats can't be read directly.
    const probability = keep(output.flattenFloat(inputH, inputW));
    const binary = keep(
      keep(probability.threshold(PIXEL_THRESHOLD, 255, cv.THRESH_BINARY)).convertTo(
        cv.CV_8U
      )
    );
    const contours = binary.findContours(cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE);

    const scaleX = image.cols / inputW;
    const scaleY = image.rows / inputH;
    const boxes: TextBox[] = [];
    contours.forEach(contour => {
      const rect = contour.boundingRect();
      if (rect.width < MIN_BOX_SIDE || rect.height < MIN_BOX_SIDE) return;
      const score = contourScore(probability, contour, rect);
      if (score < BOX_THRESHOLD) return;

      // Grow the box by area * ratio / perimeter on every side, as PaddleOCR's unclip does.
      const grow =
        (rect.width * rect.height * UNCLIP_RATIO) / (2 * (rect.width + rect.height));
      const x1 = Math.max(0, (rect.x - grow) * scaleX);
      const y1 = Math.max(0, (rect.y - grow) * scaleY);
      const x2 = Math.min(image.cols, (rect.x + rect.width + grow) * scaleX);
      const y2 = Math.min(image.rows, (rect.y + rect.height + grow) * scaleY);
      boxes.push({
        x: x1,
        y: y1,
        width: x2 - x1,
        height: y2 - y1,
        score,
        angle: lineAngle(contour),
      });
    });
    return boxes;
  } finally {
    mats.forEach(mat => mat.release());
  }
}

// minAreaRect() reports its angle against whichever side OpenCV picks; this turns it into the
// slope of the rectangle's long side, as the image is shown.
function lineAngle(contour: cv.Contour): number {
  const { size, angle } = contour.minAreaRect();
  // The angle is that of the rectangle's width side; when the width is the short side, the
  // line runs along the other one.
  let slope = size.width >= size.height ? angle : angle - 90;
  while (slope > 45) slope -= 90;
  while (slope <= -45) slope += 90;
  // Image rows run downwards, so a line rising to the right has a negative angle; flip it.
  return -slope;
}

// The box's score is the mean text probability inside the contour, as PaddleOCR's
// box_score_fast does, not over its whole bounding rectangle: a slanted line, or one printed
// beside a ruled line, leaves much of its rectangle empty, and a rectangle's mean drops such
// lines (a photographed card's identity number scored 0.51 by rectangle, 0.99 by contour).
function contourScore(probability: cv.Mat, contour: cv.Contour, rect: cv.Rect): number {
  const region = probability.getRegion(rect);
  const mask = new cv.Mat(rect.height, rect.width, cv.CV_8U, 0);
  try {
    const points = contour
      .getPoints()
      .map(point => new cv.Point2(point.x - rect.x, point.y - rect.y));
    mask.drawContours([points], -1, new cv.Vec3(255, 255, 255), -1);
    const { mean, stddev } = region.meanStdDev(mask);
    const score = mean.at(0, 0);
    mean.release();
    stddev.release();
    return score;
  } finally {
    mask.release();
  }
}

// blobFromImage() takes one scale factor for all channels, so the per-channel ImageNet
// normalization is applied to each channel first, merging them back in RGB order.
function normalizedBlob(image: cv.Mat, keep: (mat: cv.Mat) => cv.Mat): cv.Mat {
  const [blue, green, red] = image.splitChannels().map(keep);
  const rgb = [red, green, blue].map((channel, i) =>
    keep(channel.convertTo(cv.CV_32F, 1 / (255 * STD[i]), -MEAN[i] / STD[i]))
  );
  const merged = keep(new cv.Mat(rgb));
  return cv.blobFromImage(
    merged,
    1,
    new cv.Size(image.cols, image.rows),
    new cv.Vec3(0, 0, 0),
    false,
    false
  );
}
