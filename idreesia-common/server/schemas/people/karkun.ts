import SimpleSchema from 'simpl-schema';

export default new SimpleSchema({
  // Id from the Karkun collection when imported
  karkunId: {
    type: String,
    optional: true,
  },

  cityId: {
    type: String,
    optional: true,
  },
  cityMehfilId: {
    type: String,
    optional: true,
  },
  // Org locations (type CITY / MEHFIL) that replace cityId / cityMehfilId.
  cityLocationId: {
    type: String,
    optional: true,
  },
  mehfilLocationId: {
    type: String,
    optional: true,
  },
  lastTarteebDate: {
    type: Date,
    optional: true,
  },
  mehfilRaabta: {
    type: String,
    optional: true,
  },
  msRaabta: {
    type: String,
    optional: true,
  },
  msLastVisitDate: {
    type: Date,
    optional: true,
  },
  ehadKarkun: {
    type: Boolean,
    optional: true,
  },
  ehadPermissionDate: {
    type: Date,
    optional: true,
  },
  attachmentIds: {
    type: Array,
    optional: true,
  },
  'attachmentIds.$': {
    type: String,
  },
  // The barcode on the person's current card. Generating a new card replaces
  // it, so earlier cards stop working.
  cardBarcodeId: {
    type: String,
    optional: true,
  },
  cardBarcodeGeneratedAt: {
    type: Date,
    optional: true,
  },
});
