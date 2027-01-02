import { beforeEach, describe, expect, it } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { CorrespondencePeople } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  createCorrespondenceIndexes,
  createPerson,
  createIssueCategory,
  findPeople,
  logCall,
  searchPeople,
  updatePerson,
} from './index';

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };
const code = (value: string) => ({ extensions: { code: value } });

let donations: string;

/** The person with the number, added on first use. */
const person = async (mobileNumber = '0300 1234567', name = 'Bilal') =>
  ((await findPeople({ mobileNumber }))[0] ??
    (await createPerson({ mobileNumber, name }, ali)))._id;

/** A call from the person about their own issue. */
const call = async (
  issueCategoryIds = [donations],
  { personId, text = 'Salam' }: { personId?: string; text?: string } = {}
) => {
  const caller = personId ?? (await person());
  return logCall(
    { personWithIssueId: caller, personReportingId: caller, issueCategoryIds, englishText: text },
    ali
  );
};

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, ali))
    ._id as string;
});

describe('people', () => {
  const bilal = {
    name: 'Bilal',
    mobileNumber: '03001234567',
    cnicNumber: '3520212345671',
    city: 'Lahore',
    country: 'Pakistan',
  };

  const found = async (numbers: Parameters<typeof findPeople>[0]) =>
    (await findPeople(numbers)).map(person => person.name);

  it('are found by mobile number or CNIC', async () => {
    expect(await found({ mobileNumber: '0300-1234567' })).toEqual([]);
    const person = await createPerson(bilal, ali);
    expect(person).toMatchObject({
      mobileNumber: '+923001234567',
      cnicNumber: '35202-1234567-1',
    });
    expect(await found({ mobileNumber: '0300-1234567' })).toEqual(['Bilal']);
    expect(await found({ cnicNumber: '35202-1234567-1' })).toEqual(['Bilal']);
    // The landline box takes any number, so someone may type a mobile there.
    expect(await found({ landlineNumber: '+92 300 1234567' })).toEqual(['Bilal']);
  });

  it('are listed by name, and found by part of a name, phone number or CNIC', async () => {
    await createPerson(bilal, ali);
    await createPerson({ name: 'ahmed', landlineNumber: '042-35761234' }, ali);
    await createPerson({ name: 'Zain', mobileNumber: '03217654321' }, ali);
    const names = async (args: Parameters<typeof searchPeople>[0] = {}) =>
      (await searchPeople(args)).data.map(person => person.name);

    expect(await names()).toEqual(['ahmed', 'Bilal', 'Zain']);
    expect(await names({ searchText: ' BIL ' })).toEqual(['Bilal']);
    expect(await names({ searchText: '0321-765' })).toEqual(['Zain']);
    expect(await names({ searchText: '(042) 3576' })).toEqual(['ahmed']);
    expect(await names({ searchText: '35202-12345' })).toEqual(['Bilal']);
    expect(await names({ searchText: '.*' })).toEqual([]);
    expect(await names({ pageIndex: '1', pageSize: '2' })).toEqual(['Zain']);
    expect((await searchPeople({ pageSize: '2' })).totalResults).toBe(3);
  });

  it('are refused when a number is missing or unfinished', async () => {
    await expect(found({ mobileNumber: '', cnicNumber: null })).rejects.toThrow(/enter a mobile/);
    await expect(found({ mobileNumber: '0300-12' })).rejects.toThrow(/full mobile/);
    await expect(found({ cnicNumber: '35202-1' })).rejects.toThrow(/full CNIC/);
    await expect(found({ landlineNumber: '042' })).rejects.toThrow(/full landline/);
    await expect(createPerson({ name: 'Omar' }, ali)).rejects.toThrow(/mobile or landline/);
  });

  it('can share a landline, however it is typed, and have nothing else', async () => {
    await createPerson({ name: 'Omar', landlineNumber: '042-35761234' }, ali);
    await createPerson({ name: 'Hamza', landlineNumber: '(042) 3576 1234' }, ali);
    expect(await found({ landlineNumber: '+92 42 35761234' })).toEqual(['Hamza', 'Omar']);
    // Everyone with any of the numbers.
    await createPerson(bilal, ali);
    expect(
      await found({ mobileNumber: '0300-1234567', landlineNumber: '04235761234' })
    ).toEqual(['Bilal', 'Hamza', 'Omar']);
  });

  it('cannot share a CNIC', async () => {
    await createPerson(bilal, ali);
    await expect(
      createPerson({ ...bilal, mobileNumber: '03007654321' }, ali)
    ).rejects.toThrow(/has this CNIC/);
    // Any number of people can be without a CNIC.
    const { _id } = await createPerson({ name: 'Hamza', mobileNumber: '03007654321' }, ali);
    await createPerson({ name: 'Omar', mobileNumber: '03007654322' }, ali);
    await expect(
      updatePerson({ ...bilal, _id, name: 'Hamza' }, ali)
    ).rejects.toMatchObject(code('CONFLICT'));
  });

  it('can share a mobile number, each with their own conversations', async () => {
    const first = await createPerson(bilal, ali);
    const second = await createPerson({ name: 'Hamza', mobileNumber: bilal.mobileNumber }, ali);
    expect(await found({ mobileNumber: '0300-1234567' })).toEqual(['Bilal', 'Hamza']);
    const ofFirst = await call([donations], { personId: first._id });
    const ofSecond = await call([donations], { personId: second._id });
    expect(ofFirst._id).not.toBe(ofSecond._id);
  });

  it('with a CNIC are added once when two agents do it at the same moment', async () => {
    const results = await Promise.allSettled([
      createPerson(bilal, ali),
      createPerson(bilal, sara),
    ]);
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    expect(await CorrespondencePeople.find({}).countAsync()).toBe(1);
  });

  it('can be corrected, also by emptying a field', async () => {
    const { _id } = await createPerson(bilal, ali);
    const updated = await updatePerson(
      { ...bilal, _id, name: 'Bilal A', cnicNumber: '', city: null, mobileNumber: '', landlineNumber: '042 35761234' },
      ali
    );
    expect(updated).toMatchObject({ name: 'Bilal A', country: 'Pakistan' });
    expect(updated.mobileNumber).toBeUndefined();
    expect(updated.cnicNumber).toBeUndefined();
    expect(updated.city).toBeUndefined();
    await expect(updatePerson({ ...bilal, _id, cnicNumber: '123' }, ali)).rejects.toThrow(
      /full CNIC/
    );
  });
});
