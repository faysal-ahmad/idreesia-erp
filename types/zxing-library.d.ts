// @zxing/library is a real runtime dependency of idreesia-web (see idreesia-web/package.json),
// but idreesia-common/server/business-logic/common/barcode/read-barcode.ts imports it too, and
// idreesia-common can't physically resolve into idreesia-web's node_modules at typecheck time
// (same situation as '@u4/opencv4nodejs', see types/opencv4nodejs.d.ts). This declares only the
// subset of the API used in idreesia-common.
declare module '@zxing/library' {
  export enum DecodeHintType {
    TRY_HARDER = 3,
  }

  export class LuminanceSource {}

  // Grey luminances, one byte per pixel, row by row.
  export class RGBLuminanceSource extends LuminanceSource {
    constructor(luminances: Uint8ClampedArray, width: number, height: number);
  }

  export class HybridBinarizer {
    constructor(source: LuminanceSource);
  }

  export class BinaryBitmap {
    constructor(binarizer: HybridBinarizer);
  }

  export class Result {
    getText(): string;
  }

  export class QRCodeReader {
    // Throws when no QR code can be read.
    decode(image: BinaryBitmap, hints?: Map<DecodeHintType, unknown> | null): Result;
    reset(): void;
  }

  export class Code128Reader {
    // Throws when no barcode can be read.
    decode(image: BinaryBitmap, hints?: Map<DecodeHintType, unknown> | null): Result;
    reset(): void;
  }
}
