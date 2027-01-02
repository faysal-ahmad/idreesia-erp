import { HrAiFeature } from 'meteor/idreesia-common/constants/hr/ai';
import { createTextTranslator } from 'meteor/idreesia-common/server/ai/text-translator';
import { getHrAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';

import { assertWithinBudget, costOf, findModel, logAiUsage } from './usage';

/** Translates a text between Urdu and English, for the Transcribe tool. Saves nothing. */
export const translateHrText = createTextTranslator({
  office: "HR - Employees, the office that looks after the employees of a religious (Sufi) organisation in Pakistan",
  feature: HrAiFeature.TRANSLATION,
  getSettings: getHrAiSettings,
  assertWithinBudget,
  costOf,
  findModel,
  logUsage: logAiUsage,
});
