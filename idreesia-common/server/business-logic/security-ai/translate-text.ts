import { SecurityAiFeature } from 'meteor/idreesia-common/constants/security/ai';
import { createTextTranslator } from 'meteor/idreesia-common/server/ai/text-translator';
import { getSecurityAiSettings } from 'meteor/idreesia-common/server/business-logic/admin/system-settings';

import { assertWithinBudget, costOf, findModel, logAiUsage } from './usage';

/** Translates a text between Urdu and English, for the Transcribe tool. Saves nothing. */
export const translateSecurityText = createTextTranslator({
  office: "the security office of a religious (Sufi) organisation in Pakistan",
  feature: SecurityAiFeature.TRANSLATION,
  getSettings: getSecurityAiSettings,
  assertWithinBudget,
  costOf,
  findModel,
  logUsage: logAiUsage,
});
