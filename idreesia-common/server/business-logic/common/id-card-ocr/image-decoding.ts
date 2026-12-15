import * as cv from '@u4/opencv4nodejs';

/**
 * Decodes an encoded image (JPEG, PNG, ...) to a BGR Mat, or returns null
 * when the bytes aren't an image: cv.imdecode() doesn't throw for those, it
 * returns an empty Mat. The caller releases the returned Mat.
 */
export function decodeImage(data: Buffer): cv.Mat | null {
  if (data.length === 0) return null;
  try {
    const image = cv.imdecode(data);
    if (image.rows > 0 && image.cols > 0) return image;
    image.release();
    return null;
  } catch {
    return null;
  }
}
