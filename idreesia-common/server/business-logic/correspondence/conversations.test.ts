import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';
import {
  CorrespondenceConversations,
  CorrespondenceCustomers,
  CorrespondenceEntries,
  CorrespondenceFiles,
} from 'meteor/idreesia-common/server/collections/correspondence';

import {
  addMessage,
  addNote,
  closeConversation,
  completeFileUpload,
  createCorrespondenceIndexes,
  createCustomer,
  createFileUpload,
  createInbox,
  createIssueCategory,
  discardFileUpload,
  findCustomers,
  forwardConversation,
  getConversation,
  getFileDownload,
  getTimeline,
  listCustomerConversations,
  listForwardTargets,
  removeIssueCategory,
  searchConversations,
  setIssueCategories,
  startConversation,
  updateCustomer,
  updateInbox,
  updateIssueCategory,
} from './index';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const ali = { _id: 'ali' };
const sara = { _id: 'sara' };

let general: string;
let finance: string;
let donations: string;
let complaints: string;

/** The customer with the number, added on first use. */
const person = async (mobileNumber: string, name: string) =>
  ((await findCustomers({ mobileNumber }))[0] ??
    (await createCustomer({ mobileNumber, name }, ali)))._id as string;

const start = async ({
  mobileNumber = '0300 1234567',
  customerName = 'Bilal',
  ...overrides
}: Record<string, unknown> = {}) =>
  startConversation(
    {
      inboxId: general,
      customerId: await person(mobileNumber as string, customerName as string),
      issueCategoryId: donations,
      message: { direction: 'received', text: 'Assalam o alaikum' },
      ...overrides,
    },
    ali
  );

const code = (value: string) => ({ extensions: { code: value } });

const kinds = async (conversationId: string) =>
  (await getTimeline(conversationId)).map(entry => entry.actionType ?? entry.direction);

const close = async (_id: string) =>
  closeConversation({ conversationId: _id }, { type: 'user', user: ali });

beforeEach(async () => {
  // Every test starts with an empty database, without its indexes.
  await createCorrespondenceIndexes();
  await Users.insertAsync({ _id: 'ali', username: 'ali', profile: { name: 'Ali' } } as never);
  await Users.insertAsync({ _id: 'sara', username: 'sara', profile: { name: 'Sara' } } as never);
  const admin = { _id: 'admin' };
  general = (await createInbox({ name: 'General', isActive: true }, admin))._id as string;
  finance = (await createInbox({ name: 'Finance', isActive: true }, admin))._id as string;
  donations = (await createIssueCategory({ name: 'Donations', isActive: true }, admin))
    ._id as string;
  complaints = (await createIssueCategory({ name: 'Complaints', isActive: true }, admin))
    ._id as string;
});

describe('starting a conversation', () => {
  it('adds the conversation and its first two entries', async () => {
    const conversation = await start({ issueCategoryId: donations });
    expect(conversation).toMatchObject({
      inboxId: general,
      status: 'active',
      issueCategoryIds: [donations],
      version: 2,
    });
    expect(conversation.conversationNumber).toMatch(/^COR-\d{4}-0001$/);
    const timeline = await getTimeline(conversation._id);
    expect(timeline).toMatchObject([
      { sequence: 1, actionType: 'started', inboxName: 'General', createdBy: 'ali' },
      { sequence: 2, direction: 'received', text: 'Assalam o alaikum', createdByName: 'Ali' },
    ]);
  });

  it('refuses a second active one about the same category, naming the first', async () => {
    await start({ inboxId: finance });
    await expect(start({ mobileNumber: '+92 300 1234567' })).rejects.toThrow(
      /Bilal already has an active conversation about Donations .* in Finance/
    );
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(1);
  });

  it('allows several active ones about different categories', async () => {
    const first = await start();
    const second = await start({ issueCategoryId: complaints });
    expect(second.customerId).toBe(first.customerId);
    expect(await CorrespondenceConversations.find({ status: 'active' }).countAsync()).toBe(2);
  });

  it('lets only one of two started at the same moment through', async () => {
    await person('0300 1234567', 'Bilal');
    const results = await Promise.allSettled([start(), start({ inboxId: finance })]);
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    expect(await CorrespondenceConversations.find({ status: 'active' }).countAsync()).toBe(1);
    expect(await CorrespondenceCustomers.find({}).countAsync()).toBe(1);
  });

  it('allows a new one once the last is closed, keeping the customer', async () => {
    const first = await start();
    await close(first._id);
    const second = await start();
    expect(second.customerId).toBe(first.customerId);
    expect(second.conversationNumber).toMatch(/0002$/);
  });

  it('saves nothing when it is refused', async () => {
    await expect(start({ message: { direction: 'received', text: '  ' } })).rejects.toMatchObject(
      code('BAD_USER_INPUT')
    );
    await expect(start({ customerId: 'nope' })).rejects.toMatchObject(code('NOT_FOUND'));
    await expect(start({ issueCategoryId: 'nope' })).rejects.toThrow(/category was not found/);
    await expect(
      start({ message: { direction: 'received', text: 'Hi', fileIds: ['nope'] } })
    ).rejects.toThrow(/file could not be added/);
    await updateInbox(general, { name: 'General', isActive: false }, ali);
    await expect(start()).rejects.toThrow(/General is inactive/);
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(0);
    expect(await CorrespondenceEntries.find({}).countAsync()).toBe(0);
  });
});

describe('the timeline', () => {
  it('records every step with who did it', async () => {
    const { _id } = await start();
    await addMessage(_id, { direction: 'sent', text: 'Wa alaikum assalam' }, ali);
    await addNote(_id, 'Called as well', ali);
    let { version } = await getConversation(_id);
    await setIssueCategories(
      { conversationId: _id, issueCategoryIds: [complaints], version },
      ali
    );
    ({ version } = await getConversation(_id));
    await forwardConversation(
      { conversationId: _id, inboxId: finance, note: 'For you', version },
      ali
    );
    ({ version } = await getConversation(_id));
    await closeConversation(
      { conversationId: _id, note: 'Done', version },
      { type: 'user', user: sara }
    );

    const timeline = await getTimeline(_id);
    expect(timeline.map(entry => entry.sequence)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(timeline.slice(2)).toMatchObject([
      { direction: 'sent', createdByName: 'Ali' },
      { actionType: 'note-added', note: 'Called as well' },
      { actionType: 'categories-changed', categoriesAdded: [{ name: 'Complaints' }] },
      {
        actionType: 'forwarded',
        fromInboxName: 'General',
        toInboxName: 'Finance',
        note: 'For you',
      },
      { actionType: 'closed', note: 'Done', createdByName: 'Sara' },
    ]);
    // Conversations don't write to the general audit log.
    expect(await AuditLogs.find({ entityId: _id }).countAsync()).toBe(0);
  });

  it('keeps the names as they were when an inbox is renamed', async () => {
    const { _id, version } = await start();
    await forwardConversation({ conversationId: _id, inboxId: finance, version }, ali);
    await updateInbox(finance, { name: 'Accounts', isActive: true }, ali);
    expect((await getTimeline(_id)).at(-1)).toMatchObject({ toInboxName: 'Finance' });
  });

  it('does not save the change when its entry cannot be saved', async () => {
    const { _id, version } = await start();
    const insert = vi
      .spyOn(CorrespondenceEntries, 'insertAsync')
      .mockRejectedValue(new Error('disk full'));
    await expect(
      forwardConversation({ conversationId: _id, inboxId: finance, version }, ali)
    ).rejects.toThrow('disk full');
    insert.mockRestore();
    expect(await getConversation(_id)).toMatchObject({ inboxId: general, version });
  });

  it('refuses a date in the future', async () => {
    const { _id } = await start();
    await expect(
      addMessage(
        _id,
        { direction: 'sent', text: 'Hi', messageDate: String(Date.now() + 3_600_000) },
        ali
      )
    ).rejects.toThrow(/future/);
  });
});

describe('closing', () => {
  it('can be done by the system', async () => {
    const { _id } = await start();
    await closeConversation({ conversationId: _id }, { type: 'system' });
    const conversation = await getConversation(_id);
    expect(conversation.status).toBe('closed');
    expect(conversation.closedAt).toBeInstanceOf(Date);
    const last = (await getTimeline(_id)).at(-1);
    expect(last).toMatchObject({ actionType: 'closed', actorType: 'system' });
    expect(last?.createdBy).toBeUndefined();
  });

  it('leaves only the issue categories changeable', async () => {
    const { _id } = await start();
    const { version } = await close(_id);
    await expect(addMessage(_id, { direction: 'sent', text: 'Hi' }, ali)).rejects.toMatchObject(
      code('CONFLICT')
    );
    await expect(addNote(_id, 'Hi', ali)).rejects.toMatchObject(code('CONFLICT'));
    await expect(
      forwardConversation({ conversationId: _id, inboxId: finance, version }, ali)
    ).rejects.toMatchObject(code('CONFLICT'));
    await expect(close(_id)).rejects.toMatchObject(code('CONFLICT'));
    await setIssueCategories(
      { conversationId: _id, issueCategoryIds: [complaints], version },
      ali
    );
    expect(await kinds(_id)).toEqual(['started', 'received', 'closed', 'categories-changed']);
  });
});

describe('forwarding', () => {
  it('refuses the same, an inactive and a missing inbox', async () => {
    const { _id, version } = await start();
    const to = (inboxId: string) =>
      forwardConversation({ conversationId: _id, inboxId, version }, ali);
    await expect(to(general)).rejects.toThrow(/already in that inbox/);
    await expect(to('gone')).rejects.toMatchObject(code('NOT_FOUND'));
    await updateInbox(finance, { name: 'Finance', isActive: false }, ali);
    await expect(to(finance)).rejects.toThrow(/Finance is inactive/);
    expect(await listForwardTargets(_id)).toEqual([]);
  });

  it('fails when the conversation changed since it was opened', async () => {
    const { _id, version } = await start();
    await addMessage(_id, { direction: 'received', text: 'One more thing' }, ali);
    await expect(
      forwardConversation({ conversationId: _id, inboxId: finance, version }, ali)
    ).rejects.toMatchObject(code('CONFLICT'));
    await expect(
      closeConversation({ conversationId: _id, version }, { type: 'user', user: ali })
    ).rejects.toMatchObject(code('CONFLICT'));
  });

  it('never loses an entry to simultaneous changes', async () => {
    const { _id } = await start();
    const results = await Promise.allSettled([
      addMessage(_id, { direction: 'sent', text: 'A' }, ali),
      addMessage(_id, { direction: 'sent', text: 'B' }, sara),
    ]);
    const saved = results.filter(result => result.status === 'fulfilled').length;
    const timeline = await getTimeline(_id);
    expect(timeline).toHaveLength(2 + saved);
    expect((await getConversation(_id)).version).toBe(timeline.length);
  });
});

describe('issue categories', () => {
  it('cannot be newly assigned when inactive, but stay where they are', async () => {
    const { _id, version } = await start({ issueCategoryId: donations });
    await updateIssueCategory(donations, { name: 'Donations', isActive: false }, ali);
    await updateIssueCategory(complaints, { name: 'Complaints', isActive: false }, ali);
    await expect(
      setIssueCategories(
        { conversationId: _id, issueCategoryIds: [donations, complaints], version },
        ali
      )
    ).rejects.toThrow(/Complaints is inactive/);
    // Keeping it is not a change, so nothing is recorded.
    await setIssueCategories(
      { conversationId: _id, issueCategoryIds: [donations], version },
      ali
    );
    expect(await kinds(_id)).toEqual(['started', 'received']);
  });

  it('cannot be added when another active conversation has them', async () => {
    const first = await start();
    const { _id, version } = await start({ issueCategoryId: complaints });
    const both = {
      conversationId: _id,
      issueCategoryIds: [donations, complaints],
      version,
    };
    await expect(setIssueCategories(both, ali)).rejects.toThrow(/about Donations/);
    expect(await getConversation(_id)).toMatchObject({ issueCategoryIds: [complaints], version });
    await close(first._id);
    await setIssueCategories(both, ali);
    // A closed one can have a category that an active one has.
    await setIssueCategories(
      {
        conversationId: first._id,
        issueCategoryIds: [complaints],
        version: (await getConversation(first._id)).version,
      },
      ali
    );
  });

  it('are never shared by two active ones when added at the same moment', async () => {
    const third = (await createIssueCategory({ name: 'Cards', isActive: true }, ali))
      ._id as string;
    const first = await start();
    const second = await start({ issueCategoryId: complaints });
    const results = await Promise.allSettled(
      [first, second].map(({ _id, version, issueCategoryIds }) =>
        setIssueCategories(
          { conversationId: _id, issueCategoryIds: [...issueCategoryIds, third], version },
          ali
        )
      )
    );
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
  });

  it('cannot all be removed', async () => {
    const { _id, version } = await start();
    await expect(
      setIssueCategories({ conversationId: _id, issueCategoryIds: [], version }, ali)
    ).rejects.toThrow(/needs an issue category/);
  });

  it('cannot be deleted once used', async () => {
    await start({ issueCategoryId: donations });
    await expect(removeIssueCategory(donations, ali)).rejects.toThrow(/Make it inactive/);
    await expect(removeIssueCategory(complaints, ali)).resolves.toBe(true);
  });

  it('must have different names', async () => {
    await expect(
      createIssueCategory({ name: ' donations ', isActive: true }, ali)
    ).rejects.toMatchObject(code('CONFLICT'));
  });
});

describe("a customer's history", () => {
  it('lists conversations of every inbox, optionally of one issue category', async () => {
    const first = await start({ issueCategoryId: complaints });
    await close(first._id);
    const second = await start({ inboxId: finance, issueCategoryId: donations });

    const history = await listCustomerConversations(second.customerId);
    expect(history.map(item => [item.inboxName, item.status])).toEqual([
      ['Finance', 'active'],
      ['General', 'closed'],
    ]);
    const filtered = await listCustomerConversations(second.customerId, {
      issueCategoryId: complaints,
    });
    expect(filtered.map(item => item._id)).toEqual([first._id]);
  });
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
    const second = await createCustomer(
      { name: 'Hamza', mobileNumber: bilal.mobileNumber },
      ali
    );
    expect(await found({ mobileNumber: '0300-1234567' })).toEqual(['Bilal', 'Hamza']);
    await start({ customerId: first._id });
    await start({ customerId: second._id });
    expect(await CorrespondenceConversations.find({ status: 'active' }).countAsync()).toBe(2);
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

describe('search', () => {
  it('finds by number, name, phone and Urdu text, within the inbox', async () => {
    const conversation = await start({
      message: { direction: 'received', text: 'مجھے عطیہ کی رسید چاہیے' },
    });
    await start({
      inboxId: finance,
      mobileNumber: '0300 7654321',
      customerName: 'Hamza',
      message: { direction: 'received', text: 'رسید' },
    });
    const find = async (searchText: string) =>
      (await searchConversations({ inboxId: general, searchText })).data.map(item => item._id);
    for (const text of [
      conversation.conversationNumber,
      'bilal',
      '0300-123',
      '92300123',
      'رسید',
    ]) {
      expect(await find(text), text).toEqual([conversation._id]);
    }
    expect(await find('Hamza')).toEqual([]);
    expect(await find('.*')).toEqual([]);
  });

  it('filters by status and issue category', async () => {
    const { _id } = await start({ issueCategoryId: donations });
    await close(_id);
    const count = async (filter: Record<string, string>) =>
      (await searchConversations({ inboxId: general, ...filter })).totalResults;
    expect(await count({ status: 'closed' })).toBe(1);
    expect(await count({ status: 'active' })).toBe(0);
    expect(await count({ issueCategoryId: donations })).toBe(1);
    expect(await count({ issueCategoryId: complaints })).toBe(0);
  });
});

describe('files', () => {
  const upload = async (user = ali, inboxId = general) => {
    const { uploadId } = await createFileUpload(
      { inboxId, fileName: 'receipt.pdf', mimeType: 'application/pdf', size: 5 },
      user
    );
    return uploadId;
  };

  it('are attached with the message and follow the conversation', async () => {
    const fileId = await upload();
    await completeFileUpload(fileId, ali);
    // Until it is sent, only its uploader can open it.
    await expect(getFileDownload(fileId, sara)).rejects.toMatchObject(code('NOT_FOUND'));
    expect(await getFileDownload(fileId, ali)).toMatchObject({ fileName: 'receipt.pdf' });
    const { _id, version } = await start({
      message: { direction: 'received', fileIds: [fileId] },
    });
    expect((await getTimeline(_id)).at(-1)?.files).toMatchObject([
      { _id: fileId, fileName: 'receipt.pdf' },
    ]);
    await expect(discardFileUpload(fileId, ali)).rejects.toMatchObject(code('NOT_FOUND'));
    await forwardConversation({ conversationId: _id, inboxId: finance, version }, ali);
    expect(await getFileDownload(fileId, sara)).toMatchObject({ fileName: 'receipt.pdf' });
  });

  it("cannot be another person's, or unfinished", async () => {
    const pending = await upload();
    const theirs = await upload(sara);
    await completeFileUpload(theirs, sara);
    const { _id } = await start();
    for (const fileId of [pending, theirs]) {
      await expect(
        addMessage(_id, { direction: 'received', text: 'Hi', fileIds: [fileId] }, ali)
      ).rejects.toThrow(/could not be added/);
    }
    expect(await kinds(_id)).toEqual(['started', 'received']);
    await expect(completeFileUpload(pending, sara)).rejects.toMatchObject(code('NOT_FOUND'));
  });

  it('are removed when never sent, at the next upload', async () => {
    const old = await upload();
    await CorrespondenceFiles.updateAsync(old, {
      $set: { createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000) },
    });
    const recent = await upload();
    expect(await CorrespondenceFiles.findOneAsync(old)).toBeUndefined();
    expect(await CorrespondenceFiles.findOneAsync(recent)).toBeDefined();
  });

  it('refuses types that are not allowed', async () => {
    await expect(
      createFileUpload(
        { inboxId: general, fileName: 'a.exe', mimeType: 'application/x-msdownload', size: 1 },
        ali
      )
    ).rejects.toMatchObject(code('BAD_USER_INPUT'));
  });
});
