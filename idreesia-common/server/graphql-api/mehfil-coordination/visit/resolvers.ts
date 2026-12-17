import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import {
  MehfilCoordinationVisitActionItems,
  MehfilCoordinationVisits,
  type VisitDocument,
  type VisitLocationDocument,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';
import {
  addVisitLocation,
  cancelVisit,
  completeVisit,
  createVisit,
  deleteVisit,
  getVisitPhase,
  listVisitsInRange,
  removeVisitLocation,
  reopenVisit,
  searchMehfilCoordinationVisitKarkuns,
  searchMehfilCoordinationVisitTravellerKarkuns,
  searchVisits,
  setVisitLocationNotes,
  setVisitLocationStatus,
  setVisitPersonMet,
  updateVisit,
  updateVisitLocation,
  type VisitFilter,
  type VisitLocationValues,
  type VisitValues,
} from 'meteor/idreesia-common/server/business-logic/mehfil-coordination';
import type { getDataLoaders } from 'meteor/idreesia-common/server/data-loaders';

interface ResolverContext {
  user: { _id: string };
  loaders: ReturnType<typeof getDataLoaders>;
}

interface IdArgs {
  _id: string;
}

const loadPerson = async (
  { personId }: { personId: string },
  _args: unknown,
  { loaders }: ResolverContext
) => loaders.common.people.load(personId);

export default {
  MehfilCoordinationVisitTravellerType: { person: loadPerson },

  MehfilCoordinationVisitPersonType: { person: loadPerson },

  MehfilCoordinationVisitPlaceType: {
    cityName: async (
      place: { type?: string; parentId?: string | null },
      _args: unknown,
      { loaders }: ResolverContext
    ) => {
      if (place.type !== OrgLocationTypes.MEHFIL || !place.parentId) return null;
      return (await loaders.admin.orgLocations.load(place.parentId))?.name ?? null;
    },
  },

  MehfilCoordinationVisitLocationType: {
    location: async (
      { locationId }: VisitLocationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.admin.orgLocations.load(locationId),
  },

  MehfilCoordinationVisitType: {
    phase: (visit: VisitDocument) => getVisitPhase(visit),
    locations: async ({ _id }: VisitDocument, _args: unknown, { loaders }: ResolverContext) =>
      loaders.mehfilCoordination.visitLocations.load(_id),
    openActionItemCount: async (
      { _id }: VisitDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.mehfilCoordination.visitOpenActionItemCounts.load(_id),
    // Only the visit page asks for these, for one visit.
    actionItems: async ({ _id }: VisitDocument) =>
      MehfilCoordinationVisitActionItems.find(
        { visitId: _id },
        { sort: { createdAt: 1 } }
      ).fetchAsync(),
  },

  Query: {
    mehfilCoordinationVisitById: async (_obj: unknown, { _id }: IdArgs) =>
      MehfilCoordinationVisits.findOneAsync({ _id: { $eq: _id } }),

    pagedMehfilCoordinationVisits: async (_obj: unknown, { filter }: { filter?: VisitFilter }) =>
      searchVisits(filter ?? {}),

    mehfilCoordinationVisitCalendar: async (
      _obj: unknown,
      { dateFrom, dateTo }: { dateFrom: string; dateTo: string }
    ) => listVisitsInRange(dateFrom, dateTo),

    pagedMehfilCoordinationVisitTravellerKarkuns: async (
      _obj: unknown,
      params: {
        name?: string;
        cnicNumber?: string;
        phoneNumber?: string;
        pageIndex?: string;
        pageSize?: string;
      }
    ) => searchMehfilCoordinationVisitTravellerKarkuns(params),

    pagedMehfilCoordinationVisitKarkuns: async (
      _obj: unknown,
      {
        locationId,
        ...params
      }: {
        name?: string;
        cnicNumber?: string;
        phoneNumber?: string;
        locationId?: string;
        pageIndex?: string;
        pageSize?: string;
      }
    ) => searchMehfilCoordinationVisitKarkuns(params, locationId),
  },

  Mutation: {
    createMehfilCoordinationVisit: async (
      _obj: unknown,
      { values }: { values: VisitValues },
      { user }: ResolverContext
    ) => createVisit(values, user),

    updateMehfilCoordinationVisit: async (
      _obj: unknown,
      { _id, version, values }: IdArgs & { version: number; values: VisitValues },
      { user }: ResolverContext
    ) => updateVisit(_id, version, values, user),

    completeMehfilCoordinationVisit: async (
      _obj: unknown,
      { _id }: IdArgs,
      { user }: ResolverContext
    ) => completeVisit(_id, user),

    cancelMehfilCoordinationVisit: async (
      _obj: unknown,
      { _id, reason }: IdArgs & { reason: string },
      { user }: ResolverContext
    ) => cancelVisit(_id, reason, user),

    reopenMehfilCoordinationVisit: async (
      _obj: unknown,
      { _id }: IdArgs,
      { user }: ResolverContext
    ) => reopenVisit(_id, user),

    deleteMehfilCoordinationVisit: async (
      _obj: unknown,
      { _id }: IdArgs,
      { user }: ResolverContext
    ) => deleteVisit(_id, user),

    addMehfilCoordinationVisitLocation: async (
      _obj: unknown,
      { visitId, values }: { visitId: string; values: VisitLocationValues },
      { user }: ResolverContext
    ) => addVisitLocation(visitId, values, user),

    updateMehfilCoordinationVisitLocation: async (
      _obj: unknown,
      { _id, version, values }: IdArgs & { version: number; values: VisitLocationValues },
      { user }: ResolverContext
    ) => updateVisitLocation(_id, version, values, user),

    setMehfilCoordinationVisitLocationStatus: async (
      _obj: unknown,
      { _id, status, reason }: IdArgs & { status: string; reason?: string },
      { user }: ResolverContext
    ) => setVisitLocationStatus(_id, status, reason, user),

    setMehfilCoordinationVisitPersonMet: async (
      _obj: unknown,
      { _id, personId, met }: IdArgs & { personId: string; met?: boolean | null },
      { user }: ResolverContext
    ) => setVisitPersonMet(_id, personId, met, user),

    setMehfilCoordinationVisitLocationNotes: async (
      _obj: unknown,
      {
        _id,
        notes,
        previousUpdatedAt,
      }: IdArgs & { notes?: string | null; previousUpdatedAt?: string | null },
      { user }: ResolverContext
    ) => setVisitLocationNotes(_id, notes, previousUpdatedAt, user),

    removeMehfilCoordinationVisitLocation: async (
      _obj: unknown,
      { _id }: IdArgs,
      { user }: ResolverContext
    ) => removeVisitLocation(_id, user),
  },
};
