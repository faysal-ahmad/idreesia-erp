import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  Users,
} from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceConversations,
  CorrespondenceCustomers,
  CorrespondenceEntries,
  CorrespondenceFiles,
  CorrespondenceThreads,
} from 'meteor/idreesia-common/server/collections/correspondence';

import {
  addMessage,
  closeThread,
  completeFileUpload,
  createCorrespondenceIndexes,
  createCustomer,
  createFileUpload,
  createInbox,
  createIssueCategory,
  discardFileUpload,
  findCustomers,
  forwardThread,
  getFileDownload,
  getTimeline,
  listCustomerConversations,
  listThreads,
  reopenThread,
  removeIssueCategory,
  searchAllConversations,
  searchConversations,
  startConversation,
  updateCustomer,
  updateInbox,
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

const hello = { direction: 'received' as const, text: 'Assalam o alaikum' };

const start = async ({
  mobileNumber = '0300 1234567',
  customerName = 'Bilal',
  issueCategoryIds = [donations],
  message = hello,
  inboxId = general,
  ...overrides
}: Record<string, unknown> = {}) =>
  startConversation(
    {
      customerId: await person(mobileNumber as string, customerName as string),
      threads: (issueCategoryIds as string[]).map(issueCategoryId => ({
        issueCategoryId,
        inboxId: inboxId as string,
        message: message as typeof hello,
      })),
      ...overrides,
    },
    ali
  );

/** The first (or only) thread of a new conversation. */
const startThread = async (overrides?: Record<string, unknown>) =>
  (await listThreads((await start(overrides))._id))[0];

const byAli = { type: 'user' as const, user: ali };

const code = (value: string) => ({ extensions: { code: value } });

const kinds = async (threadId: string) =>
  (await getTimeline(threadId)).map(entry => entry.actionType ?? entry.direction);

const closeAll = async (conversationId: string) => {
  for (const { _id, status } of await listThreads(conversationId)) {
    if (status === 'active') await closeThread({ threadId: _id }, byAli);
  }
};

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
  it('adds a thread for each issue category, with its first two entries', async () => {
    const conversation = await start({ issueCategoryIds: [complaints, donations] });
    expect(conversation).toMatchObject({ status: 'active', questionnaireAnswers: [] });
    expect(conversation.conversationNumber).toMatch(/^COR-\d{4}-0001$/);
    const threads = await listThreads(conversation._id);
    expect(threads).toMatchObject([
      { issueCategoryId: complaints, inboxId: general, status: 'active', version: 2 },
      { issueCategoryId: donations, inboxId: general, status: 'active', version: 2 },
    ]);
    expect(await getTimeline(threads[0]._id)).toMatchObject([
      {
        sequence: 1,
        actionType: 'started',
        inboxName: 'General',
        categoryName: 'Complaints',
        createdBy: 'ali',
      },
      { sequence: 2, direction: 'received', text: 'Assalam o alaikum', createdByName: 'Ali' },
    ]);
  });

  it('sends each issue category to its own inbox', async () => {
    const { _id } = await start({
      threads: [
        { issueCategoryId: donations, inboxId: finance, message: hello },
        { issueCategoryId: complaints, inboxId: general, message: hello },
      ],
    });
    expect(await listThreads(_id)).toMatchObject([
      { issueCategoryId: donations, inboxId: finance },
      { issueCategoryId: complaints, inboxId: general },
    ]);
  });

  it('is refused while the person has an active one, naming it', async () => {
    const { conversationNumber } = await start({ inboxId: finance });
    await expect(
      start({ mobileNumber: '+92 300 1234567', issueCategoryIds: [complaints] })
    ).rejects.toThrow(`Bilal already has an active conversation (${conversationNumber})`);
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(1);
  });

  it('lets only one of two started at the same moment through', async () => {
    await person('0300 1234567', 'Bilal');
    const results = await Promise.allSettled([
      start(),
      start({ inboxId: finance, issueCategoryIds: [complaints] }),
    ]);
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.find(result => result.status === 'rejected')).toMatchObject({
      reason: code('CONFLICT'),
    });
    expect(await CorrespondenceConversations.find({}).countAsync()).toBe(1);
    expect(await CorrespondenceThreads.find({}).countAsync()).toBe(1);
  });

  it('is allowed again once the last is closed, keeping the customer', async () => {
    const first = await start();
    await closeAll(first._id);
    const second = await start();
    expect(second.customerId).toBe(first.customerId);
    expect(second.conversationNumber).toMatch(/0002$/);
  });

  it('saves nothing when it is refused', async () => {
    await expect(start({ message: { ...hello, text: '  ' } })).rejects.toMatchObject(
      code('BAD_USER_INPUT')
    );
    await expect(start({ customerId: 'nope' })).rejects.toMatchObject(code('NOT_FOUND'));
    await expect(start({ issueCategoryIds: [] })).rejects.toThrow(/needs an issue category/);
    await expect(start({ issueCategoryIds: [donations, donations] })).rejects.toThrow(/twice/);
    await expect(start({ issueCategoryIds: [donations, 'nope'] })).rejects.toThrow(
      /category was not found/
    );
    // The first thread is fine; the second is not.
    await expect(
      start({
        threads: [
          { issueCategoryId: donations, inboxId: general, message: hello },
          {
            issueCategoryId: complaints,
            inboxId: finance,
            message: { ...hello, fileIds: ['nope'] },
          },
        ],
      })
    ).rejects.toThrow(/file could not be added/);
    await updateInbox(general, { name: 'General', isActive: false }, ali);
    await expect(start()).rejects.toThrow(/General is inactive/);
    for (const collection of [
      CorrespondenceConversations,
      CorrespondenceThreads,
      CorrespondenceEntries,
    ]) {
      expect(await collection.find({}).countAsync()).toBe(0);
    }
  });
});

describe('issue categories', () => {
  it('cannot be deleted once used', async () => {
    await start();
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
    const first = await start({ issueCategoryIds: [complaints] });
    await closeAll(first._id);
    const second = await start({ inboxId: finance });

    const history = await listCustomerConversations(second.customerId);
    expect(history.map(item => [item._id, item.status])).toEqual([
      [second._id, 'active'],
      [first._id, 'closed'],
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

  it('lists a conversation once, while a thread in the inbox is active', async () => {
    const { _id } = await start({ issueCategoryIds: [donations, complaints] });
    const [donation, complaint] = await listThreads(_id);
    const count = async (inboxId: string, issueCategoryId?: string) => {
      const { data, totalResults } = await searchConversations({ inboxId, issueCategoryId });
      expect(data).toHaveLength(totalResults);
      return totalResults;
    };
    expect(await count(general)).toBe(1);
    await forwardThread({ threadId: complaint._id, inboxId: finance, version: 2 }, ali);
    expect([await count(general), await count(finance)]).toEqual([1, 1]);
    expect(await count(general, donations)).toBe(1);
    expect(await count(general, complaints)).toBe(0);

    // Finance is still working on it, but General is done.
    const { version } = await closeThread({ threadId: donation._id }, byAli);
    expect([await count(general), await count(finance)]).toEqual([0, 1]);
    await reopenThread({ threadId: donation._id, version }, ali);
    expect(await count(general)).toBe(1);
  });
});

describe('all conversations', () => {
  it('are listed together, last started first, also when they left every inbox', async () => {
    const first = await start({ issueCategoryIds: [donations, complaints] });
    const [donation, complaint] = await listThreads(first._id);
    await forwardThread({ threadId: complaint._id, inboxId: finance, version: 2 }, ali);
    const inInbox = async (inboxId: string) => (await searchConversations({ inboxId })).totalResults;
    const all = async (filter = {}) =>
      (await searchAllConversations(filter)).data.map(item => item._id);
    await closeThread({ threadId: donation._id }, byAli);
    // Finance is still working on it.
    expect([await inInbox(general), await inInbox(finance)]).toEqual([0, 1]);
    await closeThread({ threadId: complaint._id }, byAli);
    expect([await inInbox(general), await inInbox(finance)]).toEqual([0, 0]);

    const second = await start({ mobileNumber: '0300 7654321', customerName: 'Hamza' });
    expect(await all()).toEqual([second._id, first._id]);
    expect(await all({ status: 'active' })).toEqual([second._id]);
    expect(await all({ status: 'closed' })).toEqual([first._id]);
    expect(await all({ pageSize: '1', pageIndex: '1' })).toEqual([first._id]);
  });

  it('are found by text, inbox, issue category and dates', async () => {
    const customer = await createCustomer(
      { name: 'Omar', mobileNumber: '03001112223', cnicNumber: '3520212345671' },
      ali
    );
    const { _id, conversationNumber } = await start({
      customerId: customer._id,
      issueCategoryIds: [donations, complaints],
      message: { ...hello, text: 'رسید چاہیے' },
    });
    const complaint = (await listThreads(_id))[1];
    await forwardThread({ threadId: complaint._id, inboxId: finance, version: 2 }, ali);
    await closeAll(_id);
    const count = async (filter: Record<string, string>) =>
      (await searchAllConversations(filter)).totalResults;

    for (const searchText of [conversationNumber, 'omar', '0300-111', '35202-1234', '3520212', 'رسید']) {
      expect(await count({ searchText }), searchText).toBe(1);
    }
    expect(await count({ searchText: 'Hamza' })).toBe(0);
    expect(await count({ inboxId: finance })).toBe(1);
    // Both must be true of the same thread.
    expect(await count({ inboxId: finance, issueCategoryId: complaints })).toBe(1);
    expect(await count({ inboxId: finance, issueCategoryId: donations })).toBe(0);
    const before = String(Date.now() - 60_000);
    const after = String(Date.now() + 60_000);
    expect(await count({ closedFrom: before, closedTo: after })).toBe(1);
    expect(await count({ closedTo: before })).toBe(0);
    expect(await count({ startedFrom: after })).toBe(0);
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

  it('are attached with the message and follow the thread', async () => {
    const fileId = await upload();
    await completeFileUpload(fileId, ali);
    // Until it is sent, only its uploader can open it.
    await expect(getFileDownload(fileId, sara)).rejects.toMatchObject(code('NOT_FOUND'));
    expect(await getFileDownload(fileId, ali)).toMatchObject({ fileName: 'receipt.pdf' });
    const { _id, version } = await startThread({
      message: { direction: 'received', fileIds: [fileId] },
    });
    expect((await getTimeline(_id)).at(-1)?.files).toMatchObject([
      { _id: fileId, fileName: 'receipt.pdf' },
    ]);
    await expect(discardFileUpload(fileId, ali)).rejects.toMatchObject(code('NOT_FOUND'));
    await forwardThread({ threadId: _id, inboxId: finance, version }, ali);
    expect(await getFileDownload(fileId, sara)).toMatchObject({ fileName: 'receipt.pdf' });
  });

  it("cannot be another person's, or unfinished", async () => {
    const pending = await upload();
    const theirs = await upload(sara);
    await completeFileUpload(theirs, sara);
    const { _id } = await startThread();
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
