// PaddleOCR models (Apache 2.0, see private/models/LICENSE_paddleocr), registered as assets in
// package.js the same way as the face models (see ../face-vector-model-paths.ts).
//
// - text_detection_ppocrv4.onnx: PP-OCRv4 mobile text detection (DBNet), as converted to ONNX by
//   RapidOCR. Loads in OpenCV DNN as-is.
// - text_recognition_ppocrv5_en_48x320.onnx: PP-OCRv5 mobile English text recognition (CTC).
//   OpenCV 4.10's DNN module can't run the published ONNX conversion (its dynamic-width reshapes
//   fail), so the input was fixed to 1x3x48x320 and the graph simplified with onnxsim:
//     onnxsim rec.onnx text_recognition_ppocrv5_en_48x320.onnx --overwrite-input-shape 1,3,48,320
//   Every text line must therefore be fed at exactly 48x320 (see text-recognition.ts).
// - text_recognition_ppocrv5_en_dict.txt: the recognition model's character dictionary.
export const TEXT_DETECTION_MODEL_PATH = Assets.absoluteFilePath(
  'private/models/text_detection_ppocrv4.onnx'
);
export const TEXT_RECOGNITION_MODEL_PATH = Assets.absoluteFilePath(
  'private/models/text_recognition_ppocrv5_en_48x320.onnx'
);
export const TEXT_RECOGNITION_DICT_PATH = Assets.absoluteFilePath(
  'private/models/text_recognition_ppocrv5_en_dict.txt'
);
