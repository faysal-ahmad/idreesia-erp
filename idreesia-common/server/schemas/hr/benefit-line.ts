import SimpleSchema from 'simpl-schema';

// One benefit and its monthly amount, on an employee's pay or a salary row.
export default new SimpleSchema({
  benefitTypeId: { type: String },
  amount: { type: Number, min: 0 },
});
