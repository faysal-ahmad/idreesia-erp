import type { VisitActionItemDocument } from 'meteor/idreesia-common/server/collections/mehfil-coordination';
import {
  createVisitActionItem,
  deleteVisitActionItem,
  isVisitActionItemOverdue,
  searchVisitActionItems,
  setVisitActionItemStatus,
  updateVisitActionItem,
  type VisitActionItemFilter,
  type VisitActionItemValues,
} from 'meteor/idreesia-common/server/business-logic/mehfil-coordination';
import type { getDataLoaders } from 'meteor/idreesia-common/server/data-loaders';

interface ResolverContext {
  user: { _id: string };
  loaders: ReturnType<typeof getDataLoaders>;
}

export default {
  MehfilCoordinationVisitActionItemType: {
    isOverdue: (item: VisitActionItemDocument) => isVisitActionItemOverdue(item),
    visit: async (
      { visitId }: VisitActionItemDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.mehfilCoordination.visits.load(visitId),
    location: async (
      { locationId }: VisitActionItemDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.admin.orgLocations.load(locationId),
    assignee: async (
      { assigneeId }: VisitActionItemDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (assigneeId ? loaders.common.people.load(assigneeId) : null),
  },

  Query: {
    pagedMehfilCoordinationVisitActionItems: async (
      _obj: unknown,
      { filter }: { filter?: VisitActionItemFilter }
    ) => searchVisitActionItems(filter ?? {}),
  },

  Mutation: {
    createMehfilCoordinationVisitActionItem: async (
      _obj: unknown,
      { visitLocationId, values }: { visitLocationId: string; values: VisitActionItemValues },
      { user }: ResolverContext
    ) => createVisitActionItem(visitLocationId, values, user),

    updateMehfilCoordinationVisitActionItem: async (
      _obj: unknown,
      { _id, values }: { _id: string; values: VisitActionItemValues },
      { user }: ResolverContext
    ) => updateVisitActionItem(_id, values, user),

    setMehfilCoordinationVisitActionItemStatus: async (
      _obj: unknown,
      { _id, status }: { _id: string; status: string },
      { user }: ResolverContext
    ) => setVisitActionItemStatus(_id, status, user),

    deleteMehfilCoordinationVisitActionItem: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => deleteVisitActionItem(_id, user),
  },
};
