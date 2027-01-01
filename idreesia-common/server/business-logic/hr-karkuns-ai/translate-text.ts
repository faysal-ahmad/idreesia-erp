import { HrKarkunAiFeature } from 'meteor/idreesia-common/constants/hr/karkun-ai';
import { createTextTranslator } from 'meteor/idreesia-common/server/ai/text-translator';
import { getHrKarkunAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';

import { assertWithinBudget, costOf, findModel, logAiUsage } from './usage';

/** Translates a text between Urdu and English, for the Transcribe tool. Saves nothing. */
export const translateHrKarkunText = createTextTranslator({
  office: "HR - Karkuns, the office that looks after the karkuns (volunteers, کارکن) of a religious (Sufi) organisation in Pakistan",
  feature: HrKarkunAiFeature.TRANSLATION,
  getSettings: getHrKarkunAiSettings,
  assertWithinBudget,
  costOf,
  findModel,
  logUsage: logAiUsage,
});
