/**
 * Top-level folders (key prefixes) in the file storage bucket. Every feature
 * that stores files declares its own folder here.
 */
export const StorageFolders = {
  SecurityServerProfileImages: 'security-server-profile-images',
  SecurityServerAlertImages: 'security-server-alert-images',
  // Publicly readable (see getPublicFileUrl) - keys must stay unguessable.
  PeopleImages: 'people-images',
  StockItemImages: 'stock-item-images',
  // Purchasing catalog item pictures (business-logic/purchasing/catalog-item-images).
  PurchasingCatalogItemImages: 'purchasing-catalog-item-images',
  // Private - served through short-lived presigned URLs.
  PurchaseFormAttachments: 'purchase-form-attachments',
  IssuanceFormAttachments: 'issuance-form-attachments',
  ProfileAttachments: 'profile-attachments',
  // Document management system (business-logic/dms) - one object per
  // document version: <folder>/<workspaceId>/<documentId>/<versionId>.<ext>
  Documents: 'dms-documents',
  // Meetings module (business-logic/meetings) - one object per attachment:
  // <folder>/<workspaceId>/<meetingId>/<attachmentId>.<ext>
  MeetingAttachments: 'meeting-attachments',
  // Discussions module (business-logic/discussions) - private, one object per
  // file sent in a message: <folder>/<workspaceId>/<fileId>.<ext>
  DiscussionFiles: 'discussion-files',
  // Purchasing module (business-logic/purchasing) - one object per attachment:
  // <folder>/<ownerType>/<ownerId>/<attachmentId>.<ext>
  PurchasingAttachments: 'purchasing-attachments',
  // HR - Employees quality records (business-logic/hr-employees/hr-files) -
  // private, one object per file: <folder>/<ownerType>/<ownerId>/<fileId>.<ext>
  HrFiles: 'hr-files',
  // HR - Karkuns quality records (business-logic/hr-karkuns/karkun-files) -
  // private, one object per file: <folder>/<ownerType>/<ownerId>/<fileId>.<ext>
  HrKarkunFiles: 'hr-karkun-files',
  // Security - photos of stored baggage and parked vehicles, one per baggage or
  // parking card (business-logic/security/visitor-cards). Publicly readable
  // (see getPublicFileUrl) - keys must stay unguessable:
  // <folder>/<cardId>/<randomId>.jpg
  SecurityVisitorCardImages: 'security-visitor-card-images',
  // Security quality records (business-logic/security/security-files) - incident
  // evidence and the like. Private, one object per file:
  // <folder>/<ownerType>/<ownerId>/<fileId>.<ext>
  SecurityFiles: 'security-files',
  // Correspondence - files kept with letters, such as scans
  // (business-logic/correspondence/files). Private, one object per file:
  // <folder>/<conversationId>/<fileId>.<ext>
  CorrespondenceFiles: 'correspondence-files',
} as const;
