import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { People } from 'meteor/idreesia-common/server/collections/common';
import { Duties, KarkunInductions, Teams } from 'meteor/idreesia-common/server/collections/hr';

import { createKarkunDocument } from './karkun-documents';
import {
  cancelKarkunInduction,
  completeKarkunInductionItem,
  createKarkunInductionTemplate,
  getKarkunInduction,
  removeKarkunInductionTemplate,
  reopenKarkunInductionItem,
  startKarkunInduction,
  updateKarkunInductionTemplate,
} from './karkun-inductions';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const user = { _id: 'u1' };
const day = (text: string) => new Date(`${text}T00:00:00Z`);

const template = (
  name: string,
  dutyIds: string[],
  titles = ['Read the code of conduct', 'Duty briefing']
) =>
  createKarkunInductionTemplate(
    { name, dutyIds, items: titles.map(title => ({ title })), isActive: true },
    user
  );

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await Duties.insertAsync({ _id: 'medical', name: 'Medical', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'security', name: 'Security', isMehfilDuty: false } as any);
  await Duties.insertAsync({ _id: 'mehfil', name: 'Mehfil', isMehfilDuty: true } as any);
  await People.insertAsync({ _id: 'ali', isKarkun: true, sharedData: { name: 'Ali' } } as any);
  await People.insertAsync({ _id: 'omar', isKarkun: true, sharedData: { name: 'Omar' } } as any);
  await People.insertAsync({ _id: 'zaid', isKarkun: true, sharedData: { name: 'Zaid' } } as any);
  await People.insertAsync({ _id: 'visitor', sharedData: { name: 'Visitor' } } as any);
  await Teams.insertAsync({
    _id: 'medics',
    name: 'Medics',
    dutyId: 'medical',
    members: [{ karkunId: 'ali' }],
  } as any);
  await Teams.insertAsync({
    _id: 'gate',
    name: 'Gate',
    dutyId: 'security',
    members: [{ karkunId: 'omar' }],
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('karkun induction templates', () => {
  it('allows one default and one active template per duty', async () => {
    await template('General', []);
    await template('Medical', ['medical']);
    await expect(template('Other default', [])).rejects.toThrow(/already the default/);
    await expect(template('Medical 2', ['medical', 'security'])).rejects.toThrow(
      /already the active template/
    );
    await expect(template('Mehfil', ['mehfil'])).rejects.toThrow(/duties was not found/);
    await expect(
      createKarkunInductionTemplate(
        { name: 'Empty', dutyIds: ['security'], items: [], isActive: true },
        user
      )
    ).rejects.toThrow(/at least one item/);
  });

  it('checks linked karkun documents and courses', async () => {
    await expect(
      createKarkunInductionTemplate(
        { name: 'X', dutyIds: [], items: [{ title: 'Read', documentId: 'nope' }], isActive: true },
        user
      )
    ).rejects.toThrow(/documents was not found/);
    const document = await createKarkunDocument(
      { documentNo: 'KR-1', title: 'Code', category: 'code-of-conduct', reviewIntervalMonths: 12 },
      user
    );
    const created = await createKarkunInductionTemplate(
      {
        name: 'X',
        dutyIds: [],
        items: [{ title: 'Read', documentId: document!._id }],
        isActive: true,
      },
      user
    );
    expect(created!.items[0].documentId).toBe(document!._id);
  });

  it('can only remove an unused template', async () => {
    const general = await template('General', []);
    await startKarkunInduction('zaid', null, null, user);
    await expect(removeKarkunInductionTemplate(general!._id, user)).rejects.toThrow(
      /Mark it inactive instead/
    );
    await updateKarkunInductionTemplate(
      general!._id,
      { name: 'General', dutyIds: [], items: general!.items, isActive: false },
      user
    );
    const unused = await template('Unused', ['security']);
    expect(await removeKarkunInductionTemplate(unused!._id, user)).toBe(1);
  });
});

describe('karkun inductions', () => {
  it("starts from the karkun's duty template, else the default", async () => {
    await template('General', []);
    await template('Medical', ['medical'], ['First aid briefing']);
    const ali = await startKarkunInduction('ali', null, null, user);
    expect(ali).toMatchObject({ templateName: 'Medical', status: 'open' });
    expect(ali!.items.map(item => item.title)).toEqual(['First aid briefing']);
    const omar = await startKarkunInduction('omar', null, null, user);
    expect(omar!.templateName).toBe('General');
  });

  it('needs a karkun, a template, and only one open induction per karkun', async () => {
    await expect(startKarkunInduction('ali', null, null, user)).rejects.toThrow(
      /no active induction template/
    );
    await template('Medical', ['medical']);
    await expect(startKarkunInduction('omar', null, null, user)).rejects.toThrow(
      /no active induction template/
    );
    await expect(startKarkunInduction('visitor', null, null, user)).rejects.toThrow(
      /Only karkuns/
    );
    const first = await startKarkunInduction('ali', null, null, user);
    await expect(startKarkunInduction('ali', null, null, user)).rejects.toThrow(/already has/);
    await cancelKarkunInduction(first!._id, user);
    expect(await getKarkunInduction('ali')).toBeUndefined();
    await startKarkunInduction('ali', null, null, user);
    expect(await KarkunInductions.find({ personId: 'ali' }).countAsync()).toBe(2);
  });

  it('completes when every item is done, and refuses stale changes', async () => {
    await template('General', []);
    let induction = await startKarkunInduction('ali', null, day('2024-06-10'), user);
    const [first, second] = induction!.items;
    await expect(
      completeKarkunInductionItem(induction!._id, induction!.version, first._id, day('2024-06-01'), null, user)
    ).rejects.toThrow(/before the induction started/);
    induction = await completeKarkunInductionItem(
      induction!._id,
      induction!.version,
      first._id,
      null,
      'Read it',
      user
    );
    expect(induction!.status).toBe('open');
    // The version read before the first tick is stale now.
    await expect(
      completeKarkunInductionItem(induction!._id, induction!.version - 1, second._id, null, null, user)
    ).rejects.toMatchObject({ extensions: { code: 'CONFLICT' } });

    induction = await reopenKarkunInductionItem(induction!._id, induction!.version, first._id, user);
    expect(induction!.items[0].completedOn).toBeUndefined();
    induction = await completeKarkunInductionItem(
      induction!._id,
      induction!.version,
      first._id,
      null,
      null,
      user
    );
    induction = await completeKarkunInductionItem(
      induction!._id,
      induction!.version,
      second._id,
      null,
      null,
      user
    );
    expect(induction).toMatchObject({ status: 'completed' });
    expect(induction!.completedAt).toBeInstanceOf(Date);
    await expect(
      reopenKarkunInductionItem(induction!._id, induction!.version, first._id, user)
    ).rejects.toThrow(/no longer open/);
    await expect(cancelKarkunInduction(induction!._id, user)).rejects.toMatchObject({
      extensions: { code: 'CONFLICT' },
    });
  });
});
