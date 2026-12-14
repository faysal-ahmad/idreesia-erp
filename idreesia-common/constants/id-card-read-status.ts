const IdCardReadStatus = {
  // Text was read from the image; the fields found are in the result (any may still be missing).
  READ: 'read',
  // The image decoded, but no text was found on it.
  NO_TEXT: 'no_text',
  // The data is not an image OpenCV can decode.
  INVALID_IMAGE: 'invalid_image',
  ERROR: 'error',
};

export default IdCardReadStatus;
