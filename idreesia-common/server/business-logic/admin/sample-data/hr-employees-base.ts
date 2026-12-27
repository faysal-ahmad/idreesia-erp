import { addMonths } from 'date-fns';

import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization/org-location-types';
import { ExitReason } from 'meteor/idreesia-common/constants/hr/employment';
import {
  BenefitPayment,
  BonusBasis,
  RASHAN_MADAD_BENEFIT_NAME,
} from 'meteor/idreesia-common/constants/hr/payments';
import {
  AppraisalType,
  AuditAutoCheck,
  CompetencyCategory,
  HrDocumentCategory,
  TrainingDeliveryType,
} from 'meteor/idreesia-common/constants/hr/qms';
import { SopRuleKind, SopRuleStatus } from 'meteor/idreesia-common/constants/hr/sop-rules';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  AppraisalTemplates,
  AuditChecklists,
  BenefitTypes,
  BonusTypes,
  Competencies,
  EmploymentEvents,
  HrDocumentRevisions,
  HrDocuments,
  InductionTemplates,
  Inductions,
  Jobs,
  LeaveTypes,
  SopRules,
  TrainingCourses,
} from 'meteor/idreesia-common/server/collections/hr';

import { findMultanCityLocation } from '../../common/people/picker-people';
import {
  createAppraisalTemplate,
  seedProbationReviewTemplate,
  updateAppraisalTemplate,
} from '../../hr-employees/appraisals';
import { createAuditChecklist } from '../../hr-employees/audits';
import { createBenefitType } from '../../hr-employees/benefit-types';
import { createBonusType } from '../../hr-employees/bonuses';
import { createCompetency, setJobRequirements } from '../../hr-employees/competencies';
import {
  approveHrDocumentRevision,
  createHrDocument,
  createHrDocumentRevision,
  markHrDocumentObsolete,
  returnHrDocumentRevision,
  saveHrDocumentRevisionContent,
  setHrDocumentAssignments,
  submitHrDocumentRevision,
  withdrawHrDocumentRevision,
} from '../../hr-employees/documents';
import { setEmployeeInfo } from '../../hr-employees/employee-info';
import {
  changeEmployeeJob,
  confirmEmployee,
  exitEmployee,
  hireEmployee,
} from '../../hr-employees/employment-lifecycle';
import { createInductionTemplate } from '../../hr-employees/inductions';
import { createJob } from '../../hr-employees/jobs';
import { createLeaveType } from '../../hr-employees/leaves';
import { createTrainingCourse } from '../../hr-employees/training';
import { approveSopRule, createSopRules, retireSopRule } from '../../hr-employees-ai/sop-rules';
import { createHrKarkun } from '../../hr-karkuns/hr-karkun-mutations';
import {
  addCalendarDays,
  assertSampleDataAllowed,
  backdateAuditLogs,
  backdateRecord,
  createSampleRandom,
  daysBetween,
  karachiTime,
  sampleCnic,
  samplePerson,
  SampleDataSummary,
  todayInKarachi,
  type BaseInput,
  type SampleDataResult,
  type SampleDataUser,
  type SampleRandom,
} from './common';
import { addSamplePersonPhotos } from './sample-images';

/*
 * HR - Employees base data: jobs and setup lists, employees (new karkuns of
 * Multan hired through the employment lifecycle), the quality setup,
 * documents and SOP rules. Everything goes through the module's own business
 * logic; afterwards the records' stamps are moved back to when they would
 * have been made. Setup records that already exist (by name) are left alone.
 */

export const HR_EMPLOYEES_BASE_OPTIONS = [
  'SETUP',
  'EMPLOYEES',
  'QUALITY_SETUP',
  'DOCUMENTS',
  'SOP_RULES',
] as const;
export type HrEmployeesBaseOption = (typeof HR_EMPLOYEES_BASE_OPTIONS)[number];

export interface HrEmployeesBaseInput extends BaseInput<HrEmployeesBaseOption> {
  employeeCount?: number | null;
}

const DEFAULT_EMPLOYEE_COUNT = 40;
const MAX_EMPLOYEE_COUNT = 200;

/** Collects what failed, so one bad record doesn't stop the run. */
class Run {
  readonly summary = new SampleDataSummary();

  private failures = new Map<string, { count: number; first: string }>();

  constructor(
    readonly user: SampleDataUser,
    readonly rnd: SampleRandom,
    readonly today: string
  ) {}

  async attempt<T>(label: string, fn: () => Promise<T>): Promise<T | null> {
    try {
      return await fn();
    } catch (error) {
      const failure = this.failures.get(label) ?? {
        count: 0,
        first: (error as Error).message,
      };
      failure.count += 1;
      this.failures.set(label, failure);
      return null;
    }
  }

  result(): SampleDataResult {
    this.failures.forEach(({ count, first }, label) => {
      this.summary.message(`${label}: ${count} could not be made (${first})`);
    });
    return this.summary.result();
  }
}

/** Moves a record's stamps and its audit log entries to `at`. */
async function backdate(
  collection: Parameters<typeof backdateRecord>[0],
  _id: string,
  at: Date,
  updates: Date[] = []
) {
  await backdateRecord(collection, _id, at);
  await backdateAuditLogs(_id, at, updates);
}

const idOf = (value: unknown): string | null => {
  if (!value) return null;
  if (typeof value === 'string') return value;
  return (value as { _id?: string })._id ?? null;
};

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** When the organisation's setup "was made": a little before the first hire. */
const setupDate = (today: string) => karachiTime(addCalendarDays(today, -3 * 365 - 30), 10);

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const JOBS = [
  { name: 'Cook', urduName: 'باورچی', startTime: '06:00', endTime: '14:00' },
  { name: 'Assistant Cook', urduName: 'نائب باورچی', startTime: '06:00', endTime: '14:00' },
  { name: 'Driver', urduName: 'ڈرائیور', startTime: '08:00', endTime: '17:00' },
  { name: 'Security Guard', urduName: 'سیکیورٹی گارڈ', startTime: '20:00', endTime: '08:00' },
  { name: 'Electrician', urduName: 'الیکٹریشن', startTime: '09:00', endTime: '17:00' },
  { name: 'Plumber', urduName: 'پلمبر', startTime: '09:00', endTime: '17:00' },
  { name: 'Cleaner', urduName: 'صفائی کرنے والا', startTime: '07:00', endTime: '15:00' },
  { name: 'Store Keeper', urduName: 'سٹور کیپر', startTime: '09:00', endTime: '17:00' },
  { name: 'Office Assistant', urduName: 'دفتری معاون', startTime: '09:00', endTime: '17:00' },
  { name: 'Gardener', urduName: 'مالی', startTime: '07:00', endTime: '15:00' },
];

const LEAVE_TYPES = [
  { name: 'Casual Leave', annualEntitlementDays: 10, isPaid: true, allowCarryForward: false },
  { name: 'Sick Leave', annualEntitlementDays: 8, isPaid: true, allowCarryForward: false },
  {
    name: 'Annual Leave',
    annualEntitlementDays: 14,
    isPaid: true,
    allowCarryForward: true,
    maxCarryForwardDays: 7,
  },
  { name: 'Unpaid Leave', annualEntitlementDays: 30, isPaid: false, allowCarryForward: false },
];

const BONUS_TYPES = [
  { name: 'Eid Bonus', defaultBasis: BonusBasis.SALARY_MULTIPLE, defaultValue: 0.5 },
  { name: 'Performance Bonus', defaultBasis: BonusBasis.FIXED, defaultValue: 5000 },
  { name: 'Ramadan Bonus', defaultBasis: BonusBasis.FIXED, defaultValue: 3000 },
];

const BENEFIT_TYPES = [
  { name: RASHAN_MADAD_BENEFIT_NAME, payment: BenefitPayment.WITH_SALARY },
  { name: 'Transport Allowance', payment: BenefitPayment.WITH_SALARY },
  { name: 'Medical Allowance', payment: BenefitPayment.SEPARATE },
];

async function addSetup(run: Run) {
  const at = setupDate(run.today);
  let jobs = 0;
  for (const job of JOBS) {
    if (await Jobs.findOneAsync({ name: job.name })) continue;
    const created = await run.attempt('Jobs', () =>
      createJob({ ...job, description: `${job.name} (sample data)` }, run.user)
    );
    if (created) {
      await backdateRecord(Jobs, created._id as string, at);
      jobs += 1;
    }
  }
  run.summary.add('Jobs', jobs);

  let leaveTypes = 0;
  for (const type of LEAVE_TYPES) {
    if (await LeaveTypes.findOneAsync({ name: type.name })) continue;
    const created = await run.attempt('Leave types', () =>
      createLeaveType({ ...type, isActive: true }, run.user)
    );
    if (created) {
      await backdate(LeaveTypes, created._id as string, at);
      leaveTypes += 1;
    }
  }
  run.summary.add('Leave types', leaveTypes);

  let bonusTypes = 0;
  for (const type of BONUS_TYPES) {
    if (await BonusTypes.findOneAsync({ name: type.name })) continue;
    const created = await run.attempt('Bonus types', () =>
      createBonusType({ ...type, isActive: true }, run.user)
    );
    if (created) {
      await backdate(BonusTypes, created._id, at);
      bonusTypes += 1;
    }
  }
  run.summary.add('Bonus types', bonusTypes);

  let benefitTypes = 0;
  for (const type of BENEFIT_TYPES) {
    if (await BenefitTypes.findOneAsync({ name: type.name })) continue;
    const created = await run.attempt('Benefit types', () =>
      createBenefitType({ ...type, isActive: true }, run.user)
    );
    if (created) {
      await backdate(BenefitTypes, created._id, at);
      benefitTypes += 1;
    }
  }
  run.summary.add('Benefit types', benefitTypes);
}

// ---------------------------------------------------------------------------
// Employees
// ---------------------------------------------------------------------------

/** A new karkun of Multan, made the way HR - Karkuns makes one. */
async function createSampleKarkun(run: Run, mehfilIds: string[]) {
  const { rnd } = run;
  for (let tries = 0; tries < 5; tries += 1) {
    const person = samplePerson(rnd);
    try {
      const ehadYear = rnd.between(1995, 2020);
      const created = await createHrKarkun(
        {
          ...person,
          cnicNumber: sampleCnic(rnd),
          ehadDate: new Date(`${ehadYear}-0${rnd.between(1, 9)}-1${rnd.between(0, 9)}T00:00:00+05:00`),
          mehfilLocationId: mehfilIds.length && rnd.chance(0.3) ? rnd.pickOne(mehfilIds) : undefined,
        },
        run.user
      );
      return idOf(created);
    } catch (error) {
      // A generated CNIC or phone number may already be taken: try another.
      const code = (error as { extensions?: { code?: string } }).extensions?.code;
      const message = (error as Error).message ?? '';
      if (tries === 4 || !(code === 'CONFLICT' || /already|in use/i.test(message))) throw error;
    }
  }
  return null;
}

/** The working days of an employee: every day for most, six days for some. */
function sampleWorkingDays(rnd: SampleRandom) {
  if (rnd.chance(0.7)) return undefined;
  const offDay = rnd.pickOne(['Fri', 'Sun', 'Tue']);
  return ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].filter(day => day !== offDay);
}

interface Hired {
  personId: string;
  startDate: string;
}

async function addEmployees(run: Run, requested: number) {
  const { rnd, user, today } = run;
  const jobs = (await Jobs.find({}, { sort: { name: 1 } }).fetchAsync()) as Array<{
    _id: string;
    name: string;
  }>;
  if (!jobs.length) {
    run.summary.message('Employees were not added: there are no jobs. Generate Setup first.');
    return;
  }
  const multan = await findMultanCityLocation();
  if (!multan) {
    run.summary.message(
      'Employees were not added: Multan is not configured as a city, so no karkuns can be made.'
    );
    return;
  }
  const mehfilIds = (
    (await OrgLocations.find(
      { type: OrgLocationTypes.MEHFIL, parentId: multan._id },
      { fields: { _id: 1 } }
    ).fetchAsync()) as Array<{ _id: string }>
  ).map(mehfil => mehfil._id);
  const benefitTypes = (await BenefitTypes.find({ isActive: true }).fetchAsync()) as Array<{
    _id: string;
    name: string;
  }>;

  const hired: Hired[] = [];
  const karkunIds: string[] = [];
  let onProbation = 0;
  let confirmed = 0;

  // Oldest first, so the earliest hires can be the supervisors.
  const offsets = Array.from({ length: requested }, (_, index) =>
    // About a fifth joined in the last three months; the rest over three years.
    index >= requested - Math.ceil(requested / 5) ? rnd.between(5, 85) : rnd.between(90, 3 * 365)
  ).sort((a, b) => b - a);

  for (const offset of offsets) {
    const personId = await run.attempt('Karkuns', () => createSampleKarkun(run, mehfilIds));
    if (!personId) continue;
    karkunIds.push(personId);
    const startDate = addCalendarDays(today, -offset);
    const start = karachiTime(startDate, 0);
    const probation = rnd.chance(0.85);
    const probationEnd = addMonths(start, 3);
    const benefits = benefitTypes
      .filter(type => (type.name === RASHAN_MADAD_BENEFIT_NAME ? rnd.chance(0.6) : rnd.chance(0.2)))
      .map(type => ({ benefitTypeId: type._id, amount: rnd.between(4, 12) * 500 }));
    const person = await run.attempt('Employees hired', () =>
      hireEmployee(
        {
          personId,
          jobId: rnd.pickOne(jobs)._id,
          startDate: start,
          onProbation: probation,
          probationEndDate: probation ? probationEnd : null,
          salary: rnd.between(50, 180) * 500,
          benefits,
          remarks: 'Sample data',
        },
        user
      )
    );
    if (!person) continue;
    hired.push({ personId, startDate });
    await backdateRecord(People, personId, karachiTime(addCalendarDays(startDate, -7), 11));

    // Probation ended: most are confirmed, a few are left overdue.
    if (probation && probationEnd < karachiTime(today, 0) && rnd.chance(0.9)) {
      const done = await run.attempt('Employees confirmed', () =>
        confirmEmployee({ personId, confirmationDate: probationEnd, remarks: 'Probation completed' }, user)
      );
      if (done) confirmed += 1;
      else onProbation += 1;
    } else if (probation) {
      onProbation += 1;
    } else {
      confirmed += 1;
    }
  }
  run.summary.add('Karkuns added', karkunIds.length);
  await addSamplePersonPhotos(karkunIds, user, rnd, run.summary, 'Employee photos');
  run.summary.add('Employees hired', hired.length);
  run.summary.add('Employees on probation', onProbation);
  run.summary.add('Employees confirmed', confirmed);

  // Reporting lines and working days. The earliest hires are the supervisors.
  const supervisors = hired.slice(0, Math.max(1, Math.min(4, Math.floor(hired.length / 8))));
  let infoSet = 0;
  for (const employee of hired) {
    const others = supervisors.filter(item => item.personId !== employee.personId);
    const workingDays = sampleWorkingDays(rnd);
    const done = await run.attempt('Employee info', () =>
      setEmployeeInfo(
        {
          _id: employee.personId,
          ...(others.length ? { reportsToPersonId: rnd.pickOne(others).personId } : {}),
          ...(workingDays ? { workingDays } : {}),
          bankAccountDetails: rnd.chance(0.6)
            ? `Meezan Bank ${rnd.between(1000, 9999)}-${rnd.between(1000000, 9999999)}`
            : undefined,
        },
        user
      )
    );
    if (done) infoSet += 1;
  }
  run.summary.add('Reporting lines and working days set', infoSet);

  // A few job changes, among those employed for more than 200 days.
  const longServing = hired.filter(item => daysBetween(item.startDate, today) > 200);
  const changers = rnd.pickSome(longServing, Math.max(1, Math.round(hired.length / 10)));
  let jobChanges = 0;
  for (const employee of changers) {
    const current = await People.findOneAsync(employee.personId);
    const otherJobs = jobs.filter(job => job._id !== current?.employeeData?.jobId);
    if (!otherJobs.length) continue;
    const days = daysBetween(employee.startDate, today);
    const effectiveDate = addCalendarDays(employee.startDate, rnd.between(120, days - 30));
    const done = await run.attempt('Job changes', () =>
      changeEmployeeJob(
        {
          personId: employee.personId,
          jobId: rnd.pickOne(otherJobs)._id,
          effectiveDate: karachiTime(effectiveDate, 0),
          remarks: 'Moved to fill a vacancy',
        },
        user
      )
    );
    if (done) jobChanges += 1;
  }
  run.summary.add('Job changes', jobChanges);

  // Two or three exits, of people who joined more than a year ago.
  const exitCount = hired.length >= 16 ? rnd.between(2, 3) : Math.min(hired.length >= 6 ? 1 : 0, 1);
  const leavers = rnd.pickSome(
    longServing.filter(item => daysBetween(item.startDate, today) > 365 && !supervisors.includes(item)),
    exitCount
  );
  let exits = 0;
  for (const employee of leavers) {
    const endDate = addCalendarDays(today, -rnd.between(30, 300));
    const done = await run.attempt('Exits', () =>
      exitEmployee(
        {
          personId: employee.personId,
          endDate: karachiTime(endDate, 0),
          exitReason: rnd.pickOne([ExitReason.RESIGNED, ExitReason.TERMINATED, ExitReason.RETIRED]),
          remarks: 'Sample data',
        },
        user
      )
    );
    if (done) exits += 1;
  }
  run.summary.add('Employees exited', exits);

  // Each event and induction dated by its business date; audit log entries too.
  for (const employee of hired) {
    const events = (await EmploymentEvents.find(
      { personId: employee.personId },
      { sort: { createdAt: 1 } }
    ).fetchAsync()) as Array<{ _id: string; effectiveDate: Date }>;
    for (const event of events) {
      await backdateRecord(EmploymentEvents, event._id, event.effectiveDate);
    }
    const createdAt = karachiTime(addCalendarDays(employee.startDate, -7), 11);
    await backdateAuditLogs(
      employee.personId,
      createdAt,
      events.map(event => event.effectiveDate)
    );
    const inductions = (await Inductions.find({ personId: employee.personId }).fetchAsync()) as Array<{
      _id: string;
      startedOn: Date;
    }>;
    for (const induction of inductions) {
      await backdate(Inductions, induction._id, induction.startedOn);
    }
  }
}

// ---------------------------------------------------------------------------
// Quality setup
// ---------------------------------------------------------------------------

const COMPETENCIES = [
  { name: 'Food Hygiene', category: CompetencyCategory.CERTIFICATION, validityMonths: 12 },
  { name: 'First Aid', category: CompetencyCategory.CERTIFICATION, validityMonths: 24 },
  { name: 'Fire Safety', category: CompetencyCategory.TRAINING, validityMonths: 12 },
  { name: 'Driving Licence (LTV)', category: CompetencyCategory.QUALIFICATION, validityMonths: 60 },
  { name: 'Electrical Wiring', category: CompetencyCategory.SKILL, validityMonths: null },
  { name: 'Inventory Handling', category: CompetencyCategory.SKILL, validityMonths: null },
  { name: 'Customer Courtesy', category: CompetencyCategory.BEHAVIOUR, validityMonths: null },
  { name: 'Computer Literacy', category: CompetencyCategory.SKILL, validityMonths: null },
];

/** What each sample job requires, by competency name. */
const JOB_REQUIREMENTS: Record<string, Array<[string, number, boolean]>> = {
  Cook: [['Food Hygiene', 3, true], ['Fire Safety', 2, true], ['First Aid', 1, false]],
  'Assistant Cook': [['Food Hygiene', 2, true], ['Fire Safety', 1, false]],
  Driver: [['Driving Licence (LTV)', 3, true], ['First Aid', 2, false]],
  'Security Guard': [['Fire Safety', 3, true], ['First Aid', 2, true], ['Customer Courtesy', 2, false]],
  Electrician: [['Electrical Wiring', 3, true], ['Fire Safety', 2, true]],
  'Store Keeper': [['Inventory Handling', 3, true], ['Computer Literacy', 2, false]],
  'Office Assistant': [['Computer Literacy', 3, true], ['Customer Courtesy', 2, false]],
  Cleaner: [['Food Hygiene', 1, false]],
};

const COURSES = [
  { title: 'Food Hygiene Basics', competencies: [['Food Hygiene', 2]], durationHours: 6 },
  { title: 'First Aid Certification', competencies: [['First Aid', 2]], durationHours: 8 },
  { title: 'Fire Safety Drill', competencies: [['Fire Safety', 2]], durationHours: 3 },
  { title: 'Defensive Driving', competencies: [['Driving Licence (LTV)', 3]], durationHours: 10 },
  { title: 'Stock Control with the ERP', competencies: [['Inventory Handling', 2], ['Computer Literacy', 2]], durationHours: 5 },
] as const;

async function addQualitySetup(run: Run) {
  const { user } = run;
  const at = setupDate(run.today);

  let competencies = 0;
  for (const competency of COMPETENCIES) {
    const existing = await Competencies.findOneAsync({
      name: { $regex: `^${escapeRegExp(competency.name)}$`, $options: 'i' },
    });
    if (existing) continue;
    const created = await run.attempt('Competencies', () =>
      createCompetency(
        { ...competency, description: `${competency.name} (sample data)`, isActive: true },
        user
      )
    );
    if (created) {
      await backdate(Competencies, created._id, at);
      competencies += 1;
    }
  }
  run.summary.add('Competencies', competencies);

  const allCompetencies = (await Competencies.find({ isActive: true }).fetchAsync()) as Array<{
    _id: string;
    name: string;
  }>;
  const competencyId = (name: string) =>
    allCompetencies.find(item => item.name.toLowerCase() === name.toLowerCase())?._id;

  // Requirements for the sample jobs that have none yet.
  let requirements = 0;
  for (const [jobName, list] of Object.entries(JOB_REQUIREMENTS)) {
    const job = (await Jobs.findOneAsync({ name: jobName })) as
      | { _id: string; requirements?: unknown[] }
      | undefined;
    if (!job || job.requirements?.length) continue;
    const links = list
      .map(([name, requiredLevel, isMandatory]) => ({
        competencyId: competencyId(name) as string,
        requiredLevel,
        isMandatory,
      }))
      .filter(link => link.competencyId);
    if (!links.length) continue;
    const done = await run.attempt('Job requirements', () =>
      setJobRequirements(job._id, links, `Duties of a ${jobName.toLowerCase()}.`, user)
    );
    if (done) requirements += 1;
  }
  run.summary.add('Jobs with requirements', requirements);

  let courses = 0;
  for (const [courseIndex, course] of COURSES.entries()) {
    if (await TrainingCourses.findOneAsync({ title: course.title })) continue;
    const links = course.competencies
      .map(([name, level]) => ({ competencyId: competencyId(name) as string, level }))
      .filter(link => link.competencyId);
    const created = await run.attempt('Training courses', () =>
      createTrainingCourse(
        {
          title: course.title,
          description: `${course.title} (sample data)`,
          competencies: links,
          durationHours: course.durationHours,
          deliveryType: courseIndex % 2 ? TrainingDeliveryType.EXTERNAL : TrainingDeliveryType.INTERNAL,
          isActive: true,
        },
        user
      )
    );
    if (created) {
      await backdate(TrainingCourses, created._id, at);
      courses += 1;
    }
  }
  run.summary.add('Training courses', courses);

  // Induction templates: a default one and one for the kitchen jobs, unless
  // there already are active ones.
  const anyCourse = (await TrainingCourses.findOneAsync({ isActive: true })) as
    | { _id: string; title: string }
    | undefined;
  const conductDoc = (await HrDocuments.findOneAsync({
    category: HrDocumentCategory.CODE_OF_CONDUCT,
    currentRevisionId: { $exists: true },
  })) as { _id: string; title: string } | undefined;
  const activeTemplates = (await InductionTemplates.find({ isActive: true }).fetchAsync()) as Array<{
    jobIds: string[];
  }>;
  let templates = 0;
  const baseItems = [
    { title: 'Meet the supervisor and team' },
    { title: 'Tour of the premises and emergency exits' },
    { title: 'Collect uniform and ID card' },
    ...(conductDoc ? [{ title: `Read ${conductDoc.title}`, documentId: conductDoc._id }] : []),
  ];
  if (!activeTemplates.some(template => !template.jobIds.length)) {
    const created = await run.attempt('Induction templates', () =>
      createInductionTemplate(
        { name: 'General induction', jobIds: [], items: baseItems, isActive: true },
        user
      )
    );
    if (created) {
      await backdate(InductionTemplates, created._id, at);
      templates += 1;
    }
  }
  const kitchenJobs = (await Jobs.find({ name: { $in: ['Cook', 'Assistant Cook'] } }).fetchAsync()) as Array<{
    _id: string;
  }>;
  const kitchenJobIds = kitchenJobs
    .map(job => job._id)
    .filter(jobId => !activeTemplates.some(template => template.jobIds.includes(jobId)));
  if (kitchenJobIds.length) {
    const course = (await TrainingCourses.findOneAsync({ title: 'Food Hygiene Basics' })) ?? anyCourse;
    const created = await run.attempt('Induction templates', () =>
      createInductionTemplate(
        {
          name: 'Kitchen induction',
          jobIds: kitchenJobIds,
          items: [
            ...baseItems,
            { title: 'Kitchen safety walkthrough' },
            ...(course ? [{ title: `Attend ${course.title}`, courseId: course._id }] : []),
          ],
          isActive: true,
        },
        user
      )
    );
    if (created) {
      await backdate(InductionTemplates, created._id, at);
      templates += 1;
    }
  }
  run.summary.add('Induction templates', templates);

  // Appraisal templates: the probation review (made active) and an annual one.
  let appraisalTemplates = 0;
  if (await seedProbationReviewTemplate()) appraisalTemplates += 1;
  const probation = await AppraisalTemplates.findOneAsync({ name: 'Probation review' });
  if (probation && !probation.isActive) {
    await run.attempt('Appraisal templates', () =>
      updateAppraisalTemplate(
        probation._id,
        {
          name: probation.name,
          type: probation.type,
          ratingLabels: probation.ratingLabels,
          criteria: probation.criteria,
          isActive: true,
        },
        user
      )
    );
  }
  if (!(await AppraisalTemplates.findOneAsync({ name: 'Annual appraisal' }))) {
    const created = await run.attempt('Appraisal templates', () =>
      createAppraisalTemplate(
        {
          name: 'Annual appraisal',
          type: AppraisalType.ANNUAL,
          criteria: [
            { title: 'Quality of work', weight: 30 },
            { title: 'Reliability and attendance', weight: 20 },
            { title: 'Job knowledge', weight: 20 },
            { title: 'Teamwork', weight: 15 },
            { title: 'Conduct', weight: 15 },
          ],
          isActive: true,
        },
        user
      )
    );
    if (created) appraisalTemplates += 1;
  }
  run.summary.add('Appraisal templates', appraisalTemplates);

  let checklists = 0;
  const CHECKLISTS = [
    {
      name: 'Quarterly HR compliance audit',
      items: [
        { title: 'Mandatory competences held', autoCheck: AuditAutoCheck.MANDATORY_COMPETENCE_MISSING },
        { title: 'No expired competences', autoCheck: AuditAutoCheck.COMPETENCE_EXPIRED },
        { title: 'Documents acknowledged', autoCheck: AuditAutoCheck.DOCUMENT_UNACKNOWLEDGED },
        { title: 'Inductions completed on time', autoCheck: AuditAutoCheck.INDUCTION_OPEN },
        { title: 'Probation appraisals done', autoCheck: AuditAutoCheck.APPRAISAL_OVERDUE },
        { title: 'Personal files complete', guidance: 'Check CNIC copy and joining form on file.' },
      ],
    },
    {
      name: 'Kitchen hygiene audit',
      items: [
        { title: 'Uniforms and hair covers worn' },
        { title: 'Food stored at the right temperature' },
        { title: 'Cleaning log kept up to date' },
        { title: 'First aid box stocked' },
      ],
    },
  ];
  for (const checklist of CHECKLISTS) {
    if (await AuditChecklists.findOneAsync({ name: checklist.name })) continue;
    const created = await run.attempt('Audit checklists', () =>
      createAuditChecklist({ ...checklist, isActive: true }, user)
    );
    if (created) {
      await backdate(AuditChecklists, created._id, at);
      checklists += 1;
    }
  }
  run.summary.add('Audit checklists', checklists);
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

type DocumentPlan =
  | 'approved'
  | 'superseded'
  | 'submitted'
  | 'returned'
  | 'draft'
  | 'withdrawn'
  | 'obsolete';

const DOCUMENTS: Array<{
  documentNo: string;
  title: string;
  category: string;
  plan: DocumentPlan;
  jobs: string[] | 'all';
}> = [
  { documentNo: 'HR-COC-001', title: 'Code of Conduct', category: HrDocumentCategory.CODE_OF_CONDUCT, plan: 'superseded', jobs: 'all' },
  { documentNo: 'HR-SOP-101', title: 'Kitchen Hygiene SOP', category: HrDocumentCategory.SOP, plan: 'approved', jobs: ['Cook', 'Assistant Cook', 'Cleaner'] },
  { documentNo: 'HR-SOP-102', title: 'Vehicle Use SOP', category: HrDocumentCategory.SOP, plan: 'submitted', jobs: ['Driver'] },
  { documentNo: 'HR-POL-201', title: 'Leave Policy', category: HrDocumentCategory.POLICY, plan: 'approved', jobs: 'all' },
  { documentNo: 'HR-POL-202', title: 'Overtime Policy', category: HrDocumentCategory.POLICY, plan: 'returned', jobs: [] },
  { documentNo: 'HR-SOP-103', title: 'Night Security SOP', category: HrDocumentCategory.SOP, plan: 'withdrawn', jobs: ['Security Guard'] },
  { documentNo: 'HR-JD-301', title: 'Store Keeper Job Description', category: HrDocumentCategory.JOB_DESCRIPTION, plan: 'draft', jobs: [] },
  { documentNo: 'HR-FRM-401', title: 'Old Leave Application Form', category: HrDocumentCategory.FORM, plan: 'obsolete', jobs: [] },
];

const documentText = (title: string, revisionNo: number) =>
  [
    `# ${title}`,
    '',
    `Revision ${revisionNo}. This is sample text for staging.`,
    '',
    '## Purpose',
    '',
    `This document sets out how staff follow the ${title.toLowerCase()}.`,
    '',
    '## Rules',
    '',
    '1. Read this document and acknowledge it.',
    '2. Ask your supervisor when anything is unclear.',
    '3. Report any breach to HR.',
  ].join('\n');

async function addDocuments(run: Run) {
  const { user, rnd, today } = run;
  const allJobs = (await Jobs.find({}).fetchAsync()) as Array<{ _id: string; name: string }>;
  const employees = (await People.find(
    { isEmployee: true, deletedAt: { $exists: false } },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const created = { documents: 0, revisions: 0, assignments: 0 };

  const draftRevision = async (documentId: string) =>
    HrDocumentRevisions.findOneAsync(
      { documentId, status: 'draft' },
      { sort: { revisionNo: -1 } }
    ) as Promise<{ _id: string; version: number; revisionNo: number } | undefined>;

  const writeAndSubmit = async (documentId: string, title: string) => {
    const revision = await draftRevision(documentId);
    if (!revision) throw new Error('No draft revision.');
    await saveHrDocumentRevisionContent(
      revision._id,
      revision.version,
      documentText(title, revision.revisionNo),
      null,
      user
    );
    await submitHrDocumentRevision(revision._id, user, `Revision ${revision.revisionNo}`);
    return revision._id;
  };

  for (const plan of DOCUMENTS) {
    if (await HrDocuments.findOneAsync({ documentNo: plan.documentNo })) continue;
    const done = await run.attempt('Documents', async () => {
      const document = await createHrDocument(
        {
          documentNo: plan.documentNo,
          title: plan.title,
          category: plan.category,
          description: `${plan.title} (sample data)`,
          reviewIntervalMonths: 12,
        },
        user
      );
      const documentId = document!._id;
      const createdOn = addCalendarDays(today, -rnd.between(400, 700));
      const firstEffective = addCalendarDays(createdOn, 10);
      const revisionTimes: Array<[string, Date, Date]> = [];

      if (plan.plan === 'draft') {
        // Left as the empty draft a new document starts with, plus some text.
        const revision = await draftRevision(documentId);
        if (revision) {
          await saveHrDocumentRevisionContent(revision._id, revision.version, documentText(plan.title, 1), null, user);
        }
      } else if (plan.plan === 'returned') {
        const revisionId = await writeAndSubmit(documentId, plan.title);
        await returnHrDocumentRevision(revisionId, 'Please add the approval limits.', user);
      } else {
        const first = await writeAndSubmit(documentId, plan.title);
        revisionTimes.push([first, karachiTime(createdOn, 11), karachiTime(firstEffective, 12)]);
        await approveHrDocumentRevision(first, karachiTime(firstEffective, 0), user);
        const secondOn = addCalendarDays(today, -rnd.between(60, 200));
        if (plan.plan === 'superseded') {
          await createHrDocumentRevision(documentId, 'Yearly review changes', user);
          const second = await writeAndSubmit(documentId, plan.title);
          await approveHrDocumentRevision(second, karachiTime(addCalendarDays(secondOn, 5), 0), user);
          revisionTimes.push([second, karachiTime(secondOn, 11), karachiTime(addCalendarDays(secondOn, 5), 12)]);
        } else if (plan.plan === 'submitted') {
          await createHrDocumentRevision(documentId, 'Fuel log added', user);
          await writeAndSubmit(documentId, plan.title);
        } else if (plan.plan === 'withdrawn') {
          await createHrDocumentRevision(documentId, 'Proposed shift change', user);
          const second = await draftRevision(documentId);
          if (second) await withdrawHrDocumentRevision(second._id, user);
        } else if (plan.plan === 'obsolete') {
          await markHrDocumentObsolete(documentId, user);
        }
      }

      const jobIds =
        plan.jobs === 'all'
          ? allJobs.map(job => job._id)
          : allJobs.filter(job => plan.jobs.includes(job.name)).map(job => job._id);
      const personIds = plan.jobs === 'all' || !employees.length ? [] : rnd.pickSome(employees, 2).map(p => p._id);
      if (plan.plan !== 'obsolete' && (jobIds.length || personIds.length)) {
        await setHrDocumentAssignments(documentId, jobIds, personIds, user);
        created.assignments += jobIds.length + personIds.length;
      }

      await backdate(HrDocuments, documentId, karachiTime(createdOn, 10));
      for (const [revisionId, submittedAt, approvedAt] of revisionTimes) {
        await backdateRecord(HrDocumentRevisions, revisionId, submittedAt, { submittedAt, approvedAt });
        await backdateAuditLogs(revisionId, submittedAt, [submittedAt, submittedAt, approvedAt]);
      }
      created.revisions += await HrDocumentRevisions.find({ documentId }).countAsync();
      return documentId;
    });
    if (done) created.documents += 1;
  }
  run.summary.add('Documents', created.documents);
  run.summary.add('Document revisions', created.revisions);
  run.summary.add('Document assignments', created.assignments);
}

// ---------------------------------------------------------------------------
// SOP rules
// ---------------------------------------------------------------------------

async function addSopRules(run: Run) {
  const { user } = run;
  const sop = ((await HrDocuments.findOneAsync({
    documentNo: 'HR-SOP-101',
    status: 'active',
    currentRevisionId: { $exists: true },
  })) ??
    (await HrDocuments.findOneAsync({
      category: HrDocumentCategory.SOP,
      status: 'active',
      currentRevisionId: { $exists: true },
    }))) as { _id: string } | undefined;
  if (!sop) {
    run.summary.message(
      'SOP rules were not added: there is no approved SOP. Generate Documents first.'
    );
    return;
  }
  const rules: Array<{ values: Parameters<typeof createSopRules>[1][number]; status: string }> = [
    {
      values: { title: 'Mandatory competences are held', kind: SopRuleKind.CHECK, checkType: 'missing-competences', clause: 'Every employee holds the competences their job requires.' },
      status: SopRuleStatus.APPROVED,
    },
    {
      values: { title: 'Required competences are kept valid', kind: SopRuleKind.CHECK, checkType: 'expired-competences' },
      status: SopRuleStatus.APPROVED,
    },
    {
      values: { title: 'Staff acknowledge this SOP', kind: SopRuleKind.CHECK, checkType: 'unacknowledged-document', params: { documentId: sop._id } },
      status: SopRuleStatus.APPROVED,
    },
    {
      values: { title: 'Inductions finish within 30 days', kind: SopRuleKind.CHECK, checkType: 'overdue-inductions' },
      status: SopRuleStatus.APPROVED,
    },
    {
      values: { title: 'Probation reviewed before it ends', kind: SopRuleKind.CHECK, checkType: 'probation-without-appraisal', params: { withinDays: 14 } },
      status: SopRuleStatus.DRAFT,
    },
    {
      values: { title: 'NCRs closed within 30 days', kind: SopRuleKind.CHECK, checkType: 'ncr-closure-time', params: { days: 30 } },
      status: SopRuleStatus.RETIRED,
    },
  ];
  const existing = new Set(
    ((await SopRules.find({ documentId: sop._id }, { fields: { title: 1 } }).fetchAsync()) as Array<{
      title: string;
    }>).map(rule => rule.title)
  );
  let made = 0;
  for (const rule of rules) {
    if (existing.has(rule.values.title)) continue;
    const done = await run.attempt('SOP rules', async () => {
      const [created] = await createSopRules(sop._id, [rule.values], false, user);
      if (rule.status === SopRuleStatus.APPROVED) {
        await approveSopRule(created._id, created.version, user);
      } else if (rule.status === SopRuleStatus.RETIRED) {
        await retireSopRule(created._id, created.version, user);
      }
      return created._id;
    });
    if (done) made += 1;
  }
  run.summary.add('SOP rules', made);
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export async function addHrEmployeesBaseData(
  input: HrEmployeesBaseInput,
  user: SampleDataUser,
  options?: { seed?: number }
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const include = new Set(input.include ?? []);
  const run = new Run(user, createSampleRandom(options?.seed), todayInKarachi());
  const employeeCount = Math.min(
    MAX_EMPLOYEE_COUNT,
    Math.max(1, Math.round(input.employeeCount ?? DEFAULT_EMPLOYEE_COUNT))
  );

  // Order matters: documents and induction templates come before hiring, so
  // new employees get their job's induction; SOP rules need documents.
  if (include.has('SETUP')) await addSetup(run);
  if (include.has('DOCUMENTS')) await addDocuments(run);
  if (include.has('QUALITY_SETUP')) await addQualitySetup(run);
  if (include.has('EMPLOYEES')) await addEmployees(run, employeeCount);
  if (include.has('SOP_RULES')) await addSopRules(run);

  return run.result();
}
