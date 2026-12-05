import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Table, Tag } from 'antd';

import {
  HrDocumentCategoryNames,
  type HrDocumentCategoryValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import type { HrDocumentsByPersonIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

import { formatQmsDate } from '../common/qms/qms-display';
import { HR_DOCUMENTS_BY_PERSON_ID } from './gql';

type DocumentRow = NonNullable<
  NonNullable<HrDocumentsByPersonIdQuery['hrDocumentsByPersonId']>[number]
> & { documentId: string };

interface Props {
  employeeId: string;
}

/** The documents that apply to an employee, and whether they acknowledged each. */
const EmployeeDocuments = ({ employeeId }: Props) => {
  const { data, loading } = useQuery(HR_DOCUMENTS_BY_PERSON_ID, {
    variables: { personId: employeeId },
  });
  const rows = (data?.hrDocumentsByPersonId ?? []).filter(
    (row): row is DocumentRow => !!row?.documentId
  );

  const columns = [
    {
      title: 'Document',
      key: 'document',
      render: (_t: unknown, row: DocumentRow) => (
        <Link to={paths.hrDocumentPath(row.documentId)}>
          {row.document?.documentNo} · {row.document?.title}
        </Link>
      ),
    },
    {
      title: 'Category',
      key: 'category',
      width: 150,
      render: (_t: unknown, row: DocumentRow) =>
        HrDocumentCategoryNames[row.document?.category as HrDocumentCategoryValue] ??
        row.document?.category,
    },
    {
      title: 'Revision',
      key: 'revision',
      width: 140,
      render: (_t: unknown, row: DocumentRow) =>
        `Rev ${row.document?.currentRevision?.revisionNo ?? ''}, ${formatQmsDate(row.document?.effectiveDate)}`,
    },
    {
      title: 'Acknowledged',
      key: 'acknowledged',
      width: 140,
      render: (_t: unknown, row: DocumentRow) =>
        row.acknowledgement ? (
          formatQmsDate(row.acknowledgement.acknowledgedAt)
        ) : (
          <Tag color="orange">Pending</Tag>
        ),
    },
  ];

  return (
    <Table
      rowKey="documentId"
      size="small"
      bordered
      loading={loading}
      pagination={false}
      dataSource={rows}
      columns={columns}
      locale={{ emptyText: 'No controlled documents apply to this employee.' }}
    />
  );
};

export default EmployeeDocuments;
