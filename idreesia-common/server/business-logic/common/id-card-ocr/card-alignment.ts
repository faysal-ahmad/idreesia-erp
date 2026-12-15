import * as cv from '@u4/opencv4nodejs';

// ID-1 card size (85.6 x 54 mm), the format of CNICs and most ID cards.
const CARD_ASPECT = 85.6 / 54;
export const ALIGNED_CARD_WIDTH = 1000;
export const ALIGNED_CARD_HEIGHT = Math.round(ALIGNED_CARD_WIDTH / CARD_ASPECT);

// Long side the photo is downscaled to for finding the card's outline; edges don't need detail.
const SEARCH_MAX_SIDE = 800;
// The card must cover at least this share of the photo, so a box printed on the card (the photo,
// the chip) isn't taken for the card itself.
const MIN_CARD_AREA_SHARE = 0.2;
// A perspective-skewed card's sides aren't in exact ID-1 proportion; anything far off isn't a card.
const MIN_ASPECT = 1.25;
const MAX_ASPECT = 1.95;

interface Point {
  x: number;
  y: number;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Finds the card's outline in a photo and warps the card flat to
 * ALIGNED_CARD_WIDTH x ALIGNED_CARD_HEIGHT, landscape. Returns null when no
 * card-shaped outline is found (e.g. a scan already cropped to the card), so
 * the caller reads the image as it is. The caller releases the returned Mat.
 */
export function alignIdCard(image: cv.Mat): cv.Mat | null {
  const corners = findCardCorners(image);
  if (!corners) return null;

  const transform = cv.getPerspectiveTransform(
    corners.map(({ x, y }) => new cv.Point2(x, y)),
    [
      new cv.Point2(0, 0),
      new cv.Point2(ALIGNED_CARD_WIDTH, 0),
      new cv.Point2(ALIGNED_CARD_WIDTH, ALIGNED_CARD_HEIGHT),
      new cv.Point2(0, ALIGNED_CARD_HEIGHT),
    ]
  );
  try {
    return image.warpPerspective(
      transform,
      new cv.Size(ALIGNED_CARD_WIDTH, ALIGNED_CARD_HEIGHT)
    );
  } finally {
    transform.release();
  }
}

// The card's corners in original-image coordinates, ordered top-left, top-right, bottom-right,
// bottom-left of the card as it reads (landscape), or null.
function findCardCorners(image: cv.Mat): Point[] | null {
  const scale = Math.min(1, SEARCH_MAX_SIDE / Math.max(image.cols, image.rows));
  const mats: cv.Mat[] = [];
  const keep = (mat: cv.Mat) => {
    mats.push(mat);
    return mat;
  };

  try {
    const small = keep(
      image.resize(Math.round(image.rows * scale), Math.round(image.cols * scale))
    );
    const gray = keep(small.bgrToGray());
    const blurred = keep(gray.gaussianBlur(new cv.Size(5, 5), 0));
    const edges = keep(blurred.canny(30, 100));
    // Closes small gaps in the card's edge left by glare or a finger.
    const kernel = keep(
      cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(5, 5))
    );
    const closed = keep(edges.dilate(kernel));
    const contours = closed.findContours(
      cv.RETR_EXTERNAL,
      cv.CHAIN_APPROX_SIMPLE
    );

    const minArea = small.rows * small.cols * MIN_CARD_AREA_SHARE;
    let bestArea = 0;
    let bestPoints: Point[] | null = null;
    for (const contour of contours) {
      const { area } = contour;
      if (area < minArea || area <= bestArea) continue;
      const approx = contour.approxPolyDP(0.02 * contour.arcLength(true), true);
      if (approx.length !== 4) continue;
      const points = orderCorners(
        approx.map(p => ({ x: p.x / scale, y: p.y / scale }))
      );
      const width = (distance(points[0], points[1]) + distance(points[3], points[2])) / 2;
      const height = (distance(points[0], points[3]) + distance(points[1], points[2])) / 2;
      const aspect = width / height;
      if (aspect < MIN_ASPECT || aspect > MAX_ASPECT) continue;
      bestArea = area;
      bestPoints = points;
    }
    return bestPoints;
  } finally {
    mats.forEach(mat => mat.release());
  }
}

// Orders four corners as top-left, top-right, bottom-right, bottom-left of the card. When the
// photo was taken in portrait the card's long side runs top to bottom, so the order is rotated a
// quarter turn to make the warped card landscape.
function orderCorners(points: Point[]): Point[] {
  const bySum = [...points].sort((a, b) => a.x + a.y - (b.x + b.y));
  const byDiff = [...points].sort((a, b) => a.y - a.x - (b.y - b.x));
  const topLeft = bySum[0];
  const bottomRight = bySum[3];
  const topRight = byDiff[0];
  const bottomLeft = byDiff[3];
  if (distance(topLeft, bottomLeft) > distance(topLeft, topRight)) {
    return [bottomLeft, topLeft, topRight, bottomRight];
  }
  return [topLeft, topRight, bottomRight, bottomLeft];
}
