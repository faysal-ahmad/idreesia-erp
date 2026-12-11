import React from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { UserOutlined } from '@ant-design/icons';
import { Avatar, Spin, Tag } from 'antd';

import { EmploymentStatusNames, type EmploymentStatusValue } from 'meteor/idreesia-common/constants/hr/employment';
import type {
  HrAiEmployeeCardQuery,
  HrAiEmployeeCardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

const HR_AI_EMPLOYEE_CARD: TypedDocumentNode<HrAiEmployeeCardQuery, HrAiEmployeeCardQueryVariables> = gql`
  query hrAiEmployeeCard($_id: String!) {
    hrEmployeeById(_id: $_id) {
      _id
      sharedData {
        name
        parentName
        imageUrl
      }
      employeeData {
        employmentStatus
        employmentStartDate
        job {
          _id
          name
        }
      }
    }
  }
`;

/** Dates come as epoch milliseconds or ISO text. */
const formatDate = (value: string | null | undefined) => {
  if (!value) return null;
  const date = /^\d+$/.test(value) ? dayjs(Number(value)) : dayjs(value);
  return date.isValid() ? date.format('DD MMM YYYY') : null;
};

/**
 * One employee, loaded through the normal employee query under the user's
 * own permissions: photo, name, father's name, job, status and start date,
 * with a link to their page.
 */
const EmployeeCard = ({ personId }: { personId: string }) => {
  const { data, loading } = useQuery(HR_AI_EMPLOYEE_CARD, { variables: { _id: personId } });
  const employee = data?.hrEmployeeById;

  if (loading) {
    return (
      <div className="ai-employee-card">
        <Spin size="small" />
      </div>
    );
  }
  if (!employee) {
    return <div className="ai-employee-card ai-chat-muted">This employee could not be loaded.</div>;
  }

  const { sharedData, employeeData } = employee;
  const status = employeeData?.employmentStatus as EmploymentStatusValue | null | undefined;
  const startDate = formatDate(employeeData?.employmentStartDate);
  return (
    <div className="ai-employee-card">
      <Avatar
        shape="square"
        size={96}
        src={sharedData?.imageUrl || undefined}
        icon={sharedData?.imageUrl ? undefined : <UserOutlined />}
      />
      <div className="ai-employee-card-body">
        <Link className="ai-employee-card-name" to={paths.employeeEditFormPath(employee._id!)}>
          {sharedData?.name}
        </Link>
        {sharedData?.parentName ? <div className="ai-chat-muted">{sharedData.parentName}</div> : null}
        <div>{employeeData?.job?.name ?? 'No job'}</div>
        <div className="ai-employee-card-meta">
          {status ? <Tag>{EmploymentStatusNames[status] ?? status}</Tag> : null}
          {startDate ? <span className="ai-chat-muted">Since {startDate}</span> : null}
        </div>
        {sharedData?.imageUrl ? null : <div className="ai-chat-muted">No photo</div>}
      </div>
    </div>
  );
};

/** Employee cards the assistant chose to show below its answer. */
const EmployeeCards = ({ personIds, title }: { personIds: string[]; title?: string | null }) => (
  <div className="ai-result">
    {title ? (
      <div className="ai-result-head">
        <span className="ai-result-title">{title}</span>
      </div>
    ) : null}
    <div className="ai-employee-cards">
      {personIds.map(personId => (
        <EmployeeCard key={personId} personId={personId} />
      ))}
    </div>
  </div>
);

export default EmployeeCards;
