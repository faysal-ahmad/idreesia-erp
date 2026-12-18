import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { VisitorCard as VisitorCardSchema } from 'meteor/idreesia-common/server/schemas/security';
import type {
  VehicleTypeValue,
  VisitorCardStatusValue,
  VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';

export interface VisitorCardDocument {
  _id: string;
  visitorId: string;
  cardType: VisitorCardTypeValue;
  boothId?: string;
  cardNumber?: string;
  baggageDetails?: string;
  bagLocation?: string;
  vehicleType?: VehicleTypeValue;
  registrationNumber?: string;
  imageKey?: string;
  status: VisitorCardStatusValue;
  issuedAt: Date;
  issuedBy: string;
  returnedAt?: Date;
  returnedBy?: string;
  returnedToName?: string;
  returnedToCnicNumber?: string;
  returnedToImageKey?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

class VisitorCards extends AggregatableCollection<VisitorCardDocument> {
  constructor(name = 'security-visitor-cards', options = {}) {
    super(name, options);
    this.attachSchema(VisitorCardSchema);
  }
}

export default new VisitorCards();
