import { GraphQLError } from 'graphql';

import { Permissions } from 'meteor/idreesia-common/constants';
import {
  KarkunFileOwnerType,
  type KarkunFileOwnerTypeValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { KarkunNcrs } from 'meteor/idreesia-common/server/collections/hr';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

const P = Permissions;

/*
 * The permissions behind each kind of record a karkun file can belong to.
 * The file operations' directive allows the union of these; this table
 * narrows it to the record the file is on.
 */
export const KARKUN_FILE_PERMISSIONS: Record<
  KarkunFileOwnerTypeValue,
  { view: string[]; manage: string[] }
> = {
  [KarkunFileOwnerType.COMPETENCE]: {
    view: [P.HR_KARKUNS_VIEW_QMS, P.HR_KARKUNS_MANAGE_COMPETENCE, P.HR_KARKUNS_MANAGE_TRAINING],
    manage: [P.HR_KARKUNS_MANAGE_COMPETENCE],
  },
  [KarkunFileOwnerType.TRAINING_SESSION]: {
    view: [P.HR_KARKUNS_VIEW_QMS, P.HR_KARKUNS_MANAGE_TRAINING],
    manage: [P.HR_KARKUNS_MANAGE_TRAINING],
  },
  [KarkunFileOwnerType.DOCUMENT_REVISION]: {
    view: [P.HR_KARKUNS_VIEW_QMS, P.HR_KARKUNS_MANAGE_DOCUMENTS, P.HR_KARKUNS_APPROVE_DOCUMENTS],
    manage: [P.HR_KARKUNS_MANAGE_DOCUMENTS],
  },
  [KarkunFileOwnerType.NCR]: {
    view: [P.HR_KARKUNS_VIEW_QMS, P.HR_KARKUNS_MANAGE_CAPA],
    manage: [P.HR_KARKUNS_MANAGE_CAPA],
  },
  [KarkunFileOwnerType.AUDIT]: {
    view: [P.HR_KARKUNS_VIEW_QMS, P.HR_KARKUNS_MANAGE_CAPA],
    manage: [P.HR_KARKUNS_MANAGE_CAPA],
  },
};

interface AccessUser {
  username?: string;
  locked?: boolean;
  isSuperAdmin?: boolean;
  permissions?: string[];
}

/** Throws unless the user may view or manage files of that kind of record. */
export function assertCanAccessKarkunFiles(
  user: AccessUser | null | undefined,
  ownerType: string,
  level: 'view' | 'manage'
) {
  const rule = KARKUN_FILE_PERMISSIONS[ownerType as KarkunFileOwnerTypeValue];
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
export async function assertCanSeeKarkunFileOwner(
  user: AccessUser | null | undefined,
  ownerType: string,
  ownerId: string
) {
  if (ownerType !== KarkunFileOwnerType.NCR) return;
  if (hasOnePermission(user, [P.HR_KARKUNS_VIEW_RESTRICTED_CAPA])) return;
  const ncr = await KarkunNcrs.findOneAsync(
    { _id: { $eq: ownerId } },
    { fields: { isRestricted: 1 } }
  );
  if (ncr?.isRestricted) {
    throw new GraphQLError('You are not allowed to do this.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
}
