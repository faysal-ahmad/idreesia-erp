import { GraphQLError } from 'graphql';

import { Permissions } from 'meteor/idreesia-common/constants';
import {
  HrFileOwnerType,
  type HrFileOwnerTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import { Ncrs } from 'meteor/idreesia-common/server/collections/hr';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

const P = Permissions;

/*
 * The permissions behind each kind of record an HR file can belong to. The
 * file operations' directive allows the union of these; this table narrows
 * it to the record the file is on.
 */
export const HR_FILE_PERMISSIONS: Record<
  HrFileOwnerTypeValue,
  { view: string[]; manage: string[] }
> = {
  [HrFileOwnerType.COMPETENCE]: {
    view: [P.HR_VIEW_QMS, P.HR_MANAGE_COMPETENCE, P.HR_MANAGE_TRAINING],
    manage: [P.HR_MANAGE_COMPETENCE],
  },
  [HrFileOwnerType.TRAINING_SESSION]: {
    view: [P.HR_VIEW_QMS, P.HR_MANAGE_TRAINING],
    manage: [P.HR_MANAGE_TRAINING],
  },
  [HrFileOwnerType.DOCUMENT_REVISION]: {
    view: [P.HR_VIEW_QMS, P.HR_MANAGE_DOCUMENTS, P.HR_APPROVE_DOCUMENTS],
    manage: [P.HR_MANAGE_DOCUMENTS],
  },
  [HrFileOwnerType.APPRAISAL]: {
    view: [P.HR_VIEW_QMS, P.HR_MANAGE_APPRAISALS, P.HR_REVIEW_APPRAISALS],
    manage: [P.HR_MANAGE_APPRAISALS],
  },
  [HrFileOwnerType.NCR]: {
    view: [P.HR_VIEW_QMS, P.HR_MANAGE_CAPA],
    manage: [P.HR_MANAGE_CAPA],
  },
  // Disciplinary records are sensitive: View Quality alone doesn't show them.
  [HrFileOwnerType.DISCIPLINARY]: {
    view: [P.HR_MANAGE_DISCIPLINARY],
    manage: [P.HR_MANAGE_DISCIPLINARY],
  },
  [HrFileOwnerType.AUDIT]: {
    view: [P.HR_VIEW_QMS, P.HR_MANAGE_CAPA],
    manage: [P.HR_MANAGE_CAPA],
  },
};

interface AccessUser {
  username?: string;
  locked?: boolean;
  isSuperAdmin?: boolean;
  permissions?: string[];
}

/** Throws unless the user may view or manage files of that kind of record. */
export function assertCanAccessHrFiles(
  user: AccessUser | null | undefined,
  ownerType: string,
  level: 'view' | 'manage'
) {
  const rule = HR_FILE_PERMISSIONS[ownerType as HrFileOwnerTypeValue];
  if (!rule || !hasOnePermission(user, rule[level])) {
    throw new GraphQLError('You are not allowed to do this.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
}

/**
 * Throws unless the user may see the record itself: a restricted NCR's
 * files are hidden like the NCR, from everyone without the restricted
 * permission.
 */
export async function assertCanSeeHrFileOwner(
  user: AccessUser | null | undefined,
  ownerType: string,
  ownerId: string
) {
  if (ownerType !== HrFileOwnerType.NCR) return;
  if (hasOnePermission(user, [P.HR_VIEW_RESTRICTED_CAPA])) return;
  const ncr = await Ncrs.findOneAsync({ _id: { $eq: ownerId } }, { fields: { isRestricted: 1 } });
  if (ncr?.isRestricted) {
    throw new GraphQLError('You are not allowed to do this.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
}
