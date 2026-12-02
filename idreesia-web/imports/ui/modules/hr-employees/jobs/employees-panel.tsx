import React from 'react';
import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useHistory } from 'react-router-dom';
import { Row, Table, Tag } from 'antd';
import dayjs from 'dayjs';

import {
  EmploymentStatus,
  EmploymentStatusNames,
  type EmploymentStatusValue,
} from 'meteor/idreesia-common/constants/hr/employment';
import type {
  JobEmployeesQuery,
  JobEmployeesQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

const JOB_EMPLOYEES: TypedDocumentNode<
  JobEmployeesQuery,
  JobEmployeesQueryVariables
> = gql`
  query jobEmployees($jobId: String!) {
    hrJobEmployees(jobId: $jobId) {
      _id
      sharedData {
        name
        cnicNumber
        contactNumber1
        contactNumber2
        imageUrl
        imageThumbnailUrl
      }
      employeeData {
        employmentStatus
        employmentStartDate
        probationEndDate
      }
    }
  }
`;

type EmployeeRow = NonNullable<
  NonNullable<JobEmployeesQuery['hrJobEmployees']>[number]
> & { _id: string };

interface Props {
  jobId: string;
}

/** A job's current employees, read-only. */
const JobEmployeesPanel = ({ jobId }: Props) => {
  const history = useHistory();
  const { data, loading } = useQuery(JOB_EMPLOYEES, {
    variables: { jobId },
    fetchPolicy: 'cache-and-network',
  });
  const employees = (data?.hrJobEmployees ?? []).filter(
    (row): row is EmployeeRow => row?._id != null
  );

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_text: unknown, record: EmployeeRow) =>
        record.sharedData?.name ? (
          <PersonName
            person={{
              _id: record._id,
              name: record.sharedData.name,
              imageUrl: record.sharedData.imageUrl,
              imageThumbnailUrl: record.sharedData.imageThumbnailUrl,
            }}
            onPersonNameClicked={() =>
              history.push(paths.employeeEditFormPath(record._id))
            }
          />
        ) : null,
    },
    {
      title: 'CNIC Number',
      key: 'cnicNumber',
      width: 170,
      render: (_text: unknown, record: EmployeeRow) =>
        record.sharedData?.cnicNumber ?? '',
    },
    {
      title: 'Contact Number',
      key: 'contactNumber',
      width: 160,
      render: (_text: unknown, record: EmployeeRow) => {
        const { contactNumber1, contactNumber2 } = record.sharedData ?? {};
        const numbers: React.ReactNode[] = [];
        if (contactNumber1) numbers.push(<Row key="1">{contactNumber1}</Row>);
        if (contactNumber2) numbers.push(<Row key="2">{contactNumber2}</Row>);
        return numbers.length === 0 ? '' : <>{numbers}</>;
      },
    },
    {
      title: 'Status',
      key: 'employmentStatus',
      width: 150,
      render: (_text: unknown, record: EmployeeRow) => {
        const status = record.employeeData?.employmentStatus as
          | EmploymentStatusValue
          | null
          | undefined;
        if (!status) return null;
        const probationEnd = record.employeeData?.probationEndDate;
        return (
          <>
            <Tag color={status === EmploymentStatus.PROBATION ? 'gold' : 'green'}>
              {EmploymentStatusNames[status]}
            </Tag>
            {status === EmploymentStatus.PROBATION && probationEnd ? (
              <div style={{ color: '#667085', fontSize: 12 }}>
                until {dayjs(Number(probationEnd)).format('DD MMM YYYY')}
              </div>
            ) : null}
          </>
        );
      },
    },
    {
      title: 'Employed Since',
      key: 'employmentStartDate',
      width: 140,
      render: (_text: unknown, record: EmployeeRow) => {
        const start = record.employeeData?.employmentStartDate;
        return start ? dayjs(Number(start)).format('DD MMM YYYY') : '';
      },
    },
  ];

  return (
    <Table
      rowKey="_id"
      dataSource={employees}
      columns={columns}
      size="small"
      bordered
      pagination={false}
      loading={loading && !data}
      locale={{ emptyText: 'No current employees' }}
    />
  );
};

export default JobEmployeesPanel;
