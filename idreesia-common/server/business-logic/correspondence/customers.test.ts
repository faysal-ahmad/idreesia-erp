import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { CorrespondenceCustomers } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  createCorrespondenceIndexes,
  createCustomer,
  createIssueCategory,
  findCustomers,
  logCall,
  updateCustomer,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const code = (value: string) => ({ extensions: { code: value } });

let donations: string;

/** The customer with the number, added on first use. */
const person = async (mobileNumber = '0300 1234567', name = 'Bilal') =>
  ((await findCustomers({ mobileNumber }))[0] ??
    (await createCustomer({ mobileNumber, name }, ali)))._id;

/** A call from the person about issue categories. */
const call = async (
  issueCategoryIds = [donations],
  { customerId, text = 'Salam' }: { customerId?: string; text?: string } = {}
) =>
  logCall(
    {
      customerId: customerId ?? (await person()),
      conversations: issueCategoryIds.map(issueCategoryId => ({ issueCategoryId, text })),
    },
    ali
  );

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))
    ._id as string;
});

describe('customers', () => {
  const bilal = {
    name: 'Bilal',
    mobileNumber: '03001234567',
    cnicNumber: '3520212345671',
    city: 'Lahore',
    country: 'Pakistan',
  };

  const found = async (numbers: Parameters<typeof findCustomers>[0]) =>
    (await findCustomers(numbers)).map(customer => customer.name);

  it('are found by mobile number or CNIC', async () => {
    expect(await found({ mobileNumber: '0300-1234567' })).toEqual([]);
    const customer = await createCustomer(bilal, ali);
    expect(customer).toMatchObject({
      mobileNumber: '+923001234567',
      cnicNumber: '35202-1234567-1',
    });
    expect(await found({ mobileNumber: '0300-1234567' })).toEqual(['Bilal']);
    expect(await found({ cnicNumber: '35202-1234567-1' })).toEqual(['Bilal']);
    // The landline box takes any number, so someone may type a mobile there.
    expect(await found({ landlineNumber: '+92 300 1234567' })).toEqual(['Bilal']);
  });

  it('are refused when a number is missing or unfinished', async () => {
    await expect(found({ mobileNumber: '', cnicNumber: null })).rejects.toThrow(/enter a mobile/);
    await expect(found({ mobileNumber: '0300-12' })).rejects.toThrow(/full mobile/);
    await expect(found({ cnicNumber: '35202-1' })).rejects.toThrow(/full CNIC/);
    await expect(found({ landlineNumber: '042' })).rejects.toThrow(/full landline/);
    await expect(createCustomer({ name: 'Omar' }, ali)).rejects.toThrow(/mobile or landline/);
  });

  it('can share a landline, however it is typed, and have nothing else', async () => {
    await createCustomer({ name: 'Omar', landlineNumber: '042-35761234' }, ali);
    await createCustomer({ name: 'Hamza', landlineNumber: '(042) 3576 1234' }, ali);
    expect(await found({ landlineNumber: '+92 42 35761234' })).toEqual(['Hamza', 'Omar']);
    // Everyone with any of the numbers.
    await createCustomer(bilal, ali);
    expect(
      await found({ mobileNumber: '0300-1234567', landlineNumber: '04235761234' })
    ).toEqual(['Bilal', 'Hamza', 'Omar']);
  });

  it('cannot share a CNIC', async () => {
    await createCustomer(bilal, ali);
    await expect(
      createCustomer({ ...bilal, mobileNumber: '03007654321' }, ali)
    ).rejects.toThrow(/has this CNIC/);
    // Any number of people can be without a CNIC.
    const { _id } = await createCustomer({ name: 'Hamza', mobileNumber: '03007654321' }, ali);
    await createCustomer({ name: 'Omar', mobileNumber: '03007654322' }, ali);
    await expect(
      updateCustomer({ ...bilal, _id, name: 'Hamza' }, ali)
    ).rejects.toMatchObject(code('CONFLICT'));
  });

  it('can share a mobile number, each with their own conversations', async () => {
    const first = await createCustomer(bilal, ali);
    const second = await createCustomer({ name: 'Hamza', mobileNumber: bilal.mobileNumber }, ali);
    expect(await found({ mobileNumber: '0300-1234567' })).toEqual(['Bilal', 'Hamza']);
    const [ofFirst] = await call([donations], { customerId: first._id });
    const [ofSecond] = await call([donations], { customerId: second._id });
    expect(ofFirst._id).not.toBe(ofSecond._id);
  });

  it('with a CNIC are added once when two agents do it at the same moment', async () => {
    const results = await Promise.allSettled([
      createCustomer(bilal, ali),
      createCustomer(bilal, sara),
    ]);
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    expect(await CorrespondenceCustomers.find({}).countAsync()).toBe(1);
  });

  it('can be corrected, also by emptying a field', async () => {
    const { _id } = await createCustomer(bilal, ali);
    const updated = await updateCustomer(
      { ...bilal, _id, name: 'Bilal A', cnicNumber: '', city: null, mobileNumber: '', landlineNumber: '042 35761234' },
      ali
    );
    expect(updated).toMatchObject({ name: 'Bilal A', country: 'Pakistan' });
    expect(updated.mobileNumber).toBeUndefined();
    expect(updated.cnicNumber).toBeUndefined();
    expect(updated.city).toBeUndefined();
    await expect(updateCustomer({ ...bilal, _id, cnicNumber: '123' }, ali)).rejects.toThrow(
      /full CNIC/
    );
  });
});
