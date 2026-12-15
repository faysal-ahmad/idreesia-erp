import dayjs from 'dayjs';

import { compact } from 'meteor/idreesia-common/utilities/lodash';
import {
  Duties,
  DutyShifts,
} from 'meteor/idreesia-common/server/collections/hr';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { VisitorStays } from 'meteor/idreesia-common/server/collections/security';

import { findVisitorStayByNumber } from 'meteor/idreesia-common/server/business-logic/security/card-numbers';
import { getVisitorStays } from 'meteor/idreesia-common/server/business-logic/security/visitor-stay-search';
import { createVisitorStay } from 'meteor/idreesia-common/server/business-logic/security/visitor-stays';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  VisitorStayType: {
    isValid: async visitorStay => {
      const toDate = dayjs(Number(visitorStay.toDate));
      return dayjs().isBefore(toDate);
    },
    isExpired: async visitorStay => {
      const toDate = dayjs(Number(visitorStay.toDate)).hour(18);
      return dayjs().isAfter(toDate);
    },
    refVisitor: async visitorStay =>
      People.findOneAsync({ _id: { $eq: visitorStay.visitorId } }),
    dutyName: async visitorStay => {
      if (!visitorStay.dutyId) return null;
      const duty = await Duties.findOneAsync(visitorStay.dutyId);
      return duty ? duty.name : null;
    },
    shiftName: async visitorStay => {
      if (!visitorStay.shiftId) return null;
      const shift = await DutyShifts.findOneAsync(visitorStay.shiftId);
      return shift ? shift.name : null;
    },
    dutyShiftName: async visitorStay => {
      if (!visitorStay.dutyId) return null;
      const duty = await Duties.findOneAsync(visitorStay.dutyId);
      const shift = visitorStay.shiftId
        ? await DutyShifts.findOneAsync(visitorStay.shiftId)
        : null;

      if (!duty) return null;
      if (!shift) return duty.name;
      return `${duty.name} - ${shift.name}`;
    },
  },
  Query: {
    pagedVisitorStays: async (obj, { queryString }) =>
      getVisitorStays(queryString),

    pagedVisitorStaysByVisitorId: async (obj, { visitorId }) =>
      getVisitorStays(`?visitorId=${visitorId}&pageSize=5`),

    recentVisitorStaysByBoothId: async (obj, { boothId }) =>
      VisitorStays.find(
        { boothId: { $eq: boothId } },
        { sort: { createdAt: -1 }, limit: 10 }
      ).fetchAsync(),

    visitorStayById: async (obj, { _id }) => VisitorStays.findOneAsync(_id),

    visitorStayByNumber: async (obj, { cardNumber }) => findVisitorStayByNumber(cardNumber),

    distinctStayAllowedBy: async () => {
      const rawCollection = VisitorStays.rawCollection() as unknown as {
        distinct(fieldName: string): Promise<unknown[]>;
      };
      const distinctValues = await rawCollection.distinct(
        'stayAllowedBy'
      );

      return compact(distinctValues);
    },
  },

  Mutation: {
    createVisitorStay: async (
      obj,
      { visitorId, boothId, numOfDays, stayReason, stayAllowedBy, dutyId, shiftId },
      { user }
    ) =>
      createVisitorStay(
        { visitorId, boothId, numOfDays, stayReason, stayAllowedBy, dutyId, shiftId },
        user
      ),

    updateVisitorStay: async (
      obj,
      { _id, fromDate, toDate, stayReason, stayAllowedBy, dutyId, shiftId },
      { user }
    ) => {
      const mFromDate = dayjs(fromDate);
      const mToDate = dayjs(toDate);
      const numOfDays = mToDate.diff(mFromDate, 'days') + 1;

      const date = new Date();
      await VisitorStays.updateAsync(_id, {
        $set: {
          fromDate: mFromDate.startOf('day').toDate(),
          toDate: mToDate.endOf('day').toDate(),
          numOfDays,
          stayReason,
          stayAllowedBy,
          dutyId,
          shiftId,
          updatedAt: date,
          updatedBy: user._id,
        },
      });

      return VisitorStays.findOneAsync(_id);
    },

    fixNameSpelling: async (
      obj,
      { existingSpelling, newSpelling },
      { user }
    ) => {
      const date = new Date();
      const count = await VisitorStays.updateAsync(
        {
          stayAllowedBy: { $eq: existingSpelling },
        },
        {
          $set: {
            stayAllowedBy: newSpelling,
            updatedAt: date,
            updatedBy: user._id,
          },
        },
        { multi: true }
      );

      return count;
    },

    cancelVisitorStay: async (obj, { _id }, { user }) => {
      const date = new Date();
      await VisitorStays.updateAsync(_id, {
        $set: {
          cancelledDate: date,
          updatedAt: date,
          updatedBy: user._id,
        },
      });

      return VisitorStays.findOneAsync(_id);
    },
  },
};

export default resolvers;
