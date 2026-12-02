import { People } from 'meteor/idreesia-common/server/collections/common';
import { Jobs } from 'meteor/idreesia-common/server/collections/hr';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';

import { hrError } from '../hr-common/errors';
import {
  ensureEmployeeRosterIndexes,
  jobHasRosterHistory,
  removeJobRoster,
} from './employee-roster';

interface UserRef {
  _id: string;
}

interface JobValues {
  name: string;
  urduName?: string | null;
  description?: string | null;
  startTime?: string | null;
  endTime?: string | null;
}

// Empty times are left out (or cleared on an update).
const timeFields = ({ startTime, endTime }: JobValues) => ({
  set: {
    ...(startTime ? { startTime } : {}),
    ...(endTime ? { endTime } : {}),
  },
  unset: {
    ...(startTime ? {} : { startTime: '' }),
    ...(endTime ? {} : { endTime: '' }),
  },
});

/** How many people (current or past employees) have this job. */
export async function countJobEmployees(jobId: string) {
  return People.find({ 'employeeData.jobId': jobId }).countAsync();
}

export async function createJob(values: JobValues, user: UserRef) {
  const { name, urduName, description } = values;
  const date = new Date();
  const jobId = await Jobs.insertAsync({
    name,
    ...(urduName ? { urduName } : {}),
    description,
    ...timeFields(values).set,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
  return Jobs.findOneAsync(jobId);
}

export async function updateJob(id: string, values: JobValues, user: UserRef) {
  const { name, urduName, description } = values;
  const times = timeFields(values);
  // An empty Urdu name or time clears it.
  const unset = { ...(urduName ? {} : { urduName: '' }), ...times.unset };
  await Jobs.updateAsync(id, {
    $set: {
      name,
      description,
      updatedAt: new Date(),
      updatedBy: user._id,
      ...(urduName ? { urduName } : {}),
      ...times.set,
    },
    ...(Object.keys(unset).length ? { $unset: unset } : {}),
  });
  return Jobs.findOneAsync(id);
}

/** Removes a job. Refused while anyone has the job or it has roster history. */
export async function removeJob(id: string) {
  await ensureEmployeeRosterIndexes();
  return runInTransaction(async () => {
    if ((await countJobEmployees(id)) > 0) {
      throw hrError(
        'CONFLICT',
        'This job cannot be deleted as employees have it.'
      );
    }
    if (await jobHasRosterHistory(id)) {
      throw hrError(
        'CONFLICT',
        'This job cannot be deleted as it has roster and attendance history.'
      );
    }
    await removeJobRoster(id);
    return Jobs.removeAsync(id);
  });
}
