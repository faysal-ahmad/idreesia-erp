import { describe, expect, it, vi } from 'vitest';

import { Jobs } from 'meteor/idreesia-common/server/collections/hr';

import { createJob, updateJob } from './jobs';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };

describe('job urdu name', () => {
  it('stores an urdu name when given and omits it otherwise', async () => {
    const withUrdu = await createJob({ name: 'Cook', urduName: 'باورچی' }, user);
    expect(withUrdu).toMatchObject({ name: 'Cook', urduName: 'باورچی' });

    const without = await createJob({ name: 'Driver', urduName: null }, user);
    expect(without).not.toHaveProperty('urduName');
  });

  it('updates the urdu name and clears it when empty', async () => {
    const job = await createJob({ name: 'Cook' }, user);
    const jobId = job?._id as string;

    await updateJob(jobId, { name: 'Cook', urduName: 'باورچی' }, user);
    expect((await Jobs.findOneAsync(jobId))?.urduName).toBe('باورچی');

    await updateJob(jobId, { name: 'Cook', urduName: null }, user);
    expect(await Jobs.findOneAsync(jobId)).not.toHaveProperty('urduName');
  });
});


describe('job times', () => {
  it('stores start and end times and clears them when empty', async () => {
    const startTime = '2024-01-01T04:00:00.000Z';
    const endTime = '2024-01-01T12:00:00.000Z';
    const job = await createJob({ name: 'Cook', startTime, endTime }, user);
    expect(job).toMatchObject({ startTime, endTime });

    const jobId = job?._id as string;
    await updateJob(jobId, { name: 'Cook', startTime, endTime: null }, user);
    const updated = await Jobs.findOneAsync(jobId);
    expect(updated?.startTime).toBe(startTime);
    expect(updated).not.toHaveProperty('endTime');
  });
});
