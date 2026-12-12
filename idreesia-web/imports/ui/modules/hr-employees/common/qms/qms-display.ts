import dayjs, { type Dayjs } from 'dayjs';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';

/**
 * Which quality (competence, training, documents, appraisals, corrective actions, audits) actions to show. The server
 * enforces every permission; this only decides which buttons appear.
 */
export const useQmsAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const has = (permission: string) =>
    !!user?.isSuperAdmin || permissions.includes(permission);
  // One permission covers creating and changing every kind of quality record.
  const canManageQms = has(Permissions.HR_MANAGE_QMS);
  const canManageCompetence = canManageQms;
  const canManageTraining = canManageQms;
  const canManageDocuments = canManageQms;
  const canApproveDocuments = has(Permissions.HR_APPROVE_DOCUMENTS);
  const canManageAppraisals = canManageQms;
  const canReviewAppraisals = has(Permissions.HR_REVIEW_APPRAISALS);
  const canManageCapa = canManageQms;
  // Manage Quality Records includes View Quality Records.
  const canViewAll = has(Permissions.HR_VIEW_QMS) || canManageQms;
  // Competence records, gaps, training and inductions.
  const canViewCompetence = canViewAll || canManageCompetence || canManageTraining;
  const canViewDocuments = canViewAll || canManageDocuments || canApproveDocuments;
  const canViewAppraisals = canViewAll || canManageAppraisals || canReviewAppraisals;
  // Corrective actions and internal audits.
  const canViewCapa = canViewAll || canManageCapa;
  const canManageDisciplinary = has(Permissions.HR_MANAGE_DISCIPLINARY);
  return {
    canView:
      canViewCompetence ||
      canViewDocuments ||
      canViewAppraisals ||
      canViewCapa ||
      canManageDisciplinary,
    canViewAll,
    canViewCapa,
    canManageCapa,
    canSeeRestrictedCapa: has(Permissions.HR_VIEW_RESTRICTED_CAPA),
    canManageDisciplinary,
    canViewCompetence,
    canViewDocuments,
    canViewAppraisals,
    canManageAppraisals,
    canReviewAppraisals,
    canManageCompetence,
    canManageTraining,
    canManageDocuments,
    canApproveDocuments,
    canManageSetup: has(Permissions.HR_MANAGE_EMPLOYEES_SETUP_DATA),
  };
};

/** A date the API sends as milliseconds. */
export const formatQmsDate = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM YYYY') : '';

/** A picked calendar date, as the API takes it (milliseconds at the day's start). */
export const toDateVariable = (value?: Dayjs | null) =>
  value ? String(value.startOf('day').valueOf()) : null;

/** A date from the API, for a DatePicker. */
export const fromDateValue = (value?: string | null) =>
  value ? dayjs(Number(value)) : undefined;
