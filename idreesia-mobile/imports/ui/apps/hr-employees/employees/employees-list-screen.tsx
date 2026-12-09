import React, { useEffect, useState } from 'react';
import { Avatar, List, SearchBar, Tag } from 'antd-mobile';
import { ModulePaths } from 'meteor/idreesia-common/constants';
import { toDeviceUrl } from '/imports/startup/backend';

import { PagedList } from '../../../components';
import { usePagedQuery } from '../../../hooks';
import { Page } from '../../../layout';
import { useHistory } from '../../../router';
import { parseVisitorSearch } from '../../security/visitors/parse-search';
import { employmentStatusColor, employmentStatusLabel } from '../format';
import { MOBILE_HR_PAGED_EMPLOYEES } from '../gql';
import { HrEmployeesPaths } from '../paths';

const SEARCH_DEBOUNCE_MS = 350;

/** HR - Employees → Employees: current employees, searched by name, CNIC or phone. */
export const EmployeesListScreen = () => {
  const history = useHistory();
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchText), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchText]);

  const search = parseVisitorSearch(debouncedSearch);
  const filter = {
    ...(search.kind === 'name' ? { name: search.name } : {}),
    ...(search.kind === 'cnic' ? { cnicNumber: search.cnicNumber } : {}),
    ...(search.kind === 'phone' ? { phoneNumber: search.phoneNumber } : {}),
  };

  const paged = usePagedQuery(MOBILE_HR_PAGED_EMPLOYEES, {
    filter,
    getPage: data => data.pagedHrEmployees,
    getKey: employee => employee._id,
  });

  return (
    <Page backTo={ModulePaths.hrEmployees} title="Employees">
      <div className="list-toolbar">
        <SearchBar
          clearable
          placeholder="Name, CNIC or phone number"
          value={searchText}
          onChange={setSearchText}
          onClear={() => setDebouncedSearch('')}
          onSearch={() => setDebouncedSearch(searchText)}
        />
        {search.kind === 'partialNumber' && (
          <p className="list-toolbar-hint">Enter the full CNIC (13 digits) or phone number (11 digits).</p>
        )}
      </div>

      <PagedList
        emptyDescription={debouncedSearch ? 'Try a different name, CNIC or phone number.' : undefined}
        emptyTitle="No employees found"
        getKey={employee => employee._id ?? ''}
        itemsLabel="employees"
        paged={paged}
        renderItem={employee => {
          const status = employee.employeeData?.employmentStatus;
          return (
            <List.Item
              arrowIcon
              description={employee.employeeData?.job?.name}
              extra={
                status === 'probation' ? (
                  <Tag color={employmentStatusColor(status)} fill="outline">
                    {employmentStatusLabel(status)}
                  </Tag>
                ) : undefined
              }
              prefix={
                <Avatar
                  className="visitor-list-avatar"
                  src={toDeviceUrl(employee.sharedData?.imageThumbnailUrl) ?? ''}
                />
              }
              onClick={() => employee._id && history.push(HrEmployeesPaths.employee(employee._id))}
            >
              {employee.sharedData?.name}
            </List.Item>
          );
        }}
      />
    </Page>
  );
};
