import type { Job } from 'agenda';
import { format, startOfMonth } from 'date-fns';

import { createMonthlySalaries } from 'meteor/idreesia-common/server/business-logic/hr-employees/create-monthly-salaries';
import { createTodayEmployeeDayAttendances } from 'meteor/idreesia-common/server/business-logic/hr-employees/employee-roster';
import { markEmployeeAbsences } from 'meteor/idreesia-common/server/business-logic/hr-employees/employee-absences';
import { runNightlySopRuleCheck } from 'meteor/idreesia-common/server/business-logic/hr-employees-ai/sop-rules';
import { runNightlySopRuleCheck as runNightlyKarkunSopRuleCheck } from 'meteor/idreesia-common/server/business-logic/hr-karkuns-ai/sop-rules';
import { backfillImageVectorData } from 'meteor/idreesia-common/server/business-logic/common/backfill-image-vector-data';
import { publishExpiringLockNotifications } from 'meteor/idreesia-common/server/business-logic/dms';
import { purgeNotifications } from 'meteor/idreesia-common/server/headless';
import { createTodayDayRecords } from 'meteor/idreesia-common/server/business-logic/duties-attendance';
import { createTodayDutyDayAttendances } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/duty-planning';
import { markAttendanceFromCheckIns } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/duty-check-in-attendance';
import { getSystemUser } from './system-user';
import { createProgressReporter } from './report-progress';

export interface JobDefinitionSeed {
  name: string;
  displayName: string;
  // Omit for a manual-only job - one that only ever runs via Run Now and is
  // never registered as a recurring job.
  defaultSchedule?: string;
  handler: (agendaJob: Job) => Promise<void>;
}

// Adding a new job is: one new entry here. The handler itself is never
// persisted to Mongo (it's code, not data) - only name/displayName/
// defaultSchedule get seeded into the JobDefinitions collection by
// setupJobDefinitions(); the handler is re-registered via agenda.define()
// from this same array on every boot.
const JOB_DEFINITIONS_REGISTRY: JobDefinitionSeed[] = [
  {
    name: 'create-monthly-salaries',
    displayName: 'Create Monthly Salaries',
    defaultSchedule: '0 2 1 * *',
    handler: async agendaJob => {
      const systemUser = await getSystemUser();
      const currentMonth = startOfMonth(new Date());
      const formattedCurrentMonth = format(currentMonth, 'MM-yyyy');
      await createMonthlySalaries(
        formattedCurrentMonth,
        systemUser,
        createProgressReporter(agendaJob)
      );
    },
  },
  {
    name: 'create-duty-day-attendances',
    displayName: 'Create Duty Day Attendances',
    defaultSchedule: '5 0 * * *',
    handler: async agendaJob => {
      await createTodayDutyDayAttendances(createProgressReporter(agendaJob));
    },
  },
  {
    name: 'create-employee-day-attendances',
    displayName: 'Create Employee Day Attendances',
    defaultSchedule: '5 0 * * *',
    handler: async agendaJob => {
      await createTodayEmployeeDayAttendances(createProgressReporter(agendaJob));
    },
  },
  {
    name: 'mark-duty-attendance-from-check-ins',
    displayName: 'Mark Duty Attendance From Check-Ins',
    // After the day (and any shift that runs past midnight) is over: marks
    // yesterday's unmarked karkuns present, late or absent from their check-in time.
    defaultSchedule: '0 4 * * *',
    handler: async agendaJob => {
      const systemUser = await getSystemUser();
      await markAttendanceFromCheckIns(
        systemUser,
        undefined,
        createProgressReporter(agendaJob)
      );
    },
  },
  {
    name: 'mark-employee-absences',
    displayName: 'Mark Employee Absences',
    // After the day is over: marks yesterday's rostered employees with no
    // recorded attendance present, late (from their kiosk check-in and the
    // job's start time) or absent (unless on full day leave).
    defaultSchedule: '0 4 * * *',
    handler: async agendaJob => {
      const systemUser = await getSystemUser();
      await markEmployeeAbsences(
        systemUser,
        undefined,
        createProgressReporter(agendaJob)
      );
    },
  },
  {
    name: 'check-sop-rules',
    displayName: 'Check SOP Compliance Rules',
    // After the night's attendance jobs: checks the approved SOP rules (no AI)
    // and updates their findings. Does nothing while SOP rules are turned off.
    defaultSchedule: '30 4 * * *',
    handler: async () => {
      const systemUser = await getSystemUser();
      await runNightlySopRuleCheck(systemUser);
    },
  },
  {
    name: 'check-karkun-sop-rules',
    displayName: 'Check Karkun SOP Compliance Rules',
    // After the employee SOP rules: checks the approved karkun SOP rules (no
    // AI) and updates their findings.
    defaultSchedule: '45 4 * * *',
    handler: async () => {
      const systemUser = await getSystemUser();
      await runNightlyKarkunSopRuleCheck(systemUser);
    },
  },
  {
    name: 'create-duties-attendance-day-records',
    displayName: 'Create Duties and Attendance Day Records',
    defaultSchedule: '10 0 * * *',
    handler: async agendaJob => {
      await createTodayDayRecords(createProgressReporter(agendaJob));
    },
  },
  {
    name: 'publish-dms-lock-expiring-notifications',
    displayName: 'Publish DMS Lock Expiring Notifications',
    // Hourly: warns holders whose long document lock expires within a day.
    // Republishing is a no-op, so reruns are safe.
    defaultSchedule: '0 * * * *',
    handler: async () => {
      await publishExpiringLockNotifications();
    },
  },
  {
    name: 'purge-notifications',
    displayName: 'Purge Notifications',
    // Daily: removes expired notifications and ones older than 90 days.
    defaultSchedule: '15 3 * * *',
    handler: async () => {
      await purgeNotifications();
    },
  },
  {
    name: 'compute-face-vectors',
    displayName: 'Compute Face Vectors',
    // No defaultSchedule - manual-only (Run Now). The initial backlog is tens of thousands of
    // people at ~20ms each, sequential, so this isn't something to run unattended on a cron.
    handler: async agendaJob => {
      await backfillImageVectorData(createProgressReporter(agendaJob));
    },
  },
];

export default JOB_DEFINITIONS_REGISTRY;
