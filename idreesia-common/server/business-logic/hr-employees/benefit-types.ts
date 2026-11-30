import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import { BENEFIT_PAYMENTS } from 'meteor/idreesia-common/constants/hr/payments';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { BenefitTypes, Salaries } from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { hrError } from '../hr-common/errors';
import { requireText } from '../hr-common/internal';

/*
 * Benefit types: the standing monthly benefits (Rashan Madad, ...) HR can
 * give employees on top of their salary. Set up like bonus types.
 */

interface UserRef {
  _id: string;
}

export interface BenefitTypeValues {
  name: string;
  payment: string;
  isActive: boolean;
}

async function audit(_id: string, operationType: string, user: UserRef, auditValues: Record<string, unknown>) {
  await createAuditLog({
    entityId: _id,
    entityType: EntityType.HR_BENEFIT_TYPE,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });
}

async function cleanBenefitType(values: BenefitTypeValues, _id?: string) {
  if (!(BENEFIT_PAYMENTS as string[]).includes(values.payment)) {
    throw hrError('BAD_USER_INPUT', 'Please choose how the benefit is paid.');
  }
  const name = requireText(values.name, 'Name');
  const clash = await BenefitTypes.findOneAsync({ name, _id: { $ne: _id ?? '' } });
  if (clash) {
    throw hrError('CONFLICT', 'A benefit type with this name already exists.');
  }
  return { name, payment: values.payment, isActive: !!values.isActive };
}

export async function createBenefitType(values: BenefitTypeValues, user: UserRef) {
  return runInTransaction(async () => {
    const doc = await cleanBenefitType(values);
    const date = new Date();
    const _id = await BenefitTypes.insertAsync({
      ...doc,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(_id, OperationType.CREATE, user, doc);
    return BenefitTypes.findOneAsync(_id);
  });
}

export async function updateBenefitType(_id: string, values: BenefitTypeValues, user: UserRef) {
  return runInTransaction(async () => {
    if (!(await BenefitTypes.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That benefit type was not found.');
    }
    const doc = await cleanBenefitType(values, _id);
    await BenefitTypes.updateAsync(_id, {
      $set: { ...doc, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(_id, OperationType.UPDATE, user, doc);
    return BenefitTypes.findOneAsync(_id);
  });
}

/** Employees and salary rows that have this benefit. */
export async function countBenefitTypeUses(benefitTypeId: string) {
  const [people, rows] = await Promise.all([
    People.find({ 'employeeData.benefits.benefitTypeId': benefitTypeId }).countAsync(),
    Salaries.find({ 'benefits.benefitTypeId': benefitTypeId }).countAsync(),
  ]);
  return people + rows;
}

/** Removes an unused benefit type; one in use can only be deactivated. */
export async function removeBenefitType(_id: string, user: UserRef) {
  return runInTransaction(async () => {
    if ((await countBenefitTypeUses(_id)) > 0) {
      throw hrError(
        'CONFLICT',
        'This benefit type is used by employees or salary sheets. Mark it inactive instead.'
      );
    }
    const removed = await BenefitTypes.removeAsync(_id);
    if (removed) await audit(_id, OperationType.DELETE, user, {});
    return removed;
  });
}

/** Creates a benefit type unless one with the name exists; returns its id. */
export async function ensureBenefitType(name: string, payment: string, user: UserRef) {
  const existing = await BenefitTypes.findOneAsync({ name });
  if (existing) return existing._id;
  const date = new Date();
  return BenefitTypes.insertAsync({
    name,
    payment,
    isActive: true,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
}
