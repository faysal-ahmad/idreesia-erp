import {
  KarkunAuditAutoCheck,
  KarkunCompetencyCategory,
  KarkunDocumentCategory,
  KarkunDocumentRevisionStatus,
  KarkunDocumentStatus,
  KarkunTrainingDeliveryType,
  type KarkunCompetencyCategoryValue,
  type KarkunDocumentCategoryValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  KarkunSopCheckType,
  KarkunSopRuleKind,
  KarkunSopRuleStatus,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';
import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunAuditChecklists,
  KarkunCompetencies,
  KarkunDocumentRevisions,
  KarkunDocuments,
  KarkunInductionTemplates,
  KarkunSopRules,
  KarkunTrainingCourses,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { findMultanCityLocation } from '../../common/people/picker-people';
import { DAYS_OF_WEEK, type DayOfWeek } from '../../hr-common/duty-planning-dates';
import {
  approveSopRule,
  createSopRules,
  retireSopRule,
  type SopRuleValues,
} from '../../hr-karkuns-ai/sop-rules';
import { createDutyLocation, createDutyShift } from '../../hr-karkuns/duty-setup';
import { createHrKarkun } from '../../hr-karkuns/hr-karkun-mutations';
import { createKarkunAuditChecklist } from '../../hr-karkuns/karkun-audits';
import {
  createKarkunCompetency,
  setDutyRequirements,
} from '../../hr-karkuns/karkun-competencies';
import {
  approveKarkunDocumentRevision,
  createKarkunDocument,
  createKarkunDocumentRevision,
  markKarkunDocumentObsolete,
  returnKarkunDocumentRevision,
  saveKarkunDocumentRevisionContent,
  setKarkunDocumentAssignments,
  submitKarkunDocumentRevision,
  withdrawKarkunDocumentRevision,
} from '../../hr-karkuns/karkun-documents';
import { createKarkunInductionTemplate } from '../../hr-karkuns/karkun-inductions';
import { createKarkunTrainingCourse } from '../../hr-karkuns/karkun-training';
import { addTeamMember, createTeam, updateTeamMember } from '../../hr-karkuns/teams';
import {
  addCalendarDays,
  assertSampleDataAllowed,
  backdateAuditLogs,
  backdateRecord,
  createSampleRandom,
  karachiTime,
  samplePerson,
  sampleCnic,
  SampleDataSummary,
  todayInKarachi,
  type BaseInput,
  type SampleDataResult,
  type SampleDataUser,
  type SampleRandom,
} from './common';
import { addSamplePersonPhotos } from './sample-images';

/*
 * Base sample data of HR - Karkuns: the duties of the module with their
 * shifts and locations, karkuns of Multan, teams covering the shifts, the
 * quality setup, controlled documents and SOP rules. Meant to be run once;
 * each part skips what is already there (by name), and a part whose
 * prerequisites are missing is skipped with a message.
 *
 * Everything goes through the module's own business logic. Direct writes:
 * the Duties themselves (there is no business-logic function; this matches
 * the createDuty resolver), a team assignment's start date (moved about six
 * months back so duty history can be generated), and the backdating of
 * createdAt and workflow stamps.
 */

export const HR_KARKUNS_BASE_OPTIONS = [
  'DUTIES',
  'KARKUNS',
  'TEAMS',
  'QUALITY_SETUP',
  'DOCUMENTS',
  'SOP_RULES',
] as const;
export type HrKarkunsBaseOption = (typeof HR_KARKUNS_BASE_OPTIONS)[number];

export interface HrKarkunsBaseInput extends BaseInput<HrKarkunsBaseOption> {
  karkunCount?: number | null;
}

export const DEFAULT_KARKUN_COUNT = 120;
export const MAX_KARKUN_COUNT = 500;

/** How long ago the setup (duties, teams, quality setup) is dated. */
const SETUP_DAYS_AGO = 183;

// ---------------------------------------------------------------------------
// Shared lookups (also used by the transactional generator)
// ---------------------------------------------------------------------------

export interface IdName {
  _id: string;
  name: string;
}

/** Karkuns of Multan still on record. */
export async function loadMultanKarkunIds(): Promise<string[]> {
  const city = await findMultanCityLocation();
  if (!city) return [];
  const people = (await People.find(
    {
      isKarkun: true,
      deletedAt: { $exists: false },
      'karkunData.cityLocationId': city._id,
    },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  return people.map(person => person._id);
}

/** The duties of this module (non-mehfil duties). */
export async function loadMsDuties(): Promise<IdName[]> {
  return (await Duties.find(
    { isMehfilDuty: { $ne: true } },
    { fields: { name: 1 }, sort: { name: 1 } }
  ).fetchAsync()) as unknown as IdName[];
}

export const shuffled = <T>(rnd: SampleRandom, list: readonly T[]) => {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = rnd.between(0, index);
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
};


const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nameMatch = (name: string) => ({ $regex: `^${escapeRegExp(name)}$`, $options: 'i' });

/** A Karachi time of day saved as a shift time (the date part means nothing). */
const shiftTime = (hour: number) => karachiTime('2024-01-01', hour).toISOString();

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

interface ShiftSpec {
  name: string;
  start: number;
  end: number;
}

const MORNING: ShiftSpec = { name: 'Morning', start: 6, end: 14 };
const EVENING: ShiftSpec = { name: 'Evening', start: 14, end: 22 };
const NIGHT: ShiftSpec = { name: 'Night', start: 22, end: 6 };

interface DutySpec {
  name: string;
  urduName: string;
  description: string;
  shifts: ShiftSpec[];
  locations: string[];
}

export const SAMPLE_DUTIES: DutySpec[] = [
  {
    name: 'Langar',
    urduName: 'لنگر',
    description: 'Cooking and serving langar to visitors.',
    shifts: [MORNING, EVENING],
    locations: ['Langar Hall', 'Main Kitchen'],
  },
  {
    name: 'Security',
    urduName: 'سکیورٹی',
    description: 'Gate checks, screening of visitors and patrols.',
    shifts: [MORNING, EVENING, NIGHT],
    locations: ['Main Gate', 'Back Gate'],
  },
  {
    name: 'Parking',
    urduName: 'پارکنگ',
    description: 'Guiding vehicles and keeping the parking areas in order.',
    shifts: [MORNING, EVENING],
    locations: ['Car Parking', 'Motorcycle Stand'],
  },
  {
    name: 'Cleaning',
    urduName: 'صفائی',
    description: 'Keeping the courtyards, halls and washrooms clean.',
    shifts: [MORNING, EVENING],
    locations: ['Courtyard', 'Washrooms'],
  },
  {
    name: 'Shoe Keeping',
    urduName: 'جوتا گھر',
    description: 'Looking after visitors\u2019 shoes and the token system.',
    shifts: [MORNING, EVENING],
    locations: ['Shoe Stand'],
  },
  {
    name: 'Water Service',
    urduName: 'پانی کی سبیل',
    description: 'Serving drinking water and keeping the coolers filled.',
    shifts: [MORNING, EVENING],
    locations: ['Water Point'],
  },
];

// Around the centre of Multan.
const MULTAN_LATITUDE = 30.1984;
const MULTAN_LONGITUDE = 71.4687;

interface CompetencySpec {
  name: string;
  category: KarkunCompetencyCategoryValue;
  description: string;
  validityMonths: number | null;
}

const COMPETENCIES: CompetencySpec[] = [
  { name: 'Crowd Management', category: KarkunCompetencyCategory.SKILL, description: 'Guiding and calming large crowds safely.', validityMonths: null },
  { name: 'First Aid', category: KarkunCompetencyCategory.CERTIFICATION, description: 'Basic first aid and CPR.', validityMonths: 24 },
  { name: 'Fire Safety', category: KarkunCompetencyCategory.TRAINING, description: 'Using extinguishers and evacuating safely.', validityMonths: 12 },
  { name: 'Food Hygiene', category: KarkunCompetencyCategory.CERTIFICATION, description: 'Handling, cooking and serving food hygienically.', validityMonths: 12 },
  { name: 'Security Screening', category: KarkunCompetencyCategory.SKILL, description: 'Screening visitors and bags at the gates.', validityMonths: null },
  { name: 'Traffic Marshalling', category: KarkunCompetencyCategory.SKILL, description: 'Directing vehicles and keeping lanes clear.', validityMonths: null },
  { name: 'Courtesy and Conduct', category: KarkunCompetencyCategory.BEHAVIOUR, description: 'Serving visitors with courtesy and patience.', validityMonths: null },
  { name: 'Cleaning Chemicals Handling', category: KarkunCompetencyCategory.TRAINING, description: 'Safe use and storage of cleaning chemicals.', validityMonths: 12 },
];

const DUTY_REQUIREMENTS: Record<string, Array<[string, number, boolean]>> = {
  Langar: [['Food Hygiene', 2, true], ['Courtesy and Conduct', 1, false], ['Fire Safety', 1, false]],
  Security: [['Security Screening', 2, true], ['First Aid', 1, true], ['Crowd Management', 2, false]],
  Parking: [['Traffic Marshalling', 2, true], ['Courtesy and Conduct', 1, false]],
  Cleaning: [['Cleaning Chemicals Handling', 1, true]],
  'Shoe Keeping': [['Courtesy and Conduct', 1, true]],
  'Water Service': [['Food Hygiene', 1, true]],
};

interface CourseSpec {
  title: string;
  description: string;
  competencies: Array<[string, number]>;
  durationHours: number;
  deliveryType: string;
}

export const SAMPLE_COURSES: CourseSpec[] = [
  { title: 'First Aid Basics', description: 'First aid and CPR by a certified trainer.', competencies: [['First Aid', 2]], durationHours: 8, deliveryType: KarkunTrainingDeliveryType.EXTERNAL },
  { title: 'Fire Safety Drill', description: 'Extinguishers, alarms and evacuation routes.', competencies: [['Fire Safety', 1]], durationHours: 2, deliveryType: KarkunTrainingDeliveryType.INTERNAL },
  { title: 'Food Hygiene Essentials', description: 'Clean hands, clean kitchens and safe food.', competencies: [['Food Hygiene', 2]], durationHours: 4, deliveryType: KarkunTrainingDeliveryType.INTERNAL },
  { title: 'Security Screening Procedures', description: 'Gate checks, bag screening and reporting.', competencies: [['Security Screening', 2], ['Crowd Management', 1]], durationHours: 3, deliveryType: KarkunTrainingDeliveryType.INTERNAL },
  { title: 'Traffic Marshalling', description: 'Hand signals, lanes and emergency access.', competencies: [['Traffic Marshalling', 2]], durationHours: 2, deliveryType: KarkunTrainingDeliveryType.INTERNAL },
  { title: 'Karkun Conduct Orientation', description: 'How karkuns serve visitors.', competencies: [['Courtesy and Conduct', 1]], durationHours: 1, deliveryType: KarkunTrainingDeliveryType.INTERNAL },
  { title: 'Safe Cleaning Practices', description: 'Chemicals, protective gear and storage.', competencies: [['Cleaning Chemicals Handling', 1]], durationHours: 2, deliveryType: KarkunTrainingDeliveryType.INTERNAL },
];

type DocumentFlow =
  | 'approved'
  | 'superseded'
  | 'submitted'
  | 'returned'
  | 'draft'
  | 'obsolete'
  | 'withdrawn';

interface DocumentSpec {
  documentNo: string;
  title: string;
  category: KarkunDocumentCategoryValue;
  description: string;
  reviewIntervalMonths: number;
  flow: DocumentFlow;
  purpose: string;
  steps: string[];
  urdu?: string;
  dutyNames?: string[];
  teamOf?: { duty: string; shift: string };
  personCount?: number;
}

export const SAMPLE_DOCUMENTS: DocumentSpec[] = [
  {
    documentNo: 'KD-COC-001',
    title: 'Karkun Code of Conduct',
    category: KarkunDocumentCategory.CODE_OF_CONDUCT,
    description: 'How every karkun conducts themselves on duty.',
    reviewIntervalMonths: 12,
    flow: 'superseded',
    purpose: 'To set out how karkuns behave towards visitors and each other while on duty.',
    steps: [
      'Arrive at the duty point before the shift starts and check in.',
      'Wear the duty card where it can be seen.',
      'Greet visitors politely and help them patiently.',
      'Do not leave the duty point without telling the coordinator.',
      'Report any problem to the coordinator straight away.',
    ],
    urdu: '# کارکن ضابطہ اخلاق\n\nہر کارکن ڈیوٹی پر وقت سے پہلے پہنچے اور زائرین سے خوش اخلاقی سے پیش آئے۔',
    dutyNames: SAMPLE_DUTIES.map(duty => duty.name),
  },
  {
    documentNo: 'KD-SOP-001',
    title: 'Security Gate SOP',
    category: KarkunDocumentCategory.SOP,
    description: 'Checks at the gates.',
    reviewIntervalMonths: 12,
    flow: 'approved',
    purpose: 'To make sure every visitor and vehicle entering is checked in the same way.',
    steps: [
      'Two karkuns stay at each gate at all times.',
      'Screen every bag with the hand-held detector.',
      'Keep the emergency lane clear.',
      'Record anything unusual in the gate register and tell the coordinator.',
      'Hand over to the next shift in person, never leaving the gate empty.',
    ],
    dutyNames: ['Security'],
  },
  {
    documentNo: 'KD-SOP-002',
    title: 'Langar Food Handling SOP',
    category: KarkunDocumentCategory.SOP,
    description: 'Preparing and serving langar hygienically.',
    reviewIntervalMonths: 12,
    flow: 'submitted',
    purpose: 'To keep the food served at the langar safe and clean.',
    steps: [
      'Wash hands before starting and after every break.',
      'Wear a cap and apron in the kitchen.',
      'Keep cooked food covered and hot until it is served.',
      'Clean the serving area after every round.',
    ],
    dutyNames: ['Langar', 'Water Service'],
  },
  {
    documentNo: 'KD-SOP-003',
    title: 'Parking Management SOP',
    category: KarkunDocumentCategory.SOP,
    description: 'Guiding vehicles and keeping lanes clear.',
    reviewIntervalMonths: 24,
    flow: 'returned',
    purpose: 'To park vehicles safely and keep the access roads open.',
    steps: [
      'Open the parking areas in order, the nearest first.',
      'Guide vehicles with the standard hand signals.',
      'Never let anyone park in the emergency lane.',
      'Keep motorcycles in their own stand.',
    ],
    dutyNames: ['Parking'],
  },
  {
    documentNo: 'KD-SOP-004',
    title: 'Cleaning SOP',
    category: KarkunDocumentCategory.SOP,
    description: 'Cleaning rounds and the safe use of chemicals.',
    reviewIntervalMonths: 12,
    flow: 'approved',
    purpose: 'To keep the courtyards, halls and washrooms clean through the day.',
    steps: [
      'Clean the washrooms every two hours and sign the sheet on the door.',
      'Wear gloves when using cleaning chemicals.',
      'Never mix two cleaning chemicals.',
      'Store chemicals in the locked store after each round.',
    ],
    dutyNames: ['Cleaning'],
  },
  {
    documentNo: 'KD-BRF-001',
    title: 'Night Shift Briefing',
    category: KarkunDocumentCategory.DUTY_BRIEFING,
    description: 'What the night security shift needs to know.',
    reviewIntervalMonths: 6,
    flow: 'draft',
    purpose: 'To brief the night security teams on their rounds.',
    steps: [
      'Patrol the boundary wall every hour.',
      'Keep the back gate locked after midnight.',
      'Keep a torch and the radio with you.',
    ],
    teamOf: { duty: 'Security', shift: 'Night' },
  },
  {
    documentNo: 'KD-POL-001',
    title: 'Lost and Found Policy',
    category: KarkunDocumentCategory.POLICY,
    description: 'Replaced by the security gate SOP.',
    reviewIntervalMonths: 12,
    flow: 'obsolete',
    purpose: 'To handle things visitors lose.',
    steps: [
      'Hand anything found to the security office.',
      'Record it in the lost and found register.',
    ],
  },
  {
    documentNo: 'KD-FRM-001',
    title: 'Duty Handover Form',
    category: KarkunDocumentCategory.FORM,
    description: 'Filled in by coordinators at every shift change.',
    reviewIntervalMonths: 12,
    flow: 'withdrawn',
    purpose: 'To record what one shift hands over to the next.',
    steps: [
      'Write the number of karkuns on duty.',
      'Note anything the next shift must follow up.',
      'Both coordinators sign the form.',
    ],
    personCount: 4,
  },
];

const documentContent = (spec: DocumentSpec, revision: number) =>
  [
    `# ${spec.title}`,
    '',
    `Revision ${revision}`,
    '',
    '## Purpose',
    '',
    spec.purpose,
    '',
    '## Procedure',
    '',
    ...spec.steps.map((step, index) => `${index + 1}. ${step}`),
    ...(revision > 1 ? [`${spec.steps.length + 1}. Coordinators go through this document with new karkuns.`] : []),
    '',
    '## Responsibilities',
    '',
    '- Team coordinators make sure every karkun on the shift has read this document.',
    '- Karkuns tell their coordinator about anything that does not follow it.',
  ].join('\n');

const AREAS = ['Gulgasht Colony', 'Shah Rukn-e-Alam Colony', 'Bosan Road', 'Cantt', 'New Multan', 'Mumtazabad', 'Shujabad Road', 'Model Town'];
const EDUCATION = ['Matric', 'Intermediate', 'Bachelors', 'Masters', 'Middle', 'Primary'];
const OCCUPATIONS = ['Shopkeeper', 'Teacher', 'Farmer', 'Driver', 'Electrician', 'Government servant', 'Student', 'Tailor', 'Accountant', 'Mechanic'];
const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-'];

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

interface Context {
  rnd: SampleRandom;
  user: SampleDataUser;
  summary: SampleDataSummary;
  today: string;
  setupDay: string;
}

export async function addHrKarkunsBaseData(
  input: HrKarkunsBaseInput,
  user: SampleDataUser,
  options?: { seed?: number }
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const today = todayInKarachi();
  const ctx: Context = {
    rnd: createSampleRandom(options?.seed),
    user,
    summary: new SampleDataSummary(),
    today,
    setupDay: addCalendarDays(today, -SETUP_DAYS_AGO),
  };
  const include = new Set(input.include ?? []);

  if (include.has('DUTIES')) await addDuties(ctx);
  if (include.has('KARKUNS')) {
    const count = Math.max(
      1,
      Math.min(MAX_KARKUN_COUNT, Math.round(Number(input.karkunCount ?? DEFAULT_KARKUN_COUNT)) || DEFAULT_KARKUN_COUNT)
    );
    await addKarkuns(ctx, count);
  }
  if (include.has('TEAMS')) await addTeams(ctx);
  // Documents come before the quality setup, so induction templates can
  // point at them.
  if (include.has('DOCUMENTS')) await addDocuments(ctx);
  if (include.has('QUALITY_SETUP')) await addQualitySetup(ctx);
  if (include.has('SOP_RULES')) await addSopRules(ctx);

  return ctx.summary.result();
}

// ---------------------------------------------------------------------------
// Duties, shifts and locations
// ---------------------------------------------------------------------------

async function addDuties(ctx: Context) {
  const { user, summary } = ctx;
  const at = karachiTime(ctx.setupDay, 10);
  let duties = 0;
  let shifts = 0;
  let locations = 0;
  for (const [dutyIndex, spec] of SAMPLE_DUTIES.entries()) {
    let duty = (await Duties.findOneAsync({
      name: nameMatch(spec.name),
      isMehfilDuty: { $ne: true },
    })) as unknown as IdName | undefined;
    let dutyId = duty?._id;
    if (!dutyId) {
      // As the createDuty resolver does: there is no business-logic function.
      dutyId = await Duties.insertAsync({
        name: spec.name,
        urduName: spec.urduName,
        isMehfilDuty: false,
        description: spec.description,
        createdAt: at,
        createdBy: user._id,
        updatedAt: at,
        updatedBy: user._id,
      });
      duties += 1;
      duty = { _id: dutyId, name: spec.name };
    }

    const existingShifts = (await DutyShifts.find({ dutyId }).fetchAsync()) as unknown as IdName[];
    for (const shift of spec.shifts) {
      if (existingShifts.some(row => row.name.toLowerCase() === shift.name.toLowerCase())) continue;
      const shiftId = await createDutyShift(
        { name: shift.name, dutyId, startTime: shiftTime(shift.start), endTime: shiftTime(shift.end) },
        user
      );
      await backdateRecord(DutyShifts, shiftId, at);
      shifts += 1;
    }

    const existingLocations = (await DutyLocations.find({ dutyId }).fetchAsync()) as unknown as IdName[];
    for (const [index, name] of spec.locations.entries()) {
      if (existingLocations.some(row => row.name.toLowerCase() === name.toLowerCase())) continue;
      const locationId = await createDutyLocation(
        {
          name,
          dutyId,
          latitude: Number((MULTAN_LATITUDE + dutyIndex * 0.0006 + index * 0.0003).toFixed(6)),
          longitude: Number((MULTAN_LONGITUDE + dutyIndex * 0.0005 - index * 0.0002).toFixed(6)),
          attendanceGeofenceMeters: 100,
        },
        user
      );
      await backdateRecord(DutyLocations, locationId, at);
      locations += 1;
    }
  }
  summary.add('Duties', duties).add('Duty shifts', shifts).add('Duty locations', locations);
}

// ---------------------------------------------------------------------------
// Karkuns
// ---------------------------------------------------------------------------

async function isTaken(field: 'cnicNumber' | 'contactNumber', value: string) {
  const selector =
    field === 'cnicNumber'
      ? { 'sharedData.cnicNumber': value }
      : { $or: [{ 'sharedData.contactNumber1': value }, { 'sharedData.contactNumber2': value }] };
  return !!(await People.findOneAsync({ ...selector, deletedAt: { $exists: false } }, { fields: { _id: 1 } }));
}

async function addKarkuns(ctx: Context, count: number) {
  const { rnd, user, summary } = ctx;
  const city = await findMultanCityLocation();
  if (!city) {
    summary.message('Multan is not set up as a city under Pakistan, so no karkuns were added.');
    return;
  }
  const mehfils = (await OrgLocations.find(
    { type: OrgLocationTypes.MEHFIL, parentId: city._id },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;

  const usedCnics = new Set<string>();
  const usedPhones = new Set<string>();
  const personIds: string[] = [];
  for (let index = 0; index < count; index += 1) {
    let person = samplePerson(rnd);
    let cnicNumber = sampleCnic(rnd);
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const clash =
        usedCnics.has(cnicNumber) ||
        usedPhones.has(person.contactNumber1) ||
        (await isTaken('cnicNumber', cnicNumber)) ||
        (await isTaken('contactNumber', person.contactNumber1));
      if (!clash) break;
      person = { ...samplePerson(rnd), name: person.name, parentName: person.parentName };
      cnicNumber = sampleCnic(rnd);
    }
    usedCnics.add(cnicNumber);
    usedPhones.add(person.contactNumber1);

    const age = rnd.between(18, 65);
    const birthYear = Number(ctx.today.slice(0, 4)) - age;
    const birthDate = karachiTime(`${birthYear}-${String(rnd.between(1, 12)).padStart(2, '0')}-${String(rnd.between(1, 28)).padStart(2, '0')}`, 0);
    // Ehad some time after turning 16, and before today.
    const ehadYearsAgo = rnd.between(0, Math.max(0, age - 16));
    const ehadDate = karachiTime(addCalendarDays(ctx.today, -(ehadYearsAgo * 365 + rnd.between(10, 360))), 0);
    const mehfil = mehfils.length && rnd.chance(0.4) ? rnd.pickOne(mehfils) : null;

    const created = (await createHrKarkun(
      {
        ...person,
        cnicNumber,
        birthDate,
        ehadDate,
        bloodGroup: rnd.chance(0.7) ? rnd.pickOne(BLOOD_GROUPS) : undefined,
        educationalQualification: rnd.pickOne(EDUCATION),
        meansOfEarning: rnd.pickOne(OCCUPATIONS),
        currentAddress: `House ${rnd.between(1, 900)}, Street ${rnd.between(1, 40)}, ${rnd.pickOne(AREAS)}, Multan`,
        cityLocationId: city._id,
        mehfilLocationId: mehfil?._id ?? null,
        ehadKarkun: rnd.chance(0.15) ? true : undefined,
      },
      user
    )) as { _id: string };
    personIds.push(created._id);
  }
  summary.add('Karkuns', personIds.length);
  await addSamplePersonPhotos(personIds, user, rnd, summary, 'Karkun photos');
}

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------

const PATTERNS: Array<readonly DayOfWeek[]> = [
  DAYS_OF_WEEK,
  ['Thu', 'Fri', 'Sat', 'Sun'],
  ['Mon', 'Tue', 'Wed', 'Thu'],
  ['Sat', 'Sun', 'Mon'],
  ['Tue', 'Thu', 'Sat'],
];

function availableDays(rnd: SampleRandom): DayOfWeek[] {
  if (rnd.chance(0.35)) return [...DAYS_OF_WEEK];
  if (rnd.chance(0.6)) return [...rnd.pickOne(PATTERNS)];
  return rnd.pickSome(DAYS_OF_WEEK, rnd.between(3, 5));
}

async function addTeams(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const duties = await loadMsDuties();
  if (!duties.length) {
    summary.message('No duties yet: generate Duties & shifts first, then Teams.');
    return;
  }
  const pool = await loadMultanKarkunIds();
  if (!pool.length) {
    summary.message('No karkuns of Multan yet: generate Karkuns first, then Teams.');
    return;
  }
  const teams = (await Teams.find({}, { fields: { members: 1 } }).fetchAsync()) as unknown as Array<{
    members?: Array<{ karkunId: string }>;
  }>;
  const onTeams = new Set(teams.flatMap(team => (team.members ?? []).map(member => member.karkunId)));
  const free = pool.filter(id => !onTeams.has(id));
  const order = shuffled(rnd, free.length >= 20 ? free : pool);
  let cursor = 0;
  const nextKarkun = () => {
    const id = order[cursor % order.length];
    cursor += 1;
    return id;
  };

  const teamStart = addCalendarDays(ctx.setupDay, 7);
  const createdAt = karachiTime(addCalendarDays(ctx.setupDay, 5), 11);
  let teamCount = 0;
  let memberCount = 0;
  let slots = 0;
  for (const duty of duties) {
    const shifts = (await DutyShifts.find({ dutyId: duty._id }, { sort: { name: 1 } }).fetchAsync()) as unknown as IdName[];
    const locations = (await DutyLocations.find({ dutyId: duty._id }, { sort: { name: 1 } }).fetchAsync()) as unknown as IdName[];
    for (const location of locations) {
      for (const shift of shifts) {
        slots += 1;
        const held = await DutyTeamAssignments.findOneAsync({
          dutyId: duty._id,
          locationId: location._id,
          shiftId: shift._id,
        });
        if (held) continue;
        const teamId = await createTeam(
          {
            name: `${duty.name} ${shift.name} - ${location.name}`,
            description: `Covers the ${shift.name.toLowerCase()} shift at ${location.name}.`,
            dutyId: duty._id,
            locationId: location._id,
            shiftId: shift._id,
          },
          user
        );
        const size = Math.min(order.length, rnd.between(4, 7));
        const members = new Set<string>();
        while (members.size < size) members.add(nextKarkun());
        for (const karkunId of members) {
          await addTeamMember(teamId, karkunId, availableDays(rnd));
        }
        const [coordinator] = [...members];
        await updateTeamMember(teamId, coordinator, { $set: { 'members.$.isCoordinator': true } });

        // On the shift for about six months, so duty history can be made.
        await backdateRecord(Teams, teamId, createdAt);
        await DutyTeamAssignments.rawCollection().updateOne(
          { teamId },
          { $set: { startDate: teamStart, createdAt, updatedAt: createdAt } }
        );
        teamCount += 1;
        memberCount += members.size;
      }
    }
  }
  if (!slots) summary.message('The duties have no locations or shifts yet: generate Duties & shifts first.');
  summary.add('Teams', teamCount).add('Team members', memberCount);
}

// ---------------------------------------------------------------------------
// Quality setup
// ---------------------------------------------------------------------------

async function addQualitySetup(ctx: Context) {
  const { user, summary } = ctx;
  const at = (days: number) => karachiTime(addCalendarDays(ctx.setupDay, days), 11);

  // Competencies
  const competencyIds = new Map<string, string>();
  let competencies = 0;
  for (const spec of COMPETENCIES) {
    const existing = (await KarkunCompetencies.findOneAsync({ name: nameMatch(spec.name) })) as
      | { _id: string; isActive?: boolean }
      | undefined;
    if (existing) {
      if (existing.isActive) competencyIds.set(spec.name, existing._id);
      continue;
    }
    const created = await createKarkunCompetency({ ...spec, isActive: true }, user);
    competencyIds.set(spec.name, created!._id);
    await backdateRecord(KarkunCompetencies, created!._id, at(1));
    await backdateAuditLogs(created!._id, at(1));
    competencies += 1;
  }
  summary.add('Competencies', competencies);

  // What each duty requires, for duties that require nothing yet.
  const duties = (await Duties.find(
    { isMehfilDuty: { $ne: true } },
    { fields: { name: 1, requirements: 1 } }
  ).fetchAsync()) as unknown as Array<IdName & { requirements?: unknown[] }>;
  let requirementDuties = 0;
  for (const duty of duties) {
    const wanted = DUTY_REQUIREMENTS[duty.name];
    if (!wanted || duty.requirements?.length) continue;
    const requirements = wanted
      .filter(([name]) => competencyIds.has(name))
      .map(([name, requiredLevel, isMandatory]) => ({
        competencyId: competencyIds.get(name)!,
        requiredLevel,
        isMandatory,
      }));
    if (!requirements.length) continue;
    await setDutyRequirements(duty._id, requirements, user);
    requirementDuties += 1;
  }
  if (!duties.length) {
    summary.message('No duties yet, so no duty requirements or duty induction templates were set: generate Duties & shifts first.');
  }
  summary.add('Duties with requirements', requirementDuties);

  // Training courses
  const courseIds = new Map<string, string>();
  let courses = 0;
  for (const spec of SAMPLE_COURSES) {
    const existing = (await KarkunTrainingCourses.findOneAsync({ title: nameMatch(spec.title) })) as
      | { _id: string }
      | undefined;
    if (existing) {
      courseIds.set(spec.title, existing._id);
      continue;
    }
    const links = spec.competencies
      .filter(([name]) => competencyIds.has(name))
      .map(([name, level]) => ({ competencyId: competencyIds.get(name)!, level }));
    const created = await createKarkunTrainingCourse(
      {
        title: spec.title,
        description: spec.description,
        competencies: links,
        durationHours: spec.durationHours,
        deliveryType: spec.deliveryType,
        isActive: true,
      },
      user
    );
    courseIds.set(spec.title, created!._id);
    await backdateRecord(KarkunTrainingCourses, created!._id, at(2));
    await backdateAuditLogs(created!._id, at(2));
    courses += 1;
  }
  summary.add('Training courses', courses);

  // Induction templates
  const dutyIdByName = new Map(duties.map(duty => [duty.name, duty._id]));
  const documentIdByNo = new Map(
    (
      (await KarkunDocuments.find(
        { documentNo: { $in: SAMPLE_DOCUMENTS.map(doc => doc.documentNo) } },
        { fields: { documentNo: 1 } }
      ).fetchAsync()) as unknown as Array<{ _id: string; documentNo: string }>
    ).map(doc => [doc.documentNo, doc._id])
  );
  const documentItem = (documentNo: string, title: string) =>
    documentIdByNo.has(documentNo) ? [{ title, documentId: documentIdByNo.get(documentNo)! }] : [];
  const courseItem = (courseTitle: string, title: string) =>
    courseIds.has(courseTitle) ? [{ title, courseId: courseIds.get(courseTitle)! }] : [];
  const templates = [
    {
      name: 'General Karkun Induction',
      dutyNames: [] as string[],
      items: [
        { title: 'Meet the duty coordinator' },
        ...documentItem('KD-COC-001', 'Read the Karkun Code of Conduct'),
        ...courseItem('Karkun Conduct Orientation', 'Attend the conduct orientation'),
        { title: 'Tour of the duty areas' },
        { title: 'Receive the duty card' },
      ],
    },
    {
      name: 'Security Induction',
      dutyNames: ['Security'],
      items: [
        { title: 'Meet the security coordinator' },
        ...documentItem('KD-COC-001', 'Read the Karkun Code of Conduct'),
        ...documentItem('KD-SOP-001', 'Read the Security Gate SOP'),
        ...courseItem('Security Screening Procedures', 'Attend security screening training'),
        { title: 'Shadow an experienced karkun for one shift' },
      ],
    },
    {
      name: 'Langar Induction',
      dutyNames: ['Langar', 'Water Service'],
      items: [
        { title: 'Kitchen and store tour' },
        ...documentItem('KD-COC-001', 'Read the Karkun Code of Conduct'),
        ...courseItem('Food Hygiene Essentials', 'Attend food hygiene training'),
        { title: 'Collect cap and apron' },
      ],
    },
  ];
  const activeTemplates = (await KarkunInductionTemplates.find({ isActive: true }).fetchAsync()) as unknown as Array<{
    name: string;
    dutyIds: string[];
  }>;
  let templateCount = 0;
  for (const template of templates) {
    if (await KarkunInductionTemplates.findOneAsync({ name: nameMatch(template.name) })) continue;
    const dutyIds = template.dutyNames.map(name => dutyIdByName.get(name)).filter(Boolean) as string[];
    if (template.dutyNames.length && !dutyIds.length) continue;
    const clash = dutyIds.length
      ? activeTemplates.some(other => other.dutyIds.some(id => dutyIds.includes(id)))
      : activeTemplates.some(other => !other.dutyIds.length);
    if (clash) continue;
    const created = await createKarkunInductionTemplate(
      { name: template.name, dutyIds, items: template.items, isActive: true },
      user
    );
    activeTemplates.push({ name: template.name, dutyIds });
    await backdateRecord(KarkunInductionTemplates, created!._id, at(3));
    await backdateAuditLogs(created!._id, at(3));
    templateCount += 1;
  }
  summary.add('Induction templates', templateCount);

  // Audit checklists
  const checklists = [
    {
      name: 'Duty Readiness Checklist',
      items: [
        { title: 'Mandatory competences held', autoCheck: KarkunAuditAutoCheck.MISSING_MANDATORY_COMPETENCE },
        { title: 'No expired competences', autoCheck: KarkunAuditAutoCheck.EXPIRED_COMPETENCE },
        { title: 'Documents acknowledged', autoCheck: KarkunAuditAutoCheck.DOCUMENT_NOT_ACKNOWLEDGED },
        { title: 'Inductions finished within 30 days', autoCheck: KarkunAuditAutoCheck.INDUCTION_OVERDUE },
        { title: 'Every covered shift has a coordinator', autoCheck: KarkunAuditAutoCheck.SHIFT_WITHOUT_COORDINATOR },
        { title: 'Every shift has a team', autoCheck: KarkunAuditAutoCheck.SHIFT_NOT_COVERED },
        { title: 'Karkuns wear their duty cards', guidance: 'Look at every karkun on the shift.' },
        { title: 'Duty point clean and in order' },
      ],
    },
    {
      name: 'Langar Hygiene Checklist',
      items: [
        { title: 'Karkuns wear caps and aprons' },
        { title: 'Cooked food is covered', guidance: 'Check every serving counter.' },
        { title: 'Hand washing station stocked with soap' },
        { title: 'Utensils washed and dried after use' },
        { title: 'Waste bins emptied and covered' },
      ],
    },
  ];
  let checklistCount = 0;
  for (const checklist of checklists) {
    if (await KarkunAuditChecklists.findOneAsync({ name: nameMatch(checklist.name) })) continue;
    const created = await createKarkunAuditChecklist({ ...checklist, isActive: true }, user);
    await backdateRecord(KarkunAuditChecklists, created!._id, at(3));
    await backdateAuditLogs(created!._id, at(3));
    checklistCount += 1;
  }
  summary.add('Audit checklists', checklistCount);
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

async function openRevision(documentId: string) {
  return (await KarkunDocumentRevisions.findOneAsync(
    {
      documentId,
      status: { $in: [KarkunDocumentRevisionStatus.DRAFT, KarkunDocumentRevisionStatus.SUBMITTED] },
    },
    { sort: { revisionNo: -1 } }
  )) as unknown as { _id: string; version: number } | undefined;
}

async function addDocuments(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const duties = await loadMsDuties();
  const dutyIdByName = new Map(duties.map(duty => [duty.name, duty._id]));
  const pool = await loadMultanKarkunIds();
  const day = (days: number, hour = 11) => karachiTime(addCalendarDays(ctx.setupDay, days), hour);

  const counts = { documents: 0, revisions: 0, assigned: 0 };
  for (const [index, spec] of SAMPLE_DOCUMENTS.entries()) {
    if (await KarkunDocuments.findOneAsync({ documentNo: nameMatch(spec.documentNo) })) continue;
    const base = 5 + index * 2;
    const createdAt = day(base, 10);
    const docUpdates: Date[] = [];
    const doc = await createKarkunDocument(
      {
        documentNo: spec.documentNo,
        title: spec.title,
        category: spec.category,
        description: spec.description,
        ownerPersonId: pool.length ? rnd.pickOne(pool) : null,
        reviewIntervalMonths: spec.reviewIntervalMonths,
      },
      user
    );
    const documentId = doc!._id;
    counts.documents += 1;

    /** Writes the open revision's text, and moves it as far as `to`. */
    const writeRevision = async (
      revisionNo: number,
      startDay: number,
      to: 'draft' | 'submitted' | 'approved' | 'returned' | 'withdrawn'
    ) => {
      const revision = (await openRevision(documentId))!;
      await saveKarkunDocumentRevisionContent(
        revision._id,
        revision.version,
        documentContent(spec, revisionNo),
        spec.urdu ?? null,
        user,
        !!spec.urdu
      );
      const written = day(startDay, 10);
      const times: Date[] = [written];
      const fields: Record<string, Date> = { englishUpdatedAt: written };
      if (spec.urdu) fields.urduUpdatedAt = written;
      if (to === 'withdrawn') {
        await withdrawKarkunDocumentRevision(revision._id, user);
        fields.withdrawnAt = day(startDay + 4, 15);
        times.push(fields.withdrawnAt);
      } else if (to !== 'draft') {
        await submitKarkunDocumentRevision(revision._id, user, revisionNo > 1 ? 'Updated after the yearly review.' : null);
        fields.submittedAt = day(startDay + 1, 12);
        times.push(fields.submittedAt);
        if (to === 'returned') {
          await returnKarkunDocumentRevision(
            revision._id,
            'Please add what to do when the parking areas are full.',
            user
          );
          fields.returnedAt = day(startDay + 3, 16);
          times.push(fields.returnedAt);
        }
        if (to === 'approved') {
          const effective = karachiTime(addCalendarDays(ctx.setupDay, startDay + 3), 0);
          await approveKarkunDocumentRevision(revision._id, effective, user);
          fields.approvedAt = day(startDay + 3, 14);
          times.push(fields.approvedAt);
          docUpdates.push(fields.approvedAt);
        }
      }
      await backdateRecord(KarkunDocumentRevisions, revision._id, day(startDay, 9), fields);
      await backdateAuditLogs(revision._id, day(startDay, 9), times);
      counts.revisions += 1;
      return revision._id;
    };

    /** Starts the next revision, from the current one's text. */
    const nextRevision = async () => {
      await createKarkunDocumentRevision(documentId, 'Yearly review.', user);
    };

    switch (spec.flow) {
      case 'approved':
        await writeRevision(1, base, 'approved');
        break;
      case 'superseded': {
        const first = await writeRevision(1, base, 'approved');
        await nextRevision();
        await writeRevision(2, base + 90, 'approved');
        await KarkunDocumentRevisions.rawCollection().updateOne(
          { _id: first },
          { $set: { supersededAt: day(base + 93, 14) } }
        );
        break;
      }
      case 'submitted':
        await writeRevision(1, base, 'approved');
        await nextRevision();
        await writeRevision(2, base + 140, 'submitted');
        break;
      case 'returned':
        await writeRevision(1, base, 'approved');
        await nextRevision();
        await writeRevision(2, base + 130, 'returned');
        break;
      case 'withdrawn':
        await writeRevision(1, base, 'approved');
        await nextRevision();
        await writeRevision(2, base + 110, 'withdrawn');
        break;
      case 'draft':
        await writeRevision(1, base + 150, 'draft');
        break;
      case 'obsolete':
        await writeRevision(1, base, 'approved');
        await markKarkunDocumentObsolete(documentId, user);
        docUpdates.push(day(base + 90, 12));
        break;
      default:
        break;
    }

    // Who the document applies to.
    if (spec.flow !== 'obsolete') {
      const dutyIds = (spec.dutyNames ?? [])
        .map(name => dutyIdByName.get(name))
        .filter(Boolean) as string[];
      let teamIds: string[] = [];
      if (spec.teamOf && dutyIdByName.has(spec.teamOf.duty)) {
        const shiftIds = (
          (await DutyShifts.find(
            { dutyId: dutyIdByName.get(spec.teamOf.duty), name: spec.teamOf.shift },
            { fields: { _id: 1 } }
          ).fetchAsync()) as Array<{ _id: string }>
        ).map(shift => shift._id);
        teamIds = (
          (await DutyTeamAssignments.find(
            { shiftId: { $in: shiftIds } },
            { fields: { teamId: 1 } }
          ).fetchAsync()) as unknown as Array<{ teamId: string }>
        ).map(row => row.teamId);
      }
      const personIds = spec.personCount && pool.length ? rnd.pickSome(pool, spec.personCount) : [];
      if (dutyIds.length || teamIds.length || personIds.length) {
        await setKarkunDocumentAssignments(documentId, { dutyIds, teamIds, personIds }, user);
        docUpdates.push(day(base + 5, 12));
        counts.assigned += 1;
      }
    }

    await backdateRecord(KarkunDocuments, documentId, createdAt);
    await backdateAuditLogs(documentId, createdAt, docUpdates.length ? docUpdates : [createdAt]);
  }
  if (!duties.length) {
    summary.message('No duties yet, so documents were not assigned to duties: generate Duties & shifts first.');
  }
  summary
    .add('Documents', counts.documents)
    .add('Document revisions', counts.revisions)
    .add('Documents assigned', counts.assigned);
}

// ---------------------------------------------------------------------------
// SOP rules
// ---------------------------------------------------------------------------

interface RuleSpec {
  documentNo: string;
  values: SopRuleValues;
  needs?: 'course';
  status: 'approved' | 'draft' | 'retired';
}

async function addSopRules(ctx: Context) {
  const { user, summary } = ctx;
  const approvedDocuments = (await KarkunDocuments.find(
    { status: KarkunDocumentStatus.ACTIVE, currentRevisionId: { $exists: true } },
    { fields: { documentNo: 1, category: 1 }, sort: { documentNo: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; documentNo: string; category: string }>;
  if (!approvedDocuments.length) {
    summary.message('No approved karkun documents yet: generate Documents first, then SOP rules.');
    return;
  }
  const fallback = approvedDocuments.find(doc => doc.category === KarkunDocumentCategory.SOP) ?? approvedDocuments[0];
  const documentFor = (documentNo: string) =>
    approvedDocuments.find(doc => doc.documentNo === documentNo) ?? fallback;
  const dutyIdByName = new Map((await loadMsDuties()).map(duty => [duty.name, duty._id]));
  const dutyIds = (...names: string[]) => names.map(name => dutyIdByName.get(name)).filter(Boolean) as string[];
  const foodCourse = (await KarkunTrainingCourses.findOneAsync({ title: 'Food Hygiene Essentials' })) as
    | { _id: string }
    | undefined;

  const specs: RuleSpec[] = [
    {
      documentNo: 'KD-SOP-001',
      status: 'approved',
      values: {
        title: 'Security karkuns hold their mandatory competences',
        clause: 'Only karkuns trained in screening and first aid stand at the gates.',
        kind: KarkunSopRuleKind.CHECK,
        checkType: KarkunSopCheckType.MISSING_COMPETENCES,
        params: { dutyIds: dutyIds('Security') },
      },
    },
    {
      documentNo: 'KD-SOP-001',
      status: 'approved',
      values: {
        title: 'Security karkuns have acknowledged the gate SOP',
        clause: 'Every karkun on security duty reads this SOP.',
        kind: KarkunSopRuleKind.CHECK,
        checkType: KarkunSopCheckType.UNACKNOWLEDGED_DOCUMENT,
        params: { dutyIds: dutyIds('Security') },
      },
    },
    {
      documentNo: 'KD-SOP-004',
      status: 'approved',
      values: {
        title: 'Cleaning karkuns keep chemical handling current',
        clause: 'Wear gloves when using cleaning chemicals.',
        kind: KarkunSopRuleKind.CHECK,
        checkType: KarkunSopCheckType.EXPIRED_COMPETENCES,
        params: { dutyIds: dutyIds('Cleaning') },
      },
    },
    {
      documentNo: 'KD-COC-001',
      status: 'approved',
      values: {
        title: 'Inductions finish within 30 days',
        clause: 'Coordinators go through this document with new karkuns.',
        kind: KarkunSopRuleKind.CHECK,
        checkType: KarkunSopCheckType.OVERDUE_INDUCTIONS,
        params: {},
      },
    },
    {
      documentNo: 'KD-COC-001',
      status: 'approved',
      values: {
        title: 'NCRs are closed within 30 days',
        clause: 'Report any problem to the coordinator straight away.',
        kind: KarkunSopRuleKind.CHECK,
        checkType: KarkunSopCheckType.NCR_CLOSURE_TIME,
        params: { days: 30 },
      },
    },
    {
      documentNo: 'KD-COC-001',
      status: 'retired',
      values: {
        title: 'Critical NCRs are closed within 7 days',
        kind: KarkunSopRuleKind.CHECK,
        checkType: KarkunSopCheckType.NCR_CLOSURE_TIME,
        params: { days: 7, severity: 'critical' },
      },
    },
    {
      documentNo: 'KD-SOP-002',
      status: 'draft',
      needs: 'course',
      values: {
        title: 'Langar karkuns refresh food hygiene training every year',
        clause: 'Wash hands before starting and after every break.',
        kind: KarkunSopRuleKind.CHECK,
        checkType: KarkunSopCheckType.TRAINING_REFRESHER,
        params: { courseId: foodCourse?._id, months: 12, dutyIds: dutyIds('Langar') },
      },
    },
  ];

  const at = karachiTime(addCalendarDays(ctx.setupDay, 60), 11);
  const approvedAt = karachiTime(addCalendarDays(ctx.setupDay, 62), 12);
  let created = 0;
  let approved = 0;
  for (const spec of specs) {
    if (spec.needs === 'course' && !foodCourse) continue;
    const document = documentFor(spec.documentNo);
    if (await KarkunSopRules.findOneAsync({ documentId: document._id, title: spec.values.title })) continue;
    const [rule] = (await createSopRules(document._id, [spec.values], false, user)) as unknown as Array<{
      _id: string;
      version: number;
    }>;
    created += 1;
    const times: Date[] = [];
    if (spec.status !== 'draft') {
      if (spec.status === 'approved') {
        await approveSopRule(rule._id, rule.version, user);
        approved += 1;
      } else {
        await retireSopRule(rule._id, rule.version, user);
      }
      times.push(approvedAt);
    }
    const stamps: Record<string, Date> = {};
    if (spec.status === KarkunSopRuleStatus.APPROVED) stamps.approvedAt = approvedAt;
    if (spec.status === KarkunSopRuleStatus.RETIRED) stamps.retiredAt = approvedAt;
    await backdateRecord(KarkunSopRules, rule._id, at, stamps);
    await backdateAuditLogs(rule._id, at, times);
  }
  summary.add('SOP rules', created).add('SOP rules approved', approved);
  if (!foodCourse) {
    summary.message('The training refresher rule needs the Food Hygiene Essentials course: generate Quality setup first.');
  }
}
