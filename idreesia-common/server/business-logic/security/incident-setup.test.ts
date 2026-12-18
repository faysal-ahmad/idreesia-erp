import { describe, expect, it } from 'vitest';

import {
  SecurityIncidentCategories,
  SecurityIncidents,
} from 'meteor/idreesia-common/server/collections/security';

import {
  createSecurityArea,
  createSecurityIncidentCategory,
  removeSecurityArea,
  removeSecurityIncidentCategory,
  seedSecurityIncidentCategories,
  updateSecurityIncidentCategory,
} from './incident-setup';

const user = { _id: 'u1' };

describe('incident categories', () => {
  it('keeps names unique and checks the default severity', async () => {
    const category = await createSecurityIncidentCategory(
      { name: 'Theft', defaultSeverity: 'medium', isActive: true },
      user
    );
    await expect(
      createSecurityIncidentCategory({ name: ' theft ', defaultSeverity: 'low', isActive: true }, user)
    ).rejects.toThrow(/already/);
    await expect(
      updateSecurityIncidentCategory(
        category!._id,
        { name: 'Theft', defaultSeverity: 'huge', isActive: true },
        user
      )
    ).rejects.toThrow(/severity/);
  });

  it('can not delete one that is used, or one the system relies on', async () => {
    await seedSecurityIncidentCategories(user);
    const breach = await SecurityIncidentCategories.findOneAsync({ systemKey: 'procedure-breach' });
    await expect(removeSecurityIncidentCategory(breach!._id, user)).rejects.toThrow(/system/);

    const used = await createSecurityIncidentCategory(
      { name: 'Used', defaultSeverity: 'low', isActive: true },
      user
    );
    await (SecurityIncidents.rawCollection() as any).insertOne({ _id: 'i1', categoryId: used!._id } as any);
    await expect(removeSecurityIncidentCategory(used!._id, user)).rejects.toThrow(/inactive/);

    const unused = await createSecurityIncidentCategory(
      { name: 'Unused', defaultSeverity: 'low', isActive: true },
      user
    );
    expect(await removeSecurityIncidentCategory(unused!._id, user)).toBe(1);
  });

  it('seeds the defaults only once', async () => {
    await seedSecurityIncidentCategories(user);
    const count = await SecurityIncidentCategories.find({}).countAsync();
    expect(count).toBeGreaterThan(5);
    await seedSecurityIncidentCategories(user);
    expect(await SecurityIncidentCategories.find({}).countAsync()).toBe(count);
  });
});

describe('security areas', () => {
  it('can not delete one that an incident happened in', async () => {
    const area = await createSecurityArea({ name: 'Main Gate', isActive: true }, user);
    await expect(createSecurityArea({ name: 'main gate', isActive: true }, user)).rejects.toThrow(
      /already/
    );
    await (SecurityIncidents.rawCollection() as any).insertOne({ _id: 'i1', areaId: area!._id } as any);
    await expect(removeSecurityArea(area!._id, user)).rejects.toThrow(/inactive/);
  });
});
