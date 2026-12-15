import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  DEFAULT_SECURITY_INCIDENT_CATEGORIES,
  SECURITY_INCIDENT_SEVERITIES,
} from 'meteor/idreesia-common/constants/security/incidents';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  SecurityAreas,
  SecurityIncidentCategories,
  SecurityIncidents,
} from 'meteor/idreesia-common/server/collections/security';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import { cleanText, requireText, setAndUnset, type ActingUser } from './internal';

/*
 * The incident setup lists (Security → Administration): incident categories
 * and security areas. A category or area an incident uses can't be deleted,
 * only made inactive; system categories can't be deleted at all.
 */

const audit = (
  entityType: string,
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

interface NamedCollection {
  findOneAsync(selector: object): Promise<{ name: string } | undefined>;
}

async function assertUniqueName(
  collection: NamedCollection,
  name: string,
  what: string,
  exceptId?: string
) {
  const existing = await collection.findOneAsync({
    name: { $regex: `^${escapeRegExp(name)}$`, $options: 'i' },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (existing) {
    throw securityError('CONFLICT', `There is already ${what} called ${existing.name}.`);
  }
}

// ---------------------------------------------------------------------------
// Incident categories
// ---------------------------------------------------------------------------

export interface SecurityIncidentCategoryValues {
  name: string;
  description?: string | null;
  defaultSeverity: string;
  isActive: boolean;
}

function cleanCategory(values: SecurityIncidentCategoryValues) {
  if (!(SECURITY_INCIDENT_SEVERITIES as string[]).includes(values.defaultSeverity)) {
    throw securityError('BAD_USER_INPUT', 'Please choose the default severity.');
  }
  return {
    name: requireText(values.name, 'Name'),
    description: cleanText(values.description) ?? null,
    defaultSeverity: values.defaultSeverity,
    isActive: !!values.isActive,
  };
}

export async function createSecurityIncidentCategory(
  values: SecurityIncidentCategoryValues,
  user: ActingUser
) {
  const doc = cleanCategory(values);
  return runInTransaction(async () => {
    await assertUniqueName(SecurityIncidentCategories, doc.name, 'a category');
    const date = new Date();
    const { $set } = setAndUnset(doc);
    const _id = await SecurityIncidentCategories.insertAsync({
      ...($set as typeof doc),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.SECURITY_INCIDENT_CATEGORY, _id, OperationType.CREATE, user, $set);
    return SecurityIncidentCategories.findOneAsync(_id);
  });
}

export async function updateSecurityIncidentCategory(
  _id: string,
  values: SecurityIncidentCategoryValues,
  user: ActingUser
) {
  const doc = cleanCategory(values);
  return runInTransaction(async () => {
    const existing = await SecurityIncidentCategories.findOneAsync({ _id: { $eq: _id } });
    if (!existing) throw securityError('NOT_FOUND', 'That category was not found.');
    await assertUniqueName(SecurityIncidentCategories, doc.name, 'a category', _id);
    const { $set, $unset } = setAndUnset(doc);
    await SecurityIncidentCategories.updateAsync(
      { _id: { $eq: _id } },
      {
        $set: { ...$set, updatedAt: new Date(), updatedBy: user._id },
        ...(Object.keys($unset).length ? { $unset } : {}),
      }
    );
    await audit(EntityType.SECURITY_INCIDENT_CATEGORY, _id, OperationType.UPDATE, user, $set);
    return SecurityIncidentCategories.findOneAsync(_id);
  });
}

/** How many incidents use each category. */
export async function countSecurityIncidentCategoryUses(categoryIds: string[]) {
  const counts = new Map<string, number>();
  if (!categoryIds.length) return counts;
  const incidents = await SecurityIncidents.find(
    { categoryId: { $in: categoryIds } },
    { fields: { categoryId: 1 } }
  ).fetchAsync();
  incidents.forEach(item =>
    counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1)
  );
  return counts;
}

export async function removeSecurityIncidentCategory(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const existing = await SecurityIncidentCategories.findOneAsync({ _id: { $eq: _id } });
    if (!existing) throw securityError('NOT_FOUND', 'That category was not found.');
    if (existing.systemKey) {
      throw securityError('CONFLICT', `${existing.name} is used by the system and can't be deleted.`);
    }
    if (await SecurityIncidents.findOneAsync({ categoryId: { $eq: _id } })) {
      throw securityError(
        'CONFLICT',
        `${existing.name} is used by incidents. Make it inactive instead.`
      );
    }
    await SecurityIncidentCategories.removeAsync({ _id: { $eq: _id } });
    await audit(EntityType.SECURITY_INCIDENT_CATEGORY, _id, OperationType.DELETE, user, {
      name: existing.name,
    });
    return 1;
  });
}

/** Adds the default categories, unless there are categories already. */
export async function seedSecurityIncidentCategories(user: ActingUser) {
  if (await SecurityIncidentCategories.findOneAsync({})) return;
  const date = new Date();
  for (const category of DEFAULT_SECURITY_INCIDENT_CATEGORIES) {
    await SecurityIncidentCategories.insertAsync({
      ...category,
      isActive: true,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
  }
}

// ---------------------------------------------------------------------------
// Security areas
// ---------------------------------------------------------------------------

export interface SecurityAreaValues {
  name: string;
  description?: string | null;
  isActive: boolean;
}

function cleanArea(values: SecurityAreaValues) {
  return {
    name: requireText(values.name, 'Name'),
    description: cleanText(values.description) ?? null,
    isActive: !!values.isActive,
  };
}

export async function createSecurityArea(values: SecurityAreaValues, user: ActingUser) {
  const doc = cleanArea(values);
  return runInTransaction(async () => {
    await assertUniqueName(SecurityAreas, doc.name, 'an area');
    const date = new Date();
    const { $set } = setAndUnset(doc);
    const _id = await SecurityAreas.insertAsync({
      ...($set as typeof doc),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.SECURITY_AREA, _id, OperationType.CREATE, user, $set);
    return SecurityAreas.findOneAsync(_id);
  });
}

export async function updateSecurityArea(_id: string, values: SecurityAreaValues, user: ActingUser) {
  const doc = cleanArea(values);
  return runInTransaction(async () => {
    const existing = await SecurityAreas.findOneAsync({ _id: { $eq: _id } });
    if (!existing) throw securityError('NOT_FOUND', 'That area was not found.');
    await assertUniqueName(SecurityAreas, doc.name, 'an area', _id);
    const { $set, $unset } = setAndUnset(doc);
    await SecurityAreas.updateAsync(
      { _id: { $eq: _id } },
      {
        $set: { ...$set, updatedAt: new Date(), updatedBy: user._id },
        ...(Object.keys($unset).length ? { $unset } : {}),
      }
    );
    await audit(EntityType.SECURITY_AREA, _id, OperationType.UPDATE, user, $set);
    return SecurityAreas.findOneAsync(_id);
  });
}

/** How many incidents happened in each area. */
export async function countSecurityAreaUses(areaIds: string[]) {
  const counts = new Map<string, number>();
  if (!areaIds.length) return counts;
  const incidents = await SecurityIncidents.find(
    { areaId: { $in: areaIds } },
    { fields: { areaId: 1 } }
  ).fetchAsync();
  incidents.forEach(item => {
    if (item.areaId) counts.set(item.areaId, (counts.get(item.areaId) ?? 0) + 1);
  });
  return counts;
}

export async function removeSecurityArea(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const existing = await SecurityAreas.findOneAsync({ _id: { $eq: _id } });
    if (!existing) throw securityError('NOT_FOUND', 'That area was not found.');
    if (await SecurityIncidents.findOneAsync({ areaId: { $eq: _id } })) {
      throw securityError('CONFLICT', `${existing.name} is used by incidents. Make it inactive instead.`);
    }
    await SecurityAreas.removeAsync({ _id: { $eq: _id } });
    await audit(EntityType.SECURITY_AREA, _id, OperationType.DELETE, user, { name: existing.name });
    return 1;
  });
}
