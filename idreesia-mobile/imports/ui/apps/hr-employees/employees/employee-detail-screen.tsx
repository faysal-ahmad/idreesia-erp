import React, { type ReactNode, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { ImageViewer, Tag } from 'antd-mobile';
import { UserOutline } from 'antd-mobile-icons';
import { toDeviceUrl } from '/imports/startup/backend';

import { Page, PageEmpty, PageError, PageLoading } from '../../../layout';
import { useParams } from '../../../router';
import { DetailFields } from '../../my-employment-info/detail-fields';
import { employmentStatusColor, employmentStatusLabel, formatDate, formatWorkingDays } from '../format';
import { MOBILE_HR_EMPLOYEE } from '../gql';
import { HrEmployeesPaths } from '../paths';

/** HR - Employees → Employees → an employee. Read-only, and nothing about pay. */
export const EmployeeDetailScreen = () => {
  const { id } = useParams<{ id: string }>();
  const [photoOpen, setPhotoOpen] = useState(false);
  const { data, loading, error, refetch } = useQuery(MOBILE_HR_EMPLOYEE, {
    variables: { _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const employee = data?.hrEmployeeById;

  const page = (title: string, children: ReactNode) => (
    <Page backTo={HrEmployeesPaths.employees} title={title}>
      {children}
    </Page>
  );

  if (!data && loading) return page('Employee', <PageLoading />);
  if (!data && error) return page('Employee', <PageError error={error} onRetry={() => refetch()} />);
  if (!employee) {
    return page('Employee', <PageEmpty icon={<UserOutline />} title="Employee not found" />);
  }

  const { sharedData, employeeData } = employee;
  const name = sharedData?.name ?? 'Employee';
  const imageUrl = toDeviceUrl(sharedData?.imageUrl ?? sharedData?.imageThumbnailUrl);
  const status = employeeData?.employmentStatus;

  return page(
    name,
    <>
      <section className="mei-summary">
        {imageUrl ? (
          <button aria-label="View photo" className="mei-photo" type="button" onClick={() => setPhotoOpen(true)}>
            <img alt={name} src={imageUrl} />
          </button>
        ) : (
          <div className="mei-photo mei-no-photo">
            <UserOutline />
          </div>
        )}
        <h2 className="mei-name">{name}</h2>
        {sharedData?.parentName && <p className="mei-subtitle">S/O {sharedData.parentName}</p>}
        {status && (
          <Tag className="mei-status" color={employmentStatusColor(status)} fill="outline">
            {employmentStatusLabel(status)}
          </Tag>
        )}
      </section>
      {imageUrl && <ImageViewer image={imageUrl} visible={photoOpen} onClose={() => setPhotoOpen(false)} />}

      <DetailFields
        fields={[
          { label: 'CNIC', value: sharedData?.cnicNumber },
          { label: 'Mobile', value: sharedData?.contactNumber1 },
          { label: 'Home number', value: sharedData?.contactNumber2 },
          { label: 'Blood group', value: sharedData?.bloodGroup },
          { label: 'Job', value: employeeData?.job?.name },
          { label: 'Working days', value: formatWorkingDays(employeeData?.workingDays) },
          { label: 'Reports to', value: employeeData?.reportsTo?.sharedData?.name },
          { label: 'Joining date', value: formatDate(employeeData?.employmentStartDate) },
          { label: 'Probation ends', value: status === 'probation' && formatDate(employeeData?.probationEndDate) },
          { label: 'Confirmed on', value: formatDate(employeeData?.confirmationDate) },
          { label: 'Left on', value: formatDate(employeeData?.employmentEndDate) },
        ]}
      />
    </>
  );
};
