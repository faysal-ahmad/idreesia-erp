import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';

import {
  closeDisciplinaryAction,
  createDisciplinaryAction,
  removeDisciplinaryAction,
  updateDisciplinaryAction,
} from './disciplinary';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await People.insertAsync({ _id: 'ali', isEmployee: true, sharedData: { name: 'Ali' } } as any);
  await People.insertAsync({ _id: 'karkun', isKarkun: true, sharedData: { name: 'K' } } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('disciplinary records', () => {
  it('are for employees, with a type, a date not in the future and a reason', async () => {
    const values = { type: 'written-warning', issuedOn: day('2024-06-10'), reason: 'Late three times' };
    await expect(createDisciplinaryAction('karkun', values, user)).rejects.toThrow(/employee/);
    await expect(
      createDisciplinaryAction('ali', { ...values, type: 'fine' }, user)
    ).rejects.toThrow(/type/);
    await expect(
      createDisciplinaryAction('ali', { ...values, issuedOn: day('2024-07-01') }, user)
    ).rejects.toThrow(/future/);
    await expect(createDisciplinaryAction('ali', { ...values, ncrId: 'nope' }, user)).rejects.toThrow(
      /NCR/
    );
    const created = await createDisciplinaryAction('ali', values, user);
    expect(created).toMatchObject({ personId: 'ali', status: 'open', issuedOn: day('2024-06-10') });
  });

  it('can be changed or removed while open, and closed with an outcome', async () => {
    const created = await createDisciplinaryAction(
      'ali',
      { type: 'verbal-warning', issuedOn: day('2024-06-10'), reason: 'Rude to a visitor' },
      user
    );
    const id = created!._id;
    await updateDisciplinaryAction(
      id,
      { type: 'written-warning', issuedOn: day('2024-06-11'), reason: 'Rude to a visitor' },
      user
    );
    await expect(closeDisciplinaryAction(id, '', null, user)).rejects.toThrow(/outcome/);
    await expect(
      closeDisciplinaryAction(id, 'Apologised', day('2024-06-01'), user)
    ).rejects.toThrow(/before it was issued/);
    const closed = await closeDisciplinaryAction(id, 'Apologised', day('2024-06-14'), user);
    expect(closed).toMatchObject({ status: 'closed', type: 'written-warning', outcome: 'Apologised' });
    await expect(removeDisciplinaryAction(id, user)).rejects.toThrow(/closed/);
    await expect(
      updateDisciplinaryAction(id, { type: 'other', issuedOn: null, reason: 'x' }, user)
    ).rejects.toThrow(/closed/);
  });
});
