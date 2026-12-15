export { detectFaces } from './face-detection';
export type { DetectedFace } from './face-detection';
export { alignFace, embedFace, cosineSimilarity } from './face-recognition';
export {
  computeImageVectorData,
  computeVectorFromImageBuffer,
} from './compute-image-vector-data';
export type { ComputeOptions, ImageVectorData } from './compute-image-vector-data';
export {
  searchPeopleByFaceVector,
  PEOPLE_IMAGE_VECTOR_SEARCH_INDEX,
} from './search-people-by-face-vector';
export type { FaceMatch } from './search-people-by-face-vector';
export { findPersonByFaceImage } from './find-person-by-face-image';
export type {
  FindPersonByFaceImageResult,
  PersonFaceMatch,
} from './find-person-by-face-image';
export { backfillImageVectorData } from './backfill-image-vector-data';
export { readIdCard } from './id-card-ocr';
export type { ReadIdCardResult } from './id-card-ocr';
export { readBarcode } from './barcode';
export { setPersonImage } from './set-person-image';
export { getPersonImageUrls, removePersonImageFiles } from './person-images';
export type { PersonImageUrls } from './person-images';
export {
  createAuditLog,
  getAuditValues,
  searchAuditLogs,
  type CreateAuditLogValues,
  type SearchAuditLogsParams,
} from './audit-logs';
export {
  attachmentCategoryOf,
  removeAttachment,
  removeAttachments,
  updateAttachmentDetails,
} from './stored-attachments';
export * from './people';
