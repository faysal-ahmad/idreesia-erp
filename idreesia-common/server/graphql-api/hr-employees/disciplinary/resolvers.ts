import { Permissions } from 'meteor/idreesia-common/constants';
import { HrFileOwnerType } from 'meteor/idreesia-common/constants/hr/qms';
import { DisciplinaryActions } from 'meteor/idreesia-common/server/collections/hr';
import {
  closeDisciplinaryAction,
  createDisciplinaryAction,
  removeDisciplinaryAction,
  updateDisciplinaryAction,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/disciplinary';
import { countHrFiles } from 'meteor/idreesia-common/server/business-logic/hr-employees/hr-files';
import { getNcr } from 'meteor/idreesia-common/server/business-logic/hr-employees/ncrs';
import { hasOnePermission } from 'meteor/idreesia-common/server/graphql-api/security';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  DisciplinaryActionType: {
    // Only for users who may see NCRs, and restricted ones only with that permission.
    ncr: async (record, args, { user }) =>
      record.ncrId && hasOnePermission(user, [Permissions.HR_VIEW_QMS, Permissions.HR_MANAGE_CAPA])
        ? getNcr(record.ncrId, {
            canSeeRestricted: hasOnePermission(user, [Permissions.HR_VIEW_RESTRICTED_CAPA]),
          })
        : null,
    fileCount: async record =>
      (await countHrFiles(HrFileOwnerType.DISCIPLINARY, [record._id])).get(record._id) ?? 0,
  },

  Query: {
    disciplinaryActionsByPersonId: async (obj, { personId }) =>
      DisciplinaryActions.find({ personId }, { sort: { issuedOn: -1, createdAt: -1 } }).fetchAsync(),
  },

  Mutation: {
    createDisciplinaryAction: async (obj, { personId, ...values }, { user }) =>
      createDisciplinaryAction(personId, values, user),
    updateDisciplinaryAction: async (obj, { _id, ...values }, { user }) =>
      updateDisciplinaryAction(_id, values, user),
    closeDisciplinaryAction: async (obj, { _id, outcome, closedOn }, { user }) =>
      closeDisciplinaryAction(_id, outcome, closedOn, user),
    removeDisciplinaryAction: async (obj, { _id }, { user }) => removeDisciplinaryAction(_id, user),
  },
};

export default resolvers;
