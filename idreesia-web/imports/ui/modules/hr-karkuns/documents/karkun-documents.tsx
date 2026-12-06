import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Table, Tag } from 'antd';

import {
  KarkunDocumentCategoryNames,
  type KarkunDocumentCategoryValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type { HrKarkunDocumentsByPersonIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';

import { formatQmsDate } from '../common/qms/qms-display';
import { HR_KARKUN_DOCUMENTS_BY_PERSON_ID } from './gql';

type DocumentRow = NonNullable<
  NonNullable<HrKarkunDocumentsByPersonIdQuery['hrKarkunDocumentsByPersonId']>[number]
> & { documentId: string };

interface Props {
  karkunId: string;
}

/** The documents that apply to a karkun, and whether they acknowledged each. */
const KarkunDocuments = ({ karkunId }: Props) => {
  const { data, loading } = useQuery(HR_KARKUN_DOCUMENTS_BY_PERSON_ID, {
    variables: { personId: karkunId },
  });
  const rows = (data?.hrKarkunDocumentsByPersonId ?? []).filter(
    (row): row is DocumentRow => !!row?.documentId
  );

  const columns = [
    {
      title: 'Document',
      key: 'document',
      render: (_t: unknown, row: DocumentRow) => (
        <Link to={paths.documentPath(row.documentId)}>
          {row.document?.documentNo} · {row.document?.title}
        </Link>
      ),
    },
    {
      title: 'Category',
      key: 'category',
      width: 150,
      render: (_t: unknown, row: DocumentRow) =>
        KarkunDocumentCategoryNames[row.document?.category as KarkunDocumentCategoryValue] ??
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
      locale={{ emptyText: 'No controlled documents apply to this karkun.' }}
    />
  );
};

export default KarkunDocuments;
