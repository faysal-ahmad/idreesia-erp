import React from 'react';
import { CalendarOutline, CheckShieldOutline, TeamOutline } from 'antd-mobile-icons';
import { ModuleNames, ModulePaths, Permissions } from 'meteor/idreesia-common/constants';

import type { ModuleDefinition } from '../types';
import { SecurityPaths } from './paths';
import { StayReportFeature } from './stay-report';
import { VisitorsFeature } from './visitors';

export const SecurityModule: ModuleDefinition = {
  name: ModuleNames.security,
  description: 'Visitors and mehfil security',
  icon: <CheckShieldOutline />,
  path: ModulePaths.security,
  features: [
    {
      key: 'visitors',
      title: 'Visitors',
      description: 'Search visitors by name, CNIC or phone',
      icon: <TeamOutline />,
      path: SecurityPaths.visitors,
      permissions: [
        Permissions.SECURITY_VIEW_VISITORS,
        Permissions.SECURITY_CREATE_VISITORS,
        Permissions.SECURITY_EDIT_VISITORS,
      ],
      component: VisitorsFeature,
    },
    {
      key: 'stay-report',
      title: 'Stay report',
      description: "Visitors staying on a chosen date",
      icon: <CalendarOutline />,
      path: SecurityPaths.stayReport,
      permissions: [
        Permissions.SECURITY_VIEW_VISITORS,
        Permissions.SECURITY_CREATE_VISITORS,
        Permissions.SECURITY_EDIT_VISITORS,
      ],
      component: StayReportFeature,
    },
  ],
};
