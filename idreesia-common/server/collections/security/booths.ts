import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityBooth as SecurityBoothSchema } from 'meteor/idreesia-common/server/schemas/security';
import type { SecurityBoothTypeValue } from 'meteor/idreesia-common/constants/security';

export interface SecurityBoothDocument {
  _id: string;
  name: string;
  code: string;
  boothType: SecurityBoothTypeValue;
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

class SecurityBooths extends AggregatableCollection<SecurityBoothDocument> {
  constructor(name = 'security-booths', options = {}) {
    super(name, options);
    this.attachSchema(SecurityBoothSchema);
  }
}

export default new SecurityBooths();
