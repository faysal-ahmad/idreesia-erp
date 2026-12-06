import { endOfDay, startOfDay } from 'date-fns';
import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { KarkunInductionStatus } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunDocuments,
  KarkunInductions,
  KarkunInductionTemplates,
  KarkunTrainingCourses,
  type KarkunInductionItem,
  type KarkunInductionTemplateDocument,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { moveStatus } from '../purchasing/internal';
import { hrError } from '../hr-common/errors';
import {
  cleanText,
  parseHrDate,
  requireText,
  type ActingUser,
} from '../hr-common/internal';
import { CURRENT_KARKUN_SELECTOR, loadKarkunDutyIds } from './karkun-competences';

/*
 * Induction: the checklist HR takes a karkun through (read the code of
 * conduct, the duty briefing, attend first aid training...). Kept apart from
 * the HR - Employees inductions.
 *
 * Templates (Setup → Induction Templates) say what's on it for which duties;
 * a template with no duties is the default for karkuns whose duties have no
 * template of their own. Karkuns have no hiring event, so HR starts each
 * induction. The template's items are copied, so later template changes don't
 * alter inductions already under way. It completes when every item is done.
 */

type DateInput = string | number | Date | null | undefined;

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

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

export interface KarkunInductionTemplateValues {
  name: string;
  dutyIds?: string[] | null;
  items: {
    _id?: string | null;
    title: string;
    documentId?: string | null;
    courseId?: string | null;
  }[];
  isActive: boolean;
}

async function cleanTemplate(values: KarkunInductionTemplateValues, exceptId?: string) {
  const name = requireText(values.name, 'Name');
  const dutyIds = [...new Set((values.dutyIds ?? []).filter(Boolean))];
  const duties = await Duties.find(
    { _id: { $in: dutyIds } },
    { fields: { isMehfilDuty: 1 } }
  ).fetchAsync();
  if (duties.length !== dutyIds.length || duties.some(duty => duty.isMehfilDuty)) {
    throw hrError('NOT_FOUND', 'One of the duties was not found.');
  }
  const items = (values.items ?? []).map(item => {
    const documentId = cleanText(item.documentId) ?? null;
    const courseId = cleanText(item.courseId) ?? null;
    if (documentId && courseId) {
      throw hrError('BAD_USER_INPUT', 'An item can be a document or a course, not both.');
    }
    return {
      _id: cleanText(item._id) ?? Random.id(),
      title: requireText(item.title, 'Each item'),
      ...(documentId ? { documentId } : {}),
      ...(courseId ? { courseId } : {}),
    };
  });
  if (!items.length) throw hrError('BAD_USER_INPUT', 'Add at least one item.');
  const documentIds = [...new Set(items.map(item => item.documentId).filter(Boolean))] as string[];
  if (
    (await KarkunDocuments.find({ _id: { $in: documentIds } }).countAsync()) !==
    documentIds.length
  ) {
    throw hrError('NOT_FOUND', 'One of the documents was not found.');
  }
  const courseIds = [...new Set(items.map(item => item.courseId).filter(Boolean))] as string[];
  if (
    (await KarkunTrainingCourses.find({ _id: { $in: courseIds } }).countAsync()) !==
    courseIds.length
  ) {
    throw hrError('NOT_FOUND', 'One of the courses was not found.');
  }

  const isActive = !!values.isActive;
  if (isActive) {
    // Each duty has at most one active template, and there is one default.
    const others = await KarkunInductionTemplates.find({
      isActive: true,
      ...(exceptId ? { _id: { $ne: exceptId } } : {}),
    }).fetchAsync();
    if (!dutyIds.length) {
      const otherDefault = others.find(template => !template.dutyIds.length);
      if (otherDefault) {
        throw hrError(
          'CONFLICT',
          `${otherDefault.name} is already the default template. Give this one duties, or deactivate that one.`
        );
      }
    } else {
      const clash = others.find(template =>
        template.dutyIds.some(dutyId => dutyIds.includes(dutyId))
      );
      if (clash) {
        throw hrError(
          'CONFLICT',
          `${clash.name} is already the active template for one of these duties.`
        );
      }
    }
  }
  return { name, dutyIds, items, isActive };
}

export async function createKarkunInductionTemplate(
  values: KarkunInductionTemplateValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const doc = await cleanTemplate(values);
    const date = new Date();
    const _id = await KarkunInductionTemplates.insertAsync({
      ...doc,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_INDUCTION_TEMPLATE, _id, OperationType.CREATE, user, doc);
    return KarkunInductionTemplates.findOneAsync(_id);
  });
}

export async function updateKarkunInductionTemplate(
  _id: string,
  values: KarkunInductionTemplateValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    if (!(await KarkunInductionTemplates.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That template was not found.');
    }
    const doc = await cleanTemplate(values, _id);
    await KarkunInductionTemplates.updateAsync(_id, {
      $set: { ...doc, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_KARKUN_INDUCTION_TEMPLATE, _id, OperationType.UPDATE, user, doc);
    return KarkunInductionTemplates.findOneAsync(_id);
  });
}

export async function countKarkunInductionTemplateUses(templateId: string) {
  return KarkunInductions.find({ templateId }).countAsync();
}

/** Removes an unused template; a used one can only be deactivated. */
export async function removeKarkunInductionTemplate(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countKarkunInductionTemplateUses(_id)) > 0) {
      throw hrError(
        'CONFLICT',
        'Inductions were started from this template. Mark it inactive instead.'
      );
    }
    const removed = await KarkunInductionTemplates.removeAsync(_id);
    if (removed) {
      await audit(EntityType.HR_KARKUN_INDUCTION_TEMPLATE, _id, OperationType.DELETE, user, {});
    }
    return removed;
  });
}

/**
 * The active template for a karkun on these duties: the first (by name) of
 * their duties' templates, or else the default.
 */
export async function findKarkunInductionTemplateForDuties(
  dutyIds: string[]
): Promise<KarkunInductionTemplateDocument | undefined> {
  const active = await KarkunInductionTemplates.find(
    { isActive: true },
    { sort: { name: 1 } }
  ).fetchAsync();
  return (
    active.find(template => template.dutyIds.some(dutyId => dutyIds.includes(dutyId))) ??
    active.find(template => !template.dutyIds.length)
  );
}

// ---------------------------------------------------------------------------
// Inductions
// ---------------------------------------------------------------------------

/**
 * Starts a karkun's induction. The template defaults to their duties' (the
 * duties of the teams they are on), else the default template.
 */
export async function startKarkunInduction(
  personId: string,
  templateId: string | null | undefined,
  startedOn: DateInput,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const person = await People.findOneAsync(
      { _id: personId, ...CURRENT_KARKUN_SELECTOR },
      { fields: { _id: 1 } }
    );
    if (!person) throw hrError('BAD_USER_INPUT', 'Only karkuns can have an induction.');
    if (
      await KarkunInductions.findOneAsync({ personId, status: KarkunInductionStatus.OPEN })
    ) {
      throw hrError('CONFLICT', 'This karkun already has an induction under way.');
    }
    const template = templateId
      ? await KarkunInductionTemplates.findOneAsync({ _id: templateId, isActive: true })
      : await findKarkunInductionTemplateForDuties(
          (await loadKarkunDutyIds([personId])).get(personId) ?? []
        );
    if (!template) {
      throw hrError('NOT_FOUND', 'There is no active induction template for this karkun.');
    }
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseHrDate(startedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'The start date can not be in the future.');
    }
    const now = new Date();
    const _id = await KarkunInductions.insertAsync({
      personId,
      templateId: template._id,
      templateName: template.name,
      startedOn: date,
      items: template.items.map(item => ({ ...item })),
      status: KarkunInductionStatus.OPEN,
      version: 1,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_INDUCTION, _id, OperationType.CREATE, user, {
      personId,
      templateId: template._id,
      startedOn: date,
    });
    return KarkunInductions.findOneAsync(_id);
  });
}

async function requireOpenInduction(_id: string, version: number) {
  const induction = await KarkunInductions.findOneAsync(_id);
  if (!induction) throw hrError('NOT_FOUND', 'That induction was not found.');
  if (induction.status !== KarkunInductionStatus.OPEN) {
    throw hrError('CONFLICT', 'This induction is no longer open.');
  }
  if (induction.version !== version) {
    throw hrError('CONFLICT', 'This induction was changed by someone else. Reload and try again.');
  }
  return induction;
}

/** Saves an open induction's items, if no one changed it meanwhile. */
async function saveItems(
  _id: string,
  version: number,
  items: KarkunInductionItem[],
  extra: Record<string, unknown>,
  user: ActingUser
) {
  const changed = await KarkunInductions.updateAsync(
    { _id: { $eq: _id }, version: { $eq: version }, status: KarkunInductionStatus.OPEN },
    {
      $set: { items, ...extra, updatedAt: new Date(), updatedBy: user._id },
      $inc: { version: 1 },
    }
  );
  if (!changed) {
    throw hrError('CONFLICT', 'This induction was changed by someone else. Reload and try again.');
  }
}

/** Ticks off an item; the induction completes when every item is done. */
export async function completeKarkunInductionItem(
  _id: string,
  version: number,
  itemId: string,
  completedOn: DateInput,
  remarks: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const induction = await requireOpenInduction(_id, version);
    const item = induction.items.find(entry => entry._id === itemId);
    if (!item) throw hrError('NOT_FOUND', 'That item was not found.');
    if (item.completedOn) throw hrError('CONFLICT', `${item.title} is already done.`);
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseHrDate(completedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    if (date < induction.startedOn) {
      throw hrError('BAD_USER_INPUT', 'The date can not be before the induction started.');
    }
    const note = cleanText(remarks) ?? null;
    const items = induction.items.map(entry =>
      entry._id === itemId
        ? { ...entry, completedOn: date, completedBy: user._id, ...(note ? { remarks: note } : {}) }
        : entry
    );
    const done = items.every(entry => entry.completedOn);
    await saveItems(
      _id,
      version,
      items,
      done ? { status: KarkunInductionStatus.COMPLETED, completedAt: new Date() } : {},
      user
    );
    await audit(EntityType.HR_KARKUN_INDUCTION, _id, OperationType.UPDATE, user, {
      completedItem: item.title,
      completedOn: date,
      ...(done ? { status: KarkunInductionStatus.COMPLETED } : {}),
    });
    return KarkunInductions.findOneAsync(_id);
  });
}

/** Unticks an item ticked by mistake, while the induction is open. */
export async function reopenKarkunInductionItem(
  _id: string,
  version: number,
  itemId: string,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const induction = await requireOpenInduction(_id, version);
    const item = induction.items.find(entry => entry._id === itemId);
    if (!item) throw hrError('NOT_FOUND', 'That item was not found.');
    if (!item.completedOn) throw hrError('CONFLICT', `${item.title} is not done yet.`);
    // The item as it was on the template, without its completion.
    const items = induction.items.map(entry =>
      entry._id === itemId
        ? {
            _id: entry._id,
            title: entry.title,
            ...(entry.documentId ? { documentId: entry.documentId } : {}),
            ...(entry.courseId ? { courseId: entry.courseId } : {}),
          }
        : entry
    );
    await saveItems(_id, version, items, {}, user);
    await audit(EntityType.HR_KARKUN_INDUCTION, _id, OperationType.UPDATE, user, {
      reopenedItem: item.title,
    });
    return KarkunInductions.findOneAsync(_id);
  });
}

/** Abandons an open induction (started by mistake, or no longer needed). */
export async function cancelKarkunInduction(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if (!(await KarkunInductions.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That induction was not found.');
    }
    await moveStatus(
      KarkunInductions as never,
      _id,
      [KarkunInductionStatus.OPEN],
      { status: KarkunInductionStatus.CANCELLED, cancelledAt: new Date(), cancelledBy: user._id },
      user,
      'This induction'
    );
    await audit(EntityType.HR_KARKUN_INDUCTION, _id, OperationType.UPDATE, user, {
      status: KarkunInductionStatus.CANCELLED,
    });
    return KarkunInductions.findOneAsync(_id);
  });
}

/** The karkun's latest induction that wasn't cancelled. */
export async function getKarkunInduction(personId: string) {
  return KarkunInductions.findOneAsync(
    { personId, status: { $ne: KarkunInductionStatus.CANCELLED } },
    { sort: { startedOn: -1, createdAt: -1 } }
  );
}
