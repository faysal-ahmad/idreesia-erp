import { beforeEach, describe, expect, it, vi } from 'vitest';

import { IdCardReadStatus } from 'meteor/idreesia-common/constants';

const mocks = vi.hoisted(() => ({
  decode: vi.fn(),
  align: vi.fn(),
  detect: vi.fn(),
  recognize: vi.fn(),
  rotate: vi.fn(),
}));

// OpenCV only exists inside Meteor; the stages that use it are mocked.
vi.mock('./image-decoding', () => ({ decodeImage: mocks.decode }));
vi.mock('./card-alignment', () => ({ alignIdCard: mocks.align }));
vi.mock('./text-detection', () => ({ detectTextBoxes: mocks.detect }));
vi.mock('./text-recognition', () => ({ recognizeText: mocks.recognize }));
vi.mock('./image-rotation', () => ({ rotateImage: mocks.rotate }));

import { readIdCard, textSkew } from './read-id-card';

const fakeMat = () => ({ release: vi.fn(), rows: 631, cols: 1000 });

const box = (x: number, y: number, width = 150, height = 28, angle = 0) => ({
  x,
  y,
  width,
  height,
  score: 0.9,
  angle,
});

// Recognizes each box as the text given for its position.
const recognizeFrom = (texts: Record<string, string>) =>
  mocks.recognize.mockImplementation((_image, b) => ({
    text: texts[`${b.x},${b.y}`] ?? '',
    confidence: 0.95,
  }));

describe('readIdCard', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('reports an image that cannot be decoded', () => {
    mocks.decode.mockReturnValue(null);
    const result = readIdCard('not-an-image');
    expect(result.status).toBe(IdCardReadStatus.INVALID_IMAGE);
    expect(result.identityNumber).toBeNull();
    expect(mocks.detect).not.toHaveBeenCalled();
  });

  it('strips a data URL prefix before decoding', () => {
    mocks.decode.mockReturnValue(null);
    readIdCard(`data:image/jpeg;base64,${Buffer.from('jpeg').toString('base64')}`);
    expect(mocks.decode.mock.calls[0][0].toString()).toBe('jpeg');
  });

  it('accepts raw image bytes', () => {
    mocks.decode.mockReturnValue(null);
    const bytes = Buffer.from('jpeg');
    readIdCard(bytes);
    expect(mocks.decode).toHaveBeenCalledWith(bytes);
  });

  it('reads the aligned card and releases both images', () => {
    const image = fakeMat();
    const card = fakeMat();
    mocks.decode.mockReturnValue(image);
    mocks.align.mockReturnValue(card);
    mocks.detect.mockReturnValue([box(287, 152), box(277, 130), box(283, 490)]);
    recognizeFrom({
      '277,130': 'Name',
      '287,152': 'Ahmed Raza Khan',
      '283,490': '12345-1234567-1',
    });

    const result = readIdCard('aW1hZ2U=');

    expect(mocks.detect).toHaveBeenCalledWith(card);
    expect(result.status).toBe(IdCardReadStatus.READ);
    expect(result.name).toBe('Ahmed Raza Khan');
    expect(result.identityNumber).toBe('12345-1234567-1');
    // Top to bottom.
    expect(result.textLines).toEqual(['Name', 'Ahmed Raza Khan', '12345-1234567-1']);
    expect(image.release).toHaveBeenCalled();
    expect(card.release).toHaveBeenCalled();
  });

  it('reads the whole image when no card outline is found', () => {
    const image = fakeMat();
    mocks.decode.mockReturnValue(image);
    mocks.align.mockReturnValue(null);
    mocks.detect.mockReturnValue([box(10, 10)]);
    recognizeFrom({ '10,10': 'PAKISTAN' });

    const result = readIdCard('aW1hZ2U=');

    expect(mocks.detect).toHaveBeenCalledWith(image);
    expect(result.status).toBe(IdCardReadStatus.READ);
    expect(result.textLines).toEqual(['PAKISTAN']);
  });

  it('levels tilted text when no card outline is found, and reads the levelled image', () => {
    const image = fakeMat();
    const levelled = fakeMat();
    mocks.decode.mockReturnValue(image);
    mocks.align.mockReturnValue(null);
    mocks.rotate.mockReturnValue(levelled);
    mocks.detect
      .mockReturnValueOnce([box(10, 10, 150, 28, 4), box(10, 60, 150, 28, 5)])
      .mockReturnValueOnce([box(10, 10)]);
    recognizeFrom({ '10,10': 'PAKISTAN' });

    const result = readIdCard('aW1hZ2U=');

    expect(mocks.rotate).toHaveBeenCalledWith(image, -4.5);
    expect(mocks.detect).toHaveBeenLastCalledWith(levelled);
    expect(result.textLines).toEqual(['PAKISTAN']);
    expect(levelled.release).toHaveBeenCalled();
    expect(image.release).toHaveBeenCalled();
  });

  it('reads a level image, or an aligned card, without turning it', () => {
    mocks.decode.mockReturnValue(fakeMat());
    mocks.align.mockReturnValue(null);
    mocks.detect.mockReturnValue([box(10, 10, 150, 28, 0.5)]);
    recognizeFrom({ '10,10': 'PAKISTAN' });
    readIdCard('aW1hZ2U=');

    mocks.align.mockReturnValue(fakeMat());
    mocks.detect.mockReturnValue([box(10, 10, 150, 28, 6)]);
    readIdCard('aW1hZ2U=');

    expect(mocks.rotate).not.toHaveBeenCalled();
  });

  it('reports an image with no readable text', () => {
    mocks.decode.mockReturnValue(fakeMat());
    mocks.align.mockReturnValue(null);
    mocks.detect.mockReturnValue([box(10, 10)]);
    recognizeFrom({});

    expect(readIdCard('aW1hZ2U=').status).toBe(IdCardReadStatus.NO_TEXT);
  });

  it('reports an OCR failure as an error and still releases the image', () => {
    const image = fakeMat();
    mocks.decode.mockReturnValue(image);
    mocks.align.mockReturnValue(null);
    mocks.detect.mockImplementation(() => {
      throw new Error('model failed');
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(readIdCard('aW1hZ2U=').status).toBe(IdCardReadStatus.ERROR);
    expect(image.release).toHaveBeenCalled();
  });
});

describe('textSkew', () => {
  it('is the median slope of the line-shaped boxes', () => {
    expect(
      textSkew([
        box(0, 0, 150, 28, 3),
        box(0, 0, 150, 28, 4),
        box(0, 0, 150, 28, 30),
        // Too square to say which way the text runs.
        box(0, 0, 40, 30, -20),
      ])
    ).toBe(4);
  });

  it('is 0 when no box is line-shaped', () => {
    expect(textSkew([box(0, 0, 40, 30, 10)])).toBe(0);
    expect(textSkew([])).toBe(0);
  });
});
