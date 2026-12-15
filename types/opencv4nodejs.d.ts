// @u4/opencv4nodejs is a real runtime dependency of idreesia-web (see idreesia-web/package.json),
// but several idreesia-common/server/business-logic/common files (face-detection.ts,
// face-recognition.ts, compute-image-vector-data.ts, the ID card OCR in id-card-ocr/ and the
// barcode reading in barcode/) import
// it too, and idreesia-common can't
// physically resolve into idreesia-web's node_modules at typecheck time (same situation as
// 'exceljs', see types/exceljs.d.ts). This declares only the subset of the API those files use.
declare module '@u4/opencv4nodejs' {
  export class Vec3 {
    constructor(x: number, y: number, z: number);
  }

  export class Size {
    width: number;
    height: number;
    constructor(width: number, height: number);
  }

  export class RotatedRect {
    center: Point2;
    size: Size;
    // Degrees.
    angle: number;
  }

  export class Rect {
    x: number;
    y: number;
    width: number;
    height: number;
    constructor(x: number, y: number, width: number, height: number);
  }

  export class Point2 {
    x: number;
    y: number;
    constructor(x: number, y: number);
  }

  export class Contour {
    area: number;
    arcLength(closed?: boolean): number;
    approxPolyDP(epsilon: number, closed: boolean): Point2[];
    boundingRect(): Rect;
    getPoints(): Point2[];
    minAreaRect(): RotatedRect;
  }

  export class Mat {
    cols: number;
    rows: number;
    // Every dimension's size, e.g. [1, 3, H, W] for a DNN blob.
    sizes: number[];
    constructor(data: number[][], type: number);
    // A rows x cols Mat of the given type with every element set to fillValue.
    constructor(rows: number, cols: number, type: number, fillValue?: number);
    // Merges single-channel Mats into one multi-channel Mat, in the order given.
    constructor(channels: Mat[]);
    copyMakeBorder(
      top: number,
      bottom: number,
      left: number,
      right: number,
      borderType: number,
      value?: Vec3
    ): Mat;
    warpAffine(
      transform: Mat,
      size: Size,
      interpolation: number,
      borderMode?: number,
      borderValue?: Vec3
    ): Mat;
    resize(rows: number, cols: number): Mat;
    resizeToMax(maxRowsOrCols: number): Mat;
    getDataAsArray(): number[][];
    // The raw pixel bytes, row by row (e.g. one byte per pixel for a grey Mat).
    getData(): Buffer;
    // Turned by a quarter or half turn; rotateCode is one of the ROTATE_* constants.
    rotate(rotateCode: number): Mat;
    bgrToGray(): Mat;
    laplacian(ddepth: number): Mat;
    // Per-channel mean and standard deviation; read a channel with at(0, 0).
    meanStdDev(mask?: Mat): { mean: Mat; stddev: Mat };
    // Draws (thickness -1: fills) the given contours onto this Mat, in place.
    drawContours(
      contours: Point2[][],
      contourIdx: number,
      color: Vec3,
      thickness?: number
    ): void;
    at(row: number, col: number): number;
    gaussianBlur(kSize: Size, sigmaX: number): Mat;
    canny(threshold1: number, threshold2: number): Mat;
    dilate(kernel: Mat): Mat;
    threshold(thresh: number, maxVal: number, type: number): Mat;
    convertTo(type: number, alpha?: number, beta?: number): Mat;
    findContours(mode: number, method: number): Contour[];
    warpPerspective(transform: Mat, size: Size): Mat;
    // A view of part of the Mat; shares its data.
    getRegion(rect: Rect): Mat;
    splitChannels(): Mat[];
    // Reshapes an N-dim Mat (e.g. a DNN output) to a 2D CV_32F Mat, which can then be read.
    flattenFloat(rows: number, cols: number): Mat;
    // Frees the native buffer immediately instead of waiting for the GC to finalize the wrapper.
    release(): void;
  }

  export class Net {
    setInput(blob: Mat): void;
    forward(): Mat;
    forward(outputNames: string[]): Mat[];
  }

  export function readNetFromONNX(path: string): Net;
  export function imdecode(buffer: Buffer): Mat;

  export function blobFromImage(image: Mat): Mat;
  export function blobFromImage(
    image: Mat,
    scaleFactor: number,
    size: Size,
    mean: Vec3,
    swapRB: boolean,
    crop: boolean
  ): Mat;

  export function NMSBoxes(
    boxes: Rect[],
    scores: number[],
    scoreThreshold: number,
    nmsThreshold: number,
    params?: { eta?: number; topK?: number }
  ): number[];

  export function getPerspectiveTransform(srcPoints: Point2[], dstPoints: Point2[]): Mat;
  // Rotates counter-clockwise (as the image is shown) by a positive angle, in degrees.
  export function getRotationMatrix2D(center: Point2, angle: number, scale?: number): Mat;
  export function getStructuringElement(shape: number, kernelSize: Size): Mat;

  export const BORDER_CONSTANT: number;
  export const BORDER_REPLICATE: number;
  export const MORPH_RECT: number;
  export const RETR_EXTERNAL: number;
  export const RETR_LIST: number;
  export const CHAIN_APPROX_SIMPLE: number;
  export const THRESH_BINARY: number;
  export const CV_8U: number;
  export const CV_32F: number;
  export const INTER_LINEAR: number;
  export const CV_64FC1: number;
  export const CV_64F: number;
  export const ROTATE_90_CLOCKWISE: number;
}
