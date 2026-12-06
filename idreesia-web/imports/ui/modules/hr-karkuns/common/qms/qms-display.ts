import dayjs, { type Dayjs } from 'dayjs';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';

/**
 * Which karkun quality (competence, training, induction, documents, corrective actions,
 * audits) actions to show. The server enforces every permission; this only decides which
 * buttons appear.
 */
export const useKarkunQmsAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const has = (permission: string) =>
    !!user?.isSuperAdmin || permissions.includes(permission);
  const canManageCompetence = has(Permissions.HR_KARKUNS_MANAGE_COMPETENCE);
  const canManageTraining = has(Permissions.HR_KARKUNS_MANAGE_TRAINING);
  const canManageDocuments = has(Permissions.HR_KARKUNS_MANAGE_DOCUMENTS);
  const canApproveDocuments = has(Permissions.HR_KARKUNS_APPROVE_DOCUMENTS);
  const canManageCapa = has(Permissions.HR_KARKUNS_MANAGE_CAPA);
  const canViewAll = has(Permissions.HR_KARKUNS_VIEW_QMS);
  // Competence records, gaps, training and inductions.
  const canViewCompetence = canViewAll || canManageCompetence || canManageTraining;
  const canViewDocuments = canViewAll || canManageDocuments || canApproveDocuments;
  // NCRs and audits.
  const canViewCapa = canViewAll || canManageCapa;
  return {
    canView: canViewCompetence || canViewDocuments || canViewCapa,
    canViewAll,
    canViewCapa,
    canViewCompetence,
    canViewDocuments,
    canManageCompetence,
    canManageTraining,
    canManageDocuments,
    canApproveDocuments,
    canManageCapa,
    canViewRestrictedCapa: has(Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA),
    // The service record on the karkun's Quality tab (it includes training results).
    canViewServiceRecord:
      canViewAll || canManageCompetence || canManageTraining || canManageDocuments || canManageCapa,
    canManageSetup: has(Permissions.HR_MANAGE_KARKUNS_SETUP_DATA),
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

/** The names of a karkun's duties, from their teams. */
export const karkunDutyNames = (
  teams?: Array<{ duty?: { name?: string | null } | null } | null> | null
) =>
  Array.from(
    new Set(
      (teams ?? [])
        .map(team => team?.duty?.name)
        .filter((name): name is string => !!name)
    )
  ).join(', ');
