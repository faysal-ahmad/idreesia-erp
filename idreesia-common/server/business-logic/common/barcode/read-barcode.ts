import * as cv from '@u4/opencv4nodejs';
import {
  BinaryBitmap,
  Code128Reader,
  DecodeHintType,
  HybridBinarizer,
  QRCodeReader,
  RGBLuminanceSource,
} from '@zxing/library';

import { decodeImage } from '../id-card-ocr/image-decoding';
import { rotateImage } from '../id-card-ocr/image-rotation';

// Photos are scaled down to at most this many pixels on their longer side: plenty for a card's
// code, and decoding is pure JS, so a full-size photo would be slow.
const MAX_SIDE = 1600;

// The printed visitor cards carry a QR code of the record's _id; those printed before that, and
// the duty cards, carry a Code 128 barcode of it. Only these two formats are read, each with its
// own reader, as the multi-format one logs every miss.
const hints = new Map<DecodeHintType, unknown>([[DecodeHintType.TRY_HARDER, true]]);

// For barcodes only, as a QR code reads at any angle. Level first; then small tilts either way, as a hand-held photo has. The barcode is long and
// short, so it reads only within about 4 degrees of level, hence the small steps. Each is tried
// with the photo upright and turned sideways.
const TILTS = [0, -4, 4, -8, 8, -12, 12, -16, 16];

// Capture controls send a canvas data URL; accept it with or without the prefix.
const stripDataUrlPrefix = (imageData: string) =>
  imageData.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

// The text of the reader's kind of code in a grey image, or null when none can be read.
function decodeGray(gray: cv.Mat, reader: QRCodeReader | Code128Reader): string | null {
  const luminances = new Uint8ClampedArray(gray.getData());
  const source = new RGBLuminanceSource(luminances, gray.cols, gray.rows);
  try {
    return reader.decode(new BinaryBitmap(new HybridBinarizer(source)), hints).getText();
  } catch {
    // Not found, or a checksum or format error: nothing readable from this angle.
    return null;
  } finally {
    reader.reset();
  }
}

/**
 * Reads the QR code, or failing that the Code 128 barcode, in a photo or scan of a printed
 * visitor card. `imageData` is a base64 image (with or without a data URL prefix) or the image's
 * bytes. Returns the code's text, or null when the image can't be opened or holds no code that
 * can be read.
 */
export function readBarcode(imageData: string | Buffer): string | null {
  const buffer =
    typeof imageData === 'string'
      ? Buffer.from(stripDataUrlPrefix(imageData), 'base64')
      : imageData;
  const image = decodeImage(buffer);
  if (!image) return null;

  const mats: cv.Mat[] = [image];
  try {
    // imdecode always gives a 3-channel BGR image.
    let gray = image.bgrToGray();
    mats.push(gray);
    if (Math.max(gray.cols, gray.rows) > MAX_SIDE) {
      gray = gray.resizeToMax(MAX_SIDE);
      mats.push(gray);
    }

    const qrText = decodeGray(gray, new QRCodeReader());
    if (qrText) return qrText;

    const sideways = gray.rotate(cv.ROTATE_90_CLOCKWISE);
    mats.push(sideways);

    const reader = new Code128Reader();
    for (const tilt of TILTS) {
      for (const base of [gray, sideways]) {
        let source = base;
        if (tilt !== 0) {
          source = rotateImage(base, tilt);
          mats.push(source);
        }
        const text = decodeGray(source, reader);
        if (text) return text;
      }
    }
    return null;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('readBarcode failed:', error);
    return null;
  } finally {
    mats.forEach(mat => mat.release());
  }
}
