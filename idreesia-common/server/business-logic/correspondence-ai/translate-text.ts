import { CorrespondenceAiFeature } from 'meteor/idreesia-common/constants/correspondence/ai';
import { createTextTranslator } from 'meteor/idreesia-common/server/ai/text-translator';
import { getCorrespondenceAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';

import { assertWithinBudget, costOf, findModel, logAiUsage } from './usage';

/** Translates a text between Urdu and English, for the Transcribe tool. Saves nothing. */
export const translateCorrespondenceText = createTextTranslator({
  office: "a religious (Sufi) organisation in Pakistan that answers people's letters and calls",
  feature: CorrespondenceAiFeature.TRANSLATION,
  getSettings: getCorrespondenceAiSettings,
  assertWithinBudget,
  costOf,
  findModel,
  logUsage: logAiUsage,
});
