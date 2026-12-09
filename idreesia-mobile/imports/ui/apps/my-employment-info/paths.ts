import { ModulePaths } from 'meteor/idreesia-common/constants';

const base = ModulePaths.myEmploymentInfo;

export const MyEmploymentInfoPaths = {
  details: `${base}/details`,
  attendance: `${base}/attendance`,
  leave: `${base}/leave`,
  leaveApply: `${base}/leave/apply`,
  leaveRequestPattern: `${base}/leave/:requestId`,
  leaveRequest: (requestId: string) => `${base}/leave/${requestId}`,
  pay: `${base}/pay`,
  salaryPattern: `${base}/pay/:salaryId`,
  salary: (salaryId: string) => `${base}/pay/${salaryId}`,
  documents: `${base}/documents`,
  documentPattern: `${base}/documents/:documentId`,
  document: (documentId: string) => `${base}/documents/${documentId}`,
  development: `${base}/development`,
  appraisalPattern: `${base}/development/appraisals/:appraisalId`,
  appraisal: (appraisalId: string) => `${base}/development/appraisals/${appraisalId}`,
};
