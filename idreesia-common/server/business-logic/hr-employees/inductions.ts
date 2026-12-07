import { endOfDay, startOfDay } from 'date-fns';
import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { InductionStatus } from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  HrDocuments,
  Inductions,
  InductionTemplates,
  Jobs,
  TrainingCourses,
  type InductionTemplateDocument,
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
import { CURRENT_EMPLOYEE_SELECTOR } from './employee-competences';

/*
 * Induction: the checklist a new employee goes through (read the code of
 * conduct, safety briefing, meet the team...).
 *
 * Templates (Setup → Induction Templates) say what's on it for which jobs; a
 * template with no jobs is the default for every other job. Hiring or
 * rejoining someone starts an induction from their job's template, when
 * there is one; HR can also start one for an existing employee. The
 * template's items are copied, so later template changes don't alter
 * inductions already under way. It completes when every item is done.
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

export interface InductionTemplateValues {
  name: string;
  jobIds?: string[] | null;
  items: { _id?: string | null; title: string; documentId?: string | null; courseId?: string | null }[];
  isActive: boolean;
}

async function cleanTemplate(values: InductionTemplateValues, exceptId?: string) {
  const name = requireText(values.name, 'Name');
  const jobIds = [...new Set((values.jobIds ?? []).filter(Boolean))];
  if ((await Jobs.find({ _id: { $in: jobIds } }).countAsync()) !== jobIds.length) {
    throw hrError('NOT_FOUND', 'One of the jobs was not found.');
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
  if ((await HrDocuments.find({ _id: { $in: documentIds } }).countAsync()) !== documentIds.length) {
    throw hrError('NOT_FOUND', 'One of the documents was not found.');
  }
  const courseIds = [...new Set(items.map(item => item.courseId).filter(Boolean))] as string[];
  if ((await TrainingCourses.find({ _id: { $in: courseIds } }).countAsync()) !== courseIds.length) {
    throw hrError('NOT_FOUND', 'One of the courses was not found.');
  }

  const isActive = !!values.isActive;
  if (isActive) {
    // Each job has at most one active template, and there is one default.
    const others = await InductionTemplates.find({
      isActive: true,
      ...(exceptId ? { _id: { $ne: exceptId } } : {}),
    }).fetchAsync();
    if (!jobIds.length) {
      const otherDefault = others.find(template => !template.jobIds.length);
      if (otherDefault) {
        throw hrError(
          'CONFLICT',
          `${otherDefault.name} is already the default template. Give this one jobs, or deactivate that one.`
        );
      }
    } else {
      const clash = others.find(template =>
        template.jobIds.some(jobId => jobIds.includes(jobId))
      );
      if (clash) {
        throw hrError(
          'CONFLICT',
          `${clash.name} is already the active template for one of these jobs.`
        );
      }
    }
  }
  return { name, jobIds, items, isActive };
}

export async function createInductionTemplate(values: InductionTemplateValues, user: ActingUser) {
  return runInTransaction(async () => {
    const doc = await cleanTemplate(values);
    const date = new Date();
    const _id = await InductionTemplates.insertAsync({
      ...doc,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_INDUCTION_TEMPLATE, _id, OperationType.CREATE, user, doc);
    return InductionTemplates.findOneAsync(_id);
  });
}

export async function updateInductionTemplate(
  _id: string,
  values: InductionTemplateValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    if (!(await InductionTemplates.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That template was not found.');
    }
    const doc = await cleanTemplate(values, _id);
    await InductionTemplates.updateAsync(_id, {
      $set: { ...doc, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_INDUCTION_TEMPLATE, _id, OperationType.UPDATE, user, doc);
    return InductionTemplates.findOneAsync(_id);
  });
}

export async function countInductionTemplateUses(templateId: string) {
  return Inductions.find({ templateId }).countAsync();
}

/** Removes an unused template; a used one can only be deactivated. */
export async function removeInductionTemplate(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countInductionTemplateUses(_id)) > 0) {
      throw hrError('CONFLICT', 'Inductions were started from this template. Mark it inactive instead.');
    }
    const removed = await InductionTemplates.removeAsync(_id);
    if (removed) await audit(EntityType.HR_INDUCTION_TEMPLATE, _id, OperationType.DELETE, user, {});
    return removed;
  });
}

/** The active template for a job: its own, or else the default. */
export async function findInductionTemplateForJob(
  jobId: string | null | undefined
): Promise<InductionTemplateDocument | undefined> {
  const active = await InductionTemplates.find({ isActive: true }).fetchAsync();
  return (
    (jobId ? active.find(template => template.jobIds.includes(jobId)) : undefined) ??
    active.find(template => !template.jobIds.length)
  );
}

// ---------------------------------------------------------------------------
// Inductions
// ---------------------------------------------------------------------------

async function insertInduction(
  personId: string,
  template: InductionTemplateDocument,
  startedOn: Date,
  user: ActingUser
) {
  // A rejoining employee's unfinished induction is replaced.
  const now = new Date();
  await Inductions.updateAsync(
    { personId, status: InductionStatus.OPEN },
    {
      $set: { status: InductionStatus.CANCELLED, updatedAt: now, updatedBy: user._id },
      $inc: { version: 1 },
    },
    { multi: true }
  );
  const _id = await Inductions.insertAsync({
    personId,
    templateId: template._id,
    templateName: template.name,
    startedOn,
    items: template.items.map(item => ({ ...item })),
    status: InductionStatus.OPEN,
    version: 1,
    createdAt: now,
    createdBy: user._id,
    updatedAt: now,
    updatedBy: user._id,
  });
  await audit(EntityType.HR_INDUCTION, _id, OperationType.CREATE, user, {
    personId,
    templateId: template._id,
    startedOn,
  });
  return Inductions.findOneAsync(_id);
}

/**
 * Starts a new employee's induction from their job's template. Does nothing
 * when there is no template. Call it inside the hiring transaction.
 */
export async function startInductionForNewEmployee(
  personId: string,
  jobId: string,
  startedOn: Date,
  user: ActingUser
) {
  const template = await findInductionTemplateForJob(jobId);
  if (!template) return null;
  return insertInduction(personId, template, startedOn, user);
}

/**
 * Starts an induction for an existing employee (hired before the templates
 * existed, or whose job changed). The template defaults to their job's.
 */
export async function startInduction(
  personId: string,
  templateId: string | null | undefined,
  startedOn: DateInput,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const person = await People.findOneAsync({ _id: personId, ...CURRENT_EMPLOYEE_SELECTOR });
    if (!person) throw hrError('BAD_USER_INPUT', 'Only current employees can have an induction.');
    if (await Inductions.findOneAsync({ personId, status: InductionStatus.OPEN })) {
      throw hrError('CONFLICT', 'This employee already has an induction under way.');
    }
    const template = templateId
      ? await InductionTemplates.findOneAsync({ _id: templateId, isActive: true })
      : await findInductionTemplateForJob(person.employeeData?.jobId);
    if (!template) throw hrError('NOT_FOUND', 'There is no active induction template for this.');
    const date = parseHrDate(startedOn) ?? startOfDay(new Date());
    return insertInduction(personId, template, date, user);
  });
}

async function requireOpenInduction(_id: string) {
  const induction = await Inductions.findOneAsync(_id);
  if (!induction) throw hrError('NOT_FOUND', 'That induction was not found.');
  if (induction.status !== InductionStatus.OPEN) {
    throw hrError('CONFLICT', 'This induction is no longer open.');
  }
  return induction;
}

/** Ticks off an item; the induction completes when every item is done. */
export async function completeInductionItem(
  _id: string,
  itemId: string,
  completedOn: DateInput,
  remarks: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const induction = await requireOpenInduction(_id);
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
    await moveStatus(
      Inductions as never,
      _id,
      [InductionStatus.OPEN],
      {
        items,
        ...(done ? { status: InductionStatus.COMPLETED, completedAt: new Date() } : {}),
      },
      user,
      'This induction'
    );
    await audit(EntityType.HR_INDUCTION, _id, OperationType.UPDATE, user, {
      completedItem: item.title,
      completedOn: date,
      ...(done ? { status: InductionStatus.COMPLETED } : {}),
    });
    return Inductions.findOneAsync(_id);
  });
}

/** Unticks an item ticked by mistake, while the induction is open. */
export async function reopenInductionItem(_id: string, itemId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const induction = await requireOpenInduction(_id);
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
    await moveStatus(Inductions as never, _id, [InductionStatus.OPEN], { items }, user, 'This induction');
    await audit(EntityType.HR_INDUCTION, _id, OperationType.UPDATE, user, {
      reopenedItem: item.title,
    });
    return Inductions.findOneAsync(_id);
  });
}

/** The employee's latest induction that wasn't replaced. */
export async function getEmployeeInduction(personId: string) {
  return Inductions.findOneAsync(
    { personId, status: { $ne: InductionStatus.CANCELLED } },
    { sort: { startedOn: -1, createdAt: -1 } }
  );
}
