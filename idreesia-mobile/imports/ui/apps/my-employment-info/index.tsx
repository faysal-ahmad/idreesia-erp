import React from 'react';
import {
  CalendarOutline,
  ClockCircleOutline,
  FileOutline,
  PayCircleOutline,
  StarOutline,
  UserContactOutline,
} from 'antd-mobile-icons';
import { ModuleNames, ModulePaths } from 'meteor/idreesia-common/constants';

import type { ModuleDefinition } from '../types';
import { AttendanceFeature } from './attendance-feature';
import { DevelopmentFeature } from './development/development-feature';
import { DocumentsFeature } from './documents/documents-feature';
import { EmploymentDetailsFeature } from './employment-details-feature';
import { LeaveFeature } from './leave/leave-feature';
import { MyEmploymentInfoPaths } from './paths';
import { PayFeature } from './pay/pay-feature';

/**
 * The signed-in employee's own HR - Employees records. Shown only to current
 * employees; every feature works on the user's own person, so needs no
 * permission.
 */
export const MyEmploymentInfoModule: ModuleDefinition = {
  name: ModuleNames.myEmploymentInfo,
  description: 'Your job, attendance, leave, pay and development',
  icon: <UserContactOutline />,
  path: ModulePaths.myEmploymentInfo,
  employeesOnly: true,
  features: [
    {
      key: 'employment-details',
      title: 'Employment details',
      description: 'Your job, dates and history',
      icon: <UserContactOutline />,
      path: MyEmploymentInfoPaths.details,
      permissions: [],
      component: EmploymentDetailsFeature,
    },
    {
      key: 'attendance',
      title: 'My attendance',
      description: 'Your attendance, day by day',
      icon: <ClockCircleOutline />,
      path: MyEmploymentInfoPaths.attendance,
      permissions: [],
      component: AttendanceFeature,
    },
    {
      key: 'leave',
      title: 'My leave',
      description: 'Your leave balance and requests',
      icon: <CalendarOutline />,
      path: MyEmploymentInfoPaths.leave,
      permissions: [],
      component: LeaveFeature,
    },
    {
      key: 'pay',
      title: 'My pay',
      description: 'Your salary, month by month, and loans',
      icon: <PayCircleOutline />,
      path: MyEmploymentInfoPaths.pay,
      permissions: [],
      component: PayFeature,
    },
    {
      key: 'documents',
      title: 'My documents',
      description: 'Policies and documents to read and acknowledge',
      icon: <FileOutline />,
      path: MyEmploymentInfoPaths.documents,
      permissions: [],
      component: DocumentsFeature,
    },
    {
      key: 'development',
      title: 'My development',
      description: 'Your competences, training and appraisals',
      icon: <StarOutline />,
      path: MyEmploymentInfoPaths.development,
      permissions: [],
      component: DevelopmentFeature,
    },
  ],
};
