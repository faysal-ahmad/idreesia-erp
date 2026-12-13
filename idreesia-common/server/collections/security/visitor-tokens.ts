import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { VisitorToken as VisitorTokenSchema } from 'meteor/idreesia-common/server/schemas/security';
import type {
  VehicleTypeValue,
  VisitorTokenStatusValue,
  VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';

export interface VisitorTokenDocument {
  _id: string;
  visitorId: string;
  tokenType: VisitorTokenTypeValue;
  tokenNumber: string;
  baggageDetails?: string;
  vehicleType?: VehicleTypeValue;
  registrationNumber?: string;
  status: VisitorTokenStatusValue;
  issuedAt: Date;
  issuedBy: string;
  returnedAt?: Date;
  returnedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

class VisitorTokens extends AggregatableCollection<VisitorTokenDocument> {
  constructor(name = 'security-visitor-tokens', options = {}) {
    super(name, options);
    this.attachSchema(VisitorTokenSchema);
  }
}

export default new VisitorTokens();
