import { GraphQLError } from 'graphql';

import { SystemSettings } from 'meteor/idreesia-common/server/collections/admin';

interface UserRef {
  _id: string;
}

const adminError = (message: string, code: string) =>
  new GraphQLError(message, { extensions: { code } });

// Generic helpers: one document per settings group, stored values merged over the group's defaults.
async function getSettingsGroup<T extends object>(
  groupId: string,
  defaults: T
): Promise<T & { updatedAt: Date | null; updatedBy: string | null }> {
  const doc = await SystemSettings.findOneAsync(groupId);
  return {
    ...defaults,
    ...((doc?.values ?? {}) as Partial<T>),
    updatedAt: doc?.updatedAt ?? null,
    updatedBy: doc?.updatedBy ?? null,
  };
}

async function setSettingsGroup(
  groupId: string,
  values: object,
  user: UserRef
) {
  await SystemSettings.updateAsync(
    groupId,
    { $set: { values: values as Record<string, unknown>, updatedAt: new Date(), updatedBy: user._id } },
    { upsert: true }
  );
}

interface Range {
  min: number;
  max: number;
  integer?: boolean;
}

// Checks every field against its range and returns just those fields.
function validateRanges<T extends object>(
  values: T,
  ranges: Record<keyof T, Range>
): T {
  const clean = {} as T;
  (Object.keys(ranges) as (keyof T & string)[]).forEach(key => {
    const { min, max, integer } = ranges[key];
    const value = values[key] as unknown;
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < min ||
      value > max ||
      (integer && !Number.isInteger(value))
    ) {
      throw adminError(
        `${key} must be ${integer ? 'a whole number ' : 'a number '}between ${min} and ${max}.`,
        'BAD_USER_INPUT'
      );
    }
    clean[key] = value as T[keyof T & string];
  });
  return clean;
}

// ---------------------------------------------------------------------------------------------
// Face recognition for the public self-attendance kiosk.
// ---------------------------------------------------------------------------------------------
const SELF_ATTENDANCE_FACE_GROUP = 'face-recognition-self-attendance';

export interface SelfAttendanceFaceSettings {
  /** Minimum raw cosine similarity for a face to count as a match. */
  matchThreshold: number;
  /** How far the best match must be ahead of the next-best different person. 0 turns it off. */
  minMatchMargin: number;
  /** Minimum face detection confidence. */
  minDetectionScore: number;
  /** Minimum size, in pixels, of the shorter side of the detected face. */
  minFacePixels: number;
  /** Minimum face sharpness, 0-100 (see face-sharpness.ts). 0 turns the check off. */
  minSharpness: number;
  /** Minimum frontal pose, 0-100 (see face-pose.ts): how directly the face looks at the camera. 0 turns the check off. */
  minFacePose: number;
}

// Match threshold and detection score equal the values hard-coded for the other face-recognition
// callers. The minimum face size is higher (96px, as security-server uses for live cameras): the
// kiosk is used at close range, and the floor keeps bystanders in the background out.
export const SELF_ATTENDANCE_FACE_DEFAULTS: SelfAttendanceFaceSettings = {
  matchThreshold: 0.5,
  minMatchMargin: 0.1,
  minDetectionScore: 0.6,
  minFacePixels: 96,
  minSharpness: 50,
  minFacePose: 60,
};

const SELF_ATTENDANCE_FACE_RANGES: Record<keyof SelfAttendanceFaceSettings, Range> = {
  matchThreshold: { min: 0.3, max: 0.95 },
  minMatchMargin: { min: 0, max: 0.5 },
  minDetectionScore: { min: 0.3, max: 0.99 },
  minFacePixels: { min: 20, max: 400, integer: true },
  minSharpness: { min: 0, max: 100, integer: true },
  minFacePose: { min: 0, max: 100, integer: true },
};

export async function getSelfAttendanceFaceSettings() {
  return getSettingsGroup(
    SELF_ATTENDANCE_FACE_GROUP,
    SELF_ATTENDANCE_FACE_DEFAULTS
  );
}

export async function updateSelfAttendanceFaceSettings(
  values: SelfAttendanceFaceSettings,
  user: UserRef
) {
  const clean = validateRanges(values, SELF_ATTENDANCE_FACE_RANGES);
  await setSettingsGroup(SELF_ATTENDANCE_FACE_GROUP, clean, user);
  return getSelfAttendanceFaceSettings();
}

// ---------------------------------------------------------------------------------------------
// Image quality for People Registration (the Security module's visitor photos). No face
// recognition is involved: these decide whether a registered photo is usable for face search later.
// ---------------------------------------------------------------------------------------------
const PEOPLE_REGISTRATION_IMAGE_GROUP = 'image-quality-people-registration';

export interface PeopleRegistrationImageSettings {
  /** Minimum face detection confidence. */
  minDetectionScore: number;
  /** Minimum size, in pixels, of the shorter side of the detected face. */
  minFacePixels: number;
  /** Minimum face sharpness, 0-100 (see face-sharpness.ts). 0 turns the check off. */
  minSharpness: number;
  /** Minimum frontal pose, 0-100 (see face-pose.ts): how directly the face looks at the camera. 0 turns the check off. */
  minFacePose: number;
}

// The detection score equals the value that was hard-coded before it became configurable. The
// minimum face size is 96px, as security-server uses for live cameras.
export const PEOPLE_REGISTRATION_IMAGE_DEFAULTS: PeopleRegistrationImageSettings = {
  minDetectionScore: 0.6,
  minFacePixels: 96,
  minSharpness: 50,
  minFacePose: 60,
};

const PEOPLE_REGISTRATION_IMAGE_RANGES: Record<
  keyof PeopleRegistrationImageSettings,
  Range
> = {
  minDetectionScore: { min: 0.3, max: 0.99 },
  minFacePixels: { min: 20, max: 400, integer: true },
  minSharpness: { min: 0, max: 100, integer: true },
  minFacePose: { min: 0, max: 100, integer: true },
};

export async function getPeopleRegistrationImageSettings() {
  return getSettingsGroup(
    PEOPLE_REGISTRATION_IMAGE_GROUP,
    PEOPLE_REGISTRATION_IMAGE_DEFAULTS
  );
}

export async function updatePeopleRegistrationImageSettings(
  values: PeopleRegistrationImageSettings,
  user: UserRef
) {
  const clean = validateRanges(values, PEOPLE_REGISTRATION_IMAGE_RANGES);
  await setSettingsGroup(PEOPLE_REGISTRATION_IMAGE_GROUP, clean, user);
  return getPeopleRegistrationImageSettings();
}

// ---------------------------------------------------------------------------------------------
// Face recognition for the People Search (the Security module's visitor search by photo).
// ---------------------------------------------------------------------------------------------
const PEOPLE_SEARCH_FACE_GROUP = 'face-recognition-people-search';

export interface PeopleSearchFaceSettings {
  /** Minimum raw cosine similarity for a stored visitor to be returned as a match. */
  matchThreshold: number;
  /** How far the best match must be ahead of the next-best different person. 0 turns it off. */
  minMatchMargin: number;
  /** Minimum face detection confidence. */
  minDetectionScore: number;
  /** Minimum size, in pixels, of the shorter side of the detected face. */
  minFacePixels: number;
  /** Minimum face sharpness, 0-100 (see face-sharpness.ts). 0 turns the check off. */
  minSharpness: number;
  /** Minimum frontal pose, 0-100 (see face-pose.ts): how directly the face looks at the camera. 0 turns the check off. */
  minFacePose: number;
}

// The match threshold and detection score equal the values that were hard-coded before they
// became configurable. The minimum face size is 96px, as security-server uses for live cameras.
export const PEOPLE_SEARCH_FACE_DEFAULTS: PeopleSearchFaceSettings = {
  matchThreshold: 0.5,
  minMatchMargin: 0,
  minDetectionScore: 0.6,
  minFacePixels: 96,
  minSharpness: 50,
  minFacePose: 60,
};

const PEOPLE_SEARCH_FACE_RANGES: Record<
  keyof PeopleSearchFaceSettings,
  Range
> = {
  matchThreshold: { min: 0.3, max: 0.95 },
  minMatchMargin: { min: 0, max: 0.5 },
  minDetectionScore: { min: 0.3, max: 0.99 },
  minFacePixels: { min: 20, max: 400, integer: true },
  minSharpness: { min: 0, max: 100, integer: true },
  minFacePose: { min: 0, max: 100, integer: true },
};

export async function getPeopleSearchFaceSettings() {
  return getSettingsGroup(
    PEOPLE_SEARCH_FACE_GROUP,
    PEOPLE_SEARCH_FACE_DEFAULTS
  );
}

export async function updatePeopleSearchFaceSettings(
  values: PeopleSearchFaceSettings,
  user: UserRef
) {
  const clean = validateRanges(values, PEOPLE_SEARCH_FACE_RANGES);
  await setSettingsGroup(PEOPLE_SEARCH_FACE_GROUP, clean, user);
  return getPeopleSearchFaceSettings();
}

// ---------------------------------------------------------------------------------------------
// HR: employment defaults.
// ---------------------------------------------------------------------------------------------
const HR_EMPLOYMENT_GROUP = 'hr-employment';

export interface HrEmploymentSettings {
  /** Probation length pre-filled when an employee is hired or rejoins on probation. */
  defaultProbationMonths: number;
}

export const HR_EMPLOYMENT_DEFAULTS: HrEmploymentSettings = {
  defaultProbationMonths: 3,
};

const HR_EMPLOYMENT_RANGES: Record<keyof HrEmploymentSettings, Range> = {
  defaultProbationMonths: { min: 1, max: 24, integer: true },
};

export async function getHrEmploymentSettings() {
  return getSettingsGroup(HR_EMPLOYMENT_GROUP, HR_EMPLOYMENT_DEFAULTS);
}

export async function updateHrEmploymentSettings(
  values: HrEmploymentSettings,
  user: UserRef
) {
  const clean = validateRanges(values, HR_EMPLOYMENT_RANGES);
  await setSettingsGroup(HR_EMPLOYMENT_GROUP, clean, user);
  return getHrEmploymentSettings();
}

// ---------------------------------------------------------------------------------------------
// HR: quality records (competence and training).
// ---------------------------------------------------------------------------------------------
const HR_QMS_GROUP = 'hr-qms';

export interface HrQmsSettings {
  /** A competence expiring within this many days shows as "expiring". */
  expiryWarningDays: number;
  /** A completed session's training effectiveness is due this many days later. */
  trainingEffectivenessDays: number;
}

export const HR_QMS_DEFAULTS: HrQmsSettings = {
  expiryWarningDays: 30,
  trainingEffectivenessDays: 90,
};

type HrQmsNumbers = Pick<HrQmsSettings, 'expiryWarningDays' | 'trainingEffectivenessDays'>;

const HR_QMS_RANGES: Record<keyof HrQmsNumbers, Range> = {
  expiryWarningDays: { min: 1, max: 365, integer: true },
  trainingEffectivenessDays: { min: 1, max: 730, integer: true },
};

export async function getHrQmsSettings() {
  return getSettingsGroup(HR_QMS_GROUP, HR_QMS_DEFAULTS);
}

export async function updateHrQmsSettings(values: HrQmsSettings, user: UserRef) {
  const numbers = validateRanges<HrQmsNumbers>(
    {
      expiryWarningDays: values.expiryWarningDays,
      trainingEffectivenessDays: values.trainingEffectivenessDays,
    },
    HR_QMS_RANGES
  );
  await setSettingsGroup(HR_QMS_GROUP, numbers, user);
  return getHrQmsSettings();
}

// ---------------------------------------------------------------------------------------------
// HR - Karkuns: quality records (competence and training). Kept apart from the employees' group.
// ---------------------------------------------------------------------------------------------
const HR_KARKUN_QMS_GROUP = 'hr-karkun-qms';

export interface HrKarkunQmsSettings {
  /** A karkun's competence expiring within this many days shows as "expiring". */
  expiryWarningDays: number;
}

export const HR_KARKUN_QMS_DEFAULTS: HrKarkunQmsSettings = {
  expiryWarningDays: 30,
};

const HR_KARKUN_QMS_RANGES: Record<keyof HrKarkunQmsSettings, Range> = {
  expiryWarningDays: { min: 1, max: 365, integer: true },
};

export async function getHrKarkunQmsSettings() {
  return getSettingsGroup(HR_KARKUN_QMS_GROUP, HR_KARKUN_QMS_DEFAULTS);
}

export async function updateHrKarkunQmsSettings(values: HrKarkunQmsSettings, user: UserRef) {
  const numbers = validateRanges<HrKarkunQmsSettings>(
    { expiryWarningDays: values.expiryWarningDays },
    HR_KARKUN_QMS_RANGES
  );
  await setSettingsGroup(HR_KARKUN_QMS_GROUP, numbers, user);
  return getHrKarkunQmsSettings();
}

// ---------------------------------------------------------------------------------------------
// Security: incidents and quality (the Incidents & Quality dashboard's warnings).
// ---------------------------------------------------------------------------------------------
const SECURITY_QMS_GROUP = 'security-qms';

export interface SecurityQmsSettings {
  /** A ban / watch list entry ending within this many days needs attention. */
  restrictionExpiryWarningDays: number;
  /** No drill held for this many days needs attention. */
  drillIntervalDays: number;
}

export const SECURITY_QMS_DEFAULTS: SecurityQmsSettings = {
  restrictionExpiryWarningDays: 14,
  drillIntervalDays: 90,
};

const SECURITY_QMS_RANGES: Record<keyof SecurityQmsSettings, Range> = {
  restrictionExpiryWarningDays: { min: 1, max: 365, integer: true },
  drillIntervalDays: { min: 1, max: 730, integer: true },
};

export async function getSecurityQmsSettings() {
  return getSettingsGroup(SECURITY_QMS_GROUP, SECURITY_QMS_DEFAULTS);
}

export async function updateSecurityQmsSettings(values: SecurityQmsSettings, user: UserRef) {
  const numbers = validateRanges<SecurityQmsSettings>(
    {
      restrictionExpiryWarningDays: values.restrictionExpiryWarningDays,
      drillIntervalDays: values.drillIntervalDays,
    },
    SECURITY_QMS_RANGES
  );
  await setSettingsGroup(SECURITY_QMS_GROUP, numbers, user);
  return getSecurityQmsSettings();
}

// ---------------------------------------------------------------------------------------------
// AI (DigitalOcean Serverless Inference), used by HR - Employees, HR - Karkuns and
// Correspondence.
//
// Shared by all of them: the models and their prices, and the monthly budgets (they all
// spend from the same usage log). DO doesn't return a cost, so the price table here is what the
// usage log uses to cost each call.
//
// Each module has its own model picks, query limits and output limits. The shared values and
// HR - Employees' own are stored in the 'hr-ai' group, where they were before HR - Karkuns had
// its own. HR - Karkuns' are stored in 'hr-karkun-ai', Correspondence's in 'correspondence-ai'
// and Security's in 'security-ai'; until they are first saved, they are HR - Employees' values.
// Correspondence and Security only have the assistant, so they have no drafting or SOP rules
// settings.
// ---------------------------------------------------------------------------------------------
const HR_AI_GROUP = 'hr-ai';
const HR_KARKUN_AI_GROUP = 'hr-karkun-ai';
const CORRESPONDENCE_AI_GROUP = 'correspondence-ai';
const SECURITY_AI_GROUP = 'security-ai';

export interface HrAiModel {
  /** DO model id, e.g. 'openai-gpt-6-luna'. Must be enabled on the model access key. */
  id: string;
  name: string;
  /** US dollars per million input tokens. */
  inputPricePerMillion: number;
  /** US dollars per million output tokens (reasoning tokens are billed as output). */
  outputPricePerMillion: number;
}

/** Settings the modules share. */
export interface HrAiSharedSettings {
  models: HrAiModel[];
  /** Spend for everyone in a calendar month, in US dollars. Calls are refused above it. */
  monthlyBudgetUsd: number;
  /** Spend for one user in a calendar month, in US dollars. */
  userMonthlyBudgetUsd: number;
  /** Percentage of a budget at which the assistant warns that it is running out. */
  budgetWarningPercent: number;
}

/** Settings each HR module has its own of. */
export interface HrAiModuleSettings {
  assistantModel: string;
  draftingModel: string;
  sopRulesModel: string;
  /** Most tool calls (queries) the model may make while answering one question. */
  maxToolCallsPerTurn: number;
  /** Time limit for one query, in milliseconds. */
  queryTimeoutMs: number;
  /** Most rows one query returns. */
  queryRowLimit: number;
  /** Most of this module's AI queries running at once on this server. */
  maxConcurrentQueries: number;
  /**
   * Most output tokens one assistant reply may use. Reasoning models spend
   * part of it on hidden reasoning, and Urdu text takes many tokens.
   */
  assistantMaxTokens: number;
  /** Most output tokens for one drafting call: document chat, review and translation. */
  draftingMaxTokens: number;
  /** Most output tokens for extracting the rules of one SOP. */
  sopRulesMaxTokens: number;
}

/** What one module's AI code works with: the shared settings and the module's own. */
export type HrAiSettings = HrAiSharedSettings & HrAiModuleSettings;

/** The settings of a module that only has the assistant. */
export type AiAssistantModuleSettings = Omit<
  HrAiModuleSettings,
  'draftingModel' | 'sopRulesModel' | 'draftingMaxTokens' | 'sopRulesMaxTokens'
>;

/** What the Correspondence AI code works with. */
export type CorrespondenceAiSettings = HrAiSharedSettings & AiAssistantModuleSettings;

/** What the Security AI code works with. */
export type SecurityAiSettings = HrAiSharedSettings & AiAssistantModuleSettings;

/** The AI Settings screen: the shared settings, and each module's own. */
export interface HrAiSettingsForm extends HrAiSharedSettings {
  employees: HrAiModuleSettings;
  karkuns: HrAiModuleSettings;
  correspondence: AiAssistantModuleSettings;
  security: AiAssistantModuleSettings;
}

const DEFAULT_HR_AI_MODEL = 'openai-gpt-6-luna';

const HR_AI_SHARED_DEFAULTS: HrAiSharedSettings = {
  models: [
    {
      id: DEFAULT_HR_AI_MODEL,
      name: 'GPT-6 Luna',
      inputPricePerMillion: 0.1,
      outputPricePerMillion: 0.5,
    },
  ],
  monthlyBudgetUsd: 20,
  userMonthlyBudgetUsd: 5,
  budgetWarningPercent: 80,
};

export const HR_AI_MODULE_DEFAULTS: HrAiModuleSettings = {
  assistantModel: DEFAULT_HR_AI_MODEL,
  draftingModel: DEFAULT_HR_AI_MODEL,
  sopRulesModel: DEFAULT_HR_AI_MODEL,
  maxToolCallsPerTurn: 8,
  queryTimeoutMs: 8000,
  queryRowLimit: 200,
  maxConcurrentQueries: 2,
  assistantMaxTokens: 8000,
  draftingMaxTokens: 16000,
  sopRulesMaxTokens: 16000,
};

export const HR_AI_DEFAULTS: HrAiSettings = { ...HR_AI_SHARED_DEFAULTS, ...HR_AI_MODULE_DEFAULTS };

const SHARED_KEYS = Object.keys(HR_AI_SHARED_DEFAULTS) as (keyof HrAiSharedSettings)[];
const MODULE_KEYS = Object.keys(HR_AI_MODULE_DEFAULTS) as (keyof HrAiModuleSettings)[];
const ASSISTANT_KEYS: (keyof AiAssistantModuleSettings)[] = [
  'assistantModel',
  'maxToolCallsPerTurn',
  'queryTimeoutMs',
  'queryRowLimit',
  'maxConcurrentQueries',
  'assistantMaxTokens',
];

const pickKeys = <T extends object, K extends keyof T>(values: T, keys: K[]) =>
  Object.fromEntries(keys.map(key => [key, values[key]])) as Pick<T, K>;

type HrAiSharedNumbers = Omit<HrAiSharedSettings, 'models'>;
type HrAiModuleNumbers = Omit<HrAiModuleSettings, 'assistantModel' | 'draftingModel' | 'sopRulesModel'>;

const HR_AI_SHARED_RANGES: Record<keyof HrAiSharedNumbers, Range> = {
  monthlyBudgetUsd: { min: 0, max: 10000 },
  userMonthlyBudgetUsd: { min: 0, max: 10000 },
  budgetWarningPercent: { min: 1, max: 100, integer: true },
};

const HR_AI_MODULE_RANGES: Record<keyof HrAiModuleNumbers, Range> = {
  maxToolCallsPerTurn: { min: 1, max: 20, integer: true },
  queryTimeoutMs: { min: 1000, max: 30000, integer: true },
  queryRowLimit: { min: 10, max: 1000, integer: true },
  maxConcurrentQueries: { min: 1, max: 10, integer: true },
  assistantMaxTokens: { min: 1000, max: 64000, integer: true },
  draftingMaxTokens: { min: 1000, max: 64000, integer: true },
  sopRulesMaxTokens: { min: 1000, max: 64000, integer: true },
};

const MODEL_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/;

function validateHrAiModels(models: HrAiModel[]): HrAiModel[] {
  if (!Array.isArray(models) || models.length === 0) {
    throw adminError('Add at least one model.', 'BAD_USER_INPUT');
  }
  const seen = new Set<string>();
  return models.map(model => {
    const id = String(model.id ?? '').trim();
    const name = String(model.name ?? '').trim();
    if (!MODEL_ID_PATTERN.test(id)) {
      throw adminError(`"${id}" is not a valid model id.`, 'BAD_USER_INPUT');
    }
    if (seen.has(id)) throw adminError(`Model ${id} is listed twice.`, 'BAD_USER_INPUT');
    seen.add(id);
    if (!name) throw adminError(`Model ${id} needs a name.`, 'BAD_USER_INPUT');
    const prices = validateRanges(
      {
        inputPricePerMillion: model.inputPricePerMillion,
        outputPricePerMillion: model.outputPricePerMillion,
      },
      {
        inputPricePerMillion: { min: 0, max: 1000 },
        outputPricePerMillion: { min: 0, max: 1000 },
      }
    );
    return { id, name, ...prices };
  });
}

function validateHrAiModule(
  values: HrAiModuleSettings,
  modelIds: Set<string>,
  moduleName: string
): HrAiModuleSettings {
  const picked = {
    assistantModel: values?.assistantModel,
    draftingModel: values?.draftingModel,
    sopRulesModel: values?.sopRulesModel,
  };
  Object.entries(picked).forEach(([key, id]) => {
    if (!modelIds.has(id)) {
      throw adminError(`${moduleName}: ${key} must be one of the listed models.`, 'BAD_USER_INPUT');
    }
  });
  const numbers = validateRanges<HrAiModuleNumbers>(
    pickKeys(values, Object.keys(HR_AI_MODULE_RANGES) as (keyof HrAiModuleNumbers)[]),
    HR_AI_MODULE_RANGES
  );
  return { ...picked, ...numbers };
}

function validateAiAssistantModule(
  values: AiAssistantModuleSettings,
  modelIds: Set<string>,
  moduleName: string
): AiAssistantModuleSettings {
  const assistantModel = values?.assistantModel;
  if (!modelIds.has(assistantModel)) {
    throw adminError(`${moduleName}: assistantModel must be one of the listed models.`, 'BAD_USER_INPUT');
  }
  type Numbers = Omit<AiAssistantModuleSettings, 'assistantModel'>;
  const keys = ASSISTANT_KEYS.filter((key): key is keyof Numbers => key !== 'assistantModel');
  const numbers = validateRanges<Numbers>(
    pickKeys(values, keys),
    pickKeys(HR_AI_MODULE_RANGES, keys)
  );
  return { assistantModel, ...numbers };
}

/** The shared settings and HR - Employees' own. */
export async function getHrAiSettings() {
  return getSettingsGroup(HR_AI_GROUP, HR_AI_DEFAULTS);
}

/** The shared settings and HR - Karkuns' own. */
export async function getHrKarkunAiSettings(): Promise<HrAiSettings> {
  const employees = await getHrAiSettings();
  const karkuns = await getSettingsGroup(HR_KARKUN_AI_GROUP, pickKeys(employees, MODULE_KEYS));
  return { ...pickKeys(employees, SHARED_KEYS), ...pickKeys(karkuns, MODULE_KEYS) };
}

/** The shared settings and Correspondence's own. */
export async function getCorrespondenceAiSettings(): Promise<CorrespondenceAiSettings> {
  const employees = await getHrAiSettings();
  const own = await getSettingsGroup(CORRESPONDENCE_AI_GROUP, pickKeys(employees, ASSISTANT_KEYS));
  return { ...pickKeys(employees, SHARED_KEYS), ...pickKeys(own, ASSISTANT_KEYS) };
}

/** The shared settings and Security's own. */
export async function getSecurityAiSettings(): Promise<SecurityAiSettings> {
  const employees = await getHrAiSettings();
  const own = await getSettingsGroup(SECURITY_AI_GROUP, pickKeys(employees, ASSISTANT_KEYS));
  return { ...pickKeys(employees, SHARED_KEYS), ...pickKeys(own, ASSISTANT_KEYS) };
}

/** Everything on the AI Settings screen. */
export async function getHrAiSettingsForm() {
  const employees = await getHrAiSettings();
  const karkuns = await getSettingsGroup(HR_KARKUN_AI_GROUP, pickKeys(employees, MODULE_KEYS));
  const correspondence = await getSettingsGroup(
    CORRESPONDENCE_AI_GROUP,
    pickKeys(employees, ASSISTANT_KEYS)
  );
  const security = await getSettingsGroup(SECURITY_AI_GROUP, pickKeys(employees, ASSISTANT_KEYS));
  const latest = [employees, karkuns, correspondence, security]
    .filter(group => group.updatedAt)
    .sort((a, b) => b.updatedAt!.getTime() - a.updatedAt!.getTime())[0];
  return {
    ...pickKeys(employees, SHARED_KEYS),
    employees: pickKeys(employees, MODULE_KEYS),
    karkuns: pickKeys(karkuns, MODULE_KEYS),
    correspondence: pickKeys(correspondence, ASSISTANT_KEYS),
    security: pickKeys(security, ASSISTANT_KEYS),
    updatedAt: latest?.updatedAt ?? null,
    updatedBy: latest?.updatedBy ?? null,
  };
}

export async function updateHrAiSettings(values: HrAiSettingsForm, user: UserRef) {
  const models = validateHrAiModels(values.models);
  const modelIds = new Set(models.map(model => model.id));
  const shared = validateRanges<HrAiSharedNumbers>(
    pickKeys(values, Object.keys(HR_AI_SHARED_RANGES) as (keyof HrAiSharedNumbers)[]),
    HR_AI_SHARED_RANGES
  );
  const employees = validateHrAiModule(values.employees, modelIds, 'HR - Employees');
  const karkuns = validateHrAiModule(values.karkuns, modelIds, 'HR - Karkuns');
  const correspondence = validateAiAssistantModule(
    values.correspondence,
    modelIds,
    'Correspondence'
  );
  const security = validateAiAssistantModule(values.security, modelIds, 'Security');
  const clean: HrAiSettings = { models, ...shared, ...employees };
  await setSettingsGroup(HR_AI_GROUP, clean, user);
  await setSettingsGroup(HR_KARKUN_AI_GROUP, karkuns, user);
  await setSettingsGroup(CORRESPONDENCE_AI_GROUP, correspondence, user);
  await setSettingsGroup(SECURITY_AI_GROUP, security, user);
  return getHrAiSettingsForm();
}
