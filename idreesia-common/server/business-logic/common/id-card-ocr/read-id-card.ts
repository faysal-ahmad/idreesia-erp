import { IdCardReadStatus } from 'meteor/idreesia-common/constants';

import { alignIdCard } from './card-alignment';
import {
  extractIdCardFields,
  type IdCardFields,
  type OcrTextLine,
} from './id-card-fields';
import { decodeImage } from './image-decoding';
import { detectTextBoxes } from './text-detection';
import { recognizeText } from './text-recognition';

export interface ReadIdCardResult extends IdCardFields {
  // IdCardReadStatus.
  status: string;
  // Every line read, top to bottom, so a caller can show what was seen when a field is missing.
  textLines: string[];
}

const EMPTY_FIELDS: IdCardFields = {
  identityNumber: null,
  name: null,
  fatherName: null,
  husbandName: null,
  gender: null,
  dateOfBirth: null,
  dateOfIssue: null,
  dateOfExpiry: null,
};

const emptyResult = (status: string): ReadIdCardResult => ({
  status,
  textLines: [],
  ...EMPTY_FIELDS,
});

// Capture controls send a canvas data URL; accept it with or without the prefix.
const stripDataUrlPrefix = (imageData: string) =>
  imageData.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

/**
 * Reads the identity number, name, father's or husband's name, gender and
 * dates from a photo or scan of the front of a CNIC, using PaddleOCR models
 * run through OpenCV. `imageData` is a base64 image (with or without a data
 * URL prefix) or the image's bytes.
 *
 * OCR makes mistakes, so the values are suggestions for the user to confirm,
 * never saved unchecked.
 */
export function readIdCard(imageData: string | Buffer): ReadIdCardResult {
  const buffer =
    typeof imageData === 'string'
      ? Buffer.from(stripDataUrlPrefix(imageData), 'base64')
      : imageData;
  const image = decodeImage(buffer);
  if (!image) return emptyResult(IdCardReadStatus.INVALID_IMAGE);

  let card: typeof image | null = null;
  try {
    // A photo is straightened to the card's outline; a scan already cropped to the card has no
    // outline to find and is read as it is.
    card = alignIdCard(image);
    const source = card ?? image;

    const lines: OcrTextLine[] = detectTextBoxes(source)
      .map(box => ({ ...box, ...recognizeText(source, box) }))
      .filter(line => line.text)
      .sort((a, b) => a.y - b.y || a.x - b.x);
    if (lines.length === 0) return emptyResult(IdCardReadStatus.NO_TEXT);

    return {
      status: IdCardReadStatus.READ,
      textLines: lines.map(line => line.text),
      ...extractIdCardFields(lines),
    };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('readIdCard failed:', error);
    return emptyResult(IdCardReadStatus.ERROR);
  } finally {
    card?.release();
    image.release();
  }
}
