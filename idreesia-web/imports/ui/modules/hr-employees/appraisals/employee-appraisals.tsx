import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useHistory } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Table } from 'antd';

import {
  AppraisalTypeNames,
  type AppraisalTypeValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { AppraisalsByPersonIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

import { formatQmsDate, useQmsAccess } from '../common/qms/qms-display';
import AppraisalModal, { type AppraisalModalTarget } from './appraisal-modal';
import AppraisalStatusTag, { formatOverallRating } from './appraisal-status-tag';
import { APPRAISALS_BY_PERSON_ID } from './gql';

type AppraisalRow = NonNullable<
  NonNullable<AppraisalsByPersonIdQuery['appraisalsByPersonId']>[number]
> & { _id: string };

interface Props {
  employeeId: string;
  employeeName?: string | null;
  // Former employees can't be appraised.
  isCurrentEmployee?: boolean;
}

/** An employee's appraisals, latest first. */
const EmployeeAppraisals = ({ employeeId, employeeName, isCurrentEmployee = true }: Props) => {
  const history = useHistory();
  const { canManageAppraisals } = useQmsAccess();
  const [target, setTarget] = useState<AppraisalModalTarget | null>(null);
  const { data, loading } = useQuery(APPRAISALS_BY_PERSON_ID, {
    variables: { personId: employeeId },
  });
  const rows = (data?.appraisalsByPersonId ?? []).filter(
    (row): row is AppraisalRow => !!row?._id
  );

  const columns = [
    {
      title: 'Appraisal',
      key: 'template',
      render: (_t: unknown, row: AppraisalRow) => (
        <Link to={paths.appraisalPath(row._id)}>{row.templateName}</Link>
      ),
    },
    {
      title: 'Type',
      key: 'type',
      width: 110,
      render: (_t: unknown, row: AppraisalRow) =>
        AppraisalTypeNames[row.type as AppraisalTypeValue] ?? row.type,
    },
    {
      title: 'Period',
      key: 'period',
      width: 220,
      render: (_t: unknown, row: AppraisalRow) =>
        `${formatQmsDate(row.periodFrom)} - ${formatQmsDate(row.periodTo)}`,
    },
    {
      title: 'Overall',
      key: 'overallRating',
      width: 90,
      render: (_t: unknown, row: AppraisalRow) => formatOverallRating(row.overallRating),
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_t: unknown, row: AppraisalRow) => <AppraisalStatusTag status={row.status} />,
    },
  ];

  return (
    <>
      <Table
        rowKey="_id"
        size="small"
        bordered
        loading={loading}
        pagination={false}
        dataSource={rows}
        columns={columns}
        locale={{ emptyText: 'No appraisals yet.' }}
      />
      {canManageAppraisals && isCurrentEmployee ? (
        <Button
          style={{ marginTop: 12 }}
          icon={<PlusOutlined />}
          onClick={() => setTarget({ personId: employeeId, personName: employeeName })}
        >
          New Appraisal
        </Button>
      ) : null}
      <AppraisalModal
        target={target}
        onClose={() => setTarget(null)}
        onCreated={appraisalId => history.push(paths.appraisalPath(appraisalId))}
      />
    </>
  );
};

export default EmployeeAppraisals;
