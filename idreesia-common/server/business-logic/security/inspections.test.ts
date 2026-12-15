import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  SecurityAreas,
  SecurityBooths,
  SecurityIncidentCategories,
  SecurityIncidents,
  SecurityInspectionChecklists,
} from 'meteor/idreesia-common/server/collections/security';

import {
  cancelSecurityInspection as cancel,
  completeSecurityInspection as complete,
  createSecurityInspection as create,
  createSecurityInspectionChecklist as createChecklist,
  raiseSecurityIncidentFromInspectionFinding as raise,
  recordSecurityInspectionFinding as record,
  removeSecurityInspectionChecklist as removeChecklist,
  searchSecurityInspections as search,
  startSecurityInspection as start,
  updateSecurityInspection as update,
} from './inspections';

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };

const values = (extra: Record<string, unknown> = {}) => ({
  title: 'Night stay counter check',
  inspectionDate: new Date('2024-06-15T00:00:00Z'),
  boothId: 'booth',
  ...extra,
});

let checklistId: string;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await SecurityAreas.insertAsync({ _id: 'gate', name: 'Main Gate', isActive: true } as any);
  await SecurityBooths.insertAsync({
    _id: 'booth',
    name: 'Night Stay Counter',
    code: 'NS',
    boothType: 'night-stay-card',
  } as any);
  await SecurityIncidentCategories.insertAsync({
    _id: 'breach',
    name: 'Procedure breach',
    defaultSeverity: 'medium',
    isActive: true,
    systemKey: 'procedure-breach',
  } as any);
  const checklist = await createChecklist(
    {
      name: 'Booth check',
      isActive: true,
      items: [{ title: 'Scanner works' }, { title: 'Register filled', guidance: 'Every visitor' }],
    },
    user
  );
  checklistId = checklist!._id;
});

afterEach(() => {
  vi.useRealTimers();
});

describe('checklists', () => {
  it('needs items, and is kept while inspections use it', async () => {
    await expect(createChecklist({ name: 'Empty', isActive: true, items: [] }, user)).rejects.toThrow(
      'at least one item'
    );
    await create(checklistId, values(), user);
    await expect(removeChecklist(checklistId, user)).rejects.toThrow('inactive');
  });
});

describe('inspections', () => {
  it('copies the checklist, records findings and raises an incident from a failure', async () => {
    await expect(create(checklistId, values({ boothId: null }), user)).rejects.toThrow('booth or the area');
    const inspection = await create(checklistId, values({ areaId: 'gate' }), user);
    expect(inspection).toMatchObject({
      inspectionNo: 'SEC-INS-2024-0001',
      status: 'planned',
      checklistName: 'Booth check',
    });
    expect(inspection!.findings.map(item => item.title)).toEqual(['Scanner works', 'Register filled']);
    const [scanner, register] = inspection!.findings;

    await expect(record(inspection!._id, scanner._id, 'pass', null, user)).rejects.toThrow('in progress');
    await start(inspection!._id, user);
    await record(inspection!._id, scanner._id, 'pass', null, user);
    await record(inspection!._id, register._id, 'fail', 'Half the night empty', user);
    await expect(record(inspection!._id, register._id, 'maybe', null, user)).rejects.toThrow('result');

    await expect(raise(inspection!._id, scanner._id, { severity: 'low' }, all, user)).rejects.toThrow(
      'failed finding'
    );
    const incident = await raise(inspection!._id, register._id, { severity: 'medium' }, all, user);
    expect(incident).toMatchObject({
      categoryId: 'breach',
      source: 'inspection',
      sourceRefId: inspection!._id,
      boothId: 'booth',
      areaId: 'gate',
      description: 'Half the night empty',
      title: 'SEC-INS-2024-0001: Register filled',
    });
    await expect(raise(inspection!._id, register._id, { severity: 'medium' }, all, user)).rejects.toThrow(
      'already raised'
    );
    await expect(record(inspection!._id, register._id, 'pass', null, user)).rejects.toThrow('stays failed');

    const done = await complete(inspection!._id, user);
    expect(done!.status).toBe('completed');
    expect(done!.findings[1].incidentId).toBe(incident!._id);
    await expect(cancel(inspection!._id, 'Late', user)).rejects.toThrow('can no longer');
    await expect(update(inspection!._id, done!.version, values(), user)).rejects.toThrow('can no longer');

    expect((await search({ withFailures: true })).totalResults).toBe(1);
    expect(await SecurityIncidents.find({ source: 'inspection' }).countAsync()).toBe(1);
  });

  it('completes only once every finding has a result, and cancels with a reason', async () => {
    const inspection = await create(checklistId, values(), user);
    await start(inspection!._id, user);
    await expect(complete(inspection!._id, user)).rejects.toThrow('2 left');
    await expect(cancel(inspection!._id, ' ', user)).rejects.toThrow('why');
    expect(await cancel(inspection!._id, 'Booth closed', user)).toMatchObject({ status: 'cancelled' });
  });

  it('keeps planned inspections on their own copy of the checklist', async () => {
    const inspection = await create(checklistId, values(), user);
    await SecurityInspectionChecklists.updateAsync(checklistId, { $set: { isActive: false } });
    await expect(create(checklistId, values(), user)).rejects.toThrow('inactive');
    expect(inspection!.findings).toHaveLength(2);
  });
});
