import { endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  DISCIPLINARY_TYPES,
  DisciplinaryStatus,
} from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  DisciplinaryActions,
  Ncrs,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { hrError } from '../hr-common/errors';
import { cleanText, parseHrDate, type ActingUser } from '../hr-common/internal';

/*
 * Disciplinary records: warnings, show cause notices and suspensions. They
 * are kept apart from NCRs and need their own permission to read as well as
 * write. A record is open until its outcome is recorded and it is closed.
 *
 * Their audit entries are written but not listed in the HR audit log, which
 * is read more widely.
 */

type DateInput = string | number | Date | null | undefined;

const audit = (
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType: EntityType.HR_DISCIPLINARY_ACTION,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

export interface DisciplinaryValues {
  type: string;
  issuedOn: DateInput;
  reason: string;
  ncrId?: string | null;
}

async function cleanValues(values: DisciplinaryValues) {
  if (!(DISCIPLINARY_TYPES as string[]).includes(values.type)) {
    throw hrError('BAD_USER_INPUT', 'Please choose the type of action.');
  }
  // A picked date is already the start of the user's day: keep it as sent.
  const issuedOn = parseHrDate(values.issuedOn) ?? startOfDay(new Date());
  if (issuedOn > endOfDay(new Date())) {
    throw hrError('BAD_USER_INPUT', 'The date issued can not be in the future.');
  }
  const reason = cleanText(values.reason);
  if (!reason) throw hrError('BAD_USER_INPUT', 'Please give the reason.');
  const ncrId = cleanText(values.ncrId) ?? null;
  if (ncrId && !(await Ncrs.findOneAsync(ncrId, { fields: { _id: 1 } }))) {
    throw hrError('NOT_FOUND', 'That NCR was not found.');
  }
  return { type: values.type, issuedOn, reason, ncrId };
}

async function requireRecord(_id: string) {
  const record = await DisciplinaryActions.findOneAsync(_id);
  if (!record) throw hrError('NOT_FOUND', 'That disciplinary record was not found.');
  return record;
}

export async function createDisciplinaryAction(
  personId: string,
  values: DisciplinaryValues,
  user: ActingUser
) {
  const clean = await cleanValues(values);
  return runInTransaction(async () => {
    const person = await People.findOneAsync(
      { _id: personId, isEmployee: { $exists: true } },
      { fields: { _id: 1 } }
    );
    if (!person) throw hrError('NOT_FOUND', 'That employee was not found.');
    const date = new Date();
    const { ncrId, ...rest } = clean;
    const _id = await DisciplinaryActions.insertAsync({
      personId,
      ...rest,
      ...(ncrId ? { ncrId } : {}),
      status: DisciplinaryStatus.OPEN,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(_id, OperationType.CREATE, user, { personId, ...clean });
    return DisciplinaryActions.findOneAsync(_id);
  });
}

export async function updateDisciplinaryAction(
  _id: string,
  values: DisciplinaryValues,
  user: ActingUser
) {
  const clean = await cleanValues(values);
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    if (record.status !== DisciplinaryStatus.OPEN) {
      throw hrError('CONFLICT', 'A closed record can not be changed.');
    }
    const { ncrId, ...rest } = clean;
    await DisciplinaryActions.updateAsync(_id, {
      $set: { ...rest, ...(ncrId ? { ncrId } : {}), updatedAt: new Date(), updatedBy: user._id },
      ...(ncrId ? {} : { $unset: { ncrId: '' } }),
    });
    await audit(_id, OperationType.UPDATE, user, clean);
    return DisciplinaryActions.findOneAsync(_id);
  });
}

/** Records the outcome and closes the record. */
export async function closeDisciplinaryAction(
  _id: string,
  outcome: string | null | undefined,
  closedOn: DateInput,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    if (record.status !== DisciplinaryStatus.OPEN) {
      throw hrError('CONFLICT', 'That record is already closed.');
    }
    const text = cleanText(outcome);
    if (!text) throw hrError('BAD_USER_INPUT', 'Please record the outcome.');
    const date = parseHrDate(closedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    if (date < startOfDay(record.issuedOn)) {
      throw hrError('BAD_USER_INPUT', 'It can not be closed before it was issued.');
    }
    await DisciplinaryActions.updateAsync(_id, {
      $set: {
        status: DisciplinaryStatus.CLOSED,
        outcome: text,
        closedOn: date,
        closedBy: user._id,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
    });
    await audit(_id, OperationType.UPDATE, user, {
      status: DisciplinaryStatus.CLOSED,
      outcome: text,
      closedOn: date,
    });
    return DisciplinaryActions.findOneAsync(_id);
  });
}

/** Removes a record entered by mistake; only while it is open. */
export async function removeDisciplinaryAction(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    if (record.status !== DisciplinaryStatus.OPEN) {
      throw hrError('CONFLICT', 'A closed record can not be removed.');
    }
    const removed = await DisciplinaryActions.removeAsync(_id);
    if (removed) await audit(_id, OperationType.DELETE, user, { personId: record.personId });
    return removed;
  });
}
