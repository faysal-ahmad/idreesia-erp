import * as cv from '@u4/opencv4nodejs';

/**
 * Returns the image turned by `degrees` about its centre (positive: counter-clockwise, as
 * shown), the same size, with the edges filled from the nearest pixels. The caller releases the
 * returned Mat.
 */
export function rotateImage(image: cv.Mat, degrees: number): cv.Mat {
  const center = new cv.Point2(image.cols / 2, image.rows / 2);
  const rotation = cv.getRotationMatrix2D(center, degrees, 1);
  try {
    return image.warpAffine(
      rotation,
      new cv.Size(image.cols, image.rows),
      cv.INTER_LINEAR,
      cv.BORDER_REPLICATE
    );
  } finally {
    rotation.release();
  }
}
