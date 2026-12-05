import SimpleSchema from 'simpl-schema';

// One running sequence per document type and year (NCR-2026-0001).
export default new SimpleSchema({
  _id: {
    type: String,
  },
  type: {
    type: String,
  },
  year: {
    type: SimpleSchema.Integer,
  },
  seq: {
    type: SimpleSchema.Integer,
  },
});
