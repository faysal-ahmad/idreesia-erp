import React from 'react';

import { ListDetailFeature } from '../../purchasing/components/list-detail-feature';
import { HrEmployeesPaths } from '../paths';
import { EmployeeDetailScreen } from './employee-detail-screen';
import { EmployeesListScreen } from './employees-list-screen';

/** HR - Employees → Employees. The search stays alive under an employee's screen. */
export const EmployeesFeature = () => (
  <ListDetailFeature
    basePath={HrEmployeesPaths.employees}
    list={EmployeesListScreen}
    routes={[{ path: HrEmployeesPaths.employeePattern, component: EmployeeDetailScreen }]}
  />
);
