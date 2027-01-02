import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Alert, Table } from 'antd';

import { PeghamTokenStatus } from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondencePersonPeghamTokensQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import { formatDateTime, PeghamTokenStatusTag } from '../conversations/display';
import { CORRESPONDENCE_PERSON_PEGHAM_TOKENS } from '../pegham-tokens/gql';
import TokenActions from '../pegham-tokens/token-actions';
import { default as paths } from '../submodule-paths';

type TokenRow = NonNullable<
  CorrespondencePersonPeghamTokensQuery['correspondencePersonPeghamTokens']
>[number];

interface Props {
  personId: string;
  listSearch: string;
}

/** The Pegham tokens of the conversations about a person's own issues, latest first. */
const PersonTokens = ({ personId, listSearch }: Props) => {
  const { containerRef, scrollY } = useListScrollY();
  const { canManagePeghamTokens } = useCorrespondenceAccess();
  const { data, loading, error, refetch } = useQuery(CORRESPONDENCE_PERSON_PEGHAM_TOKENS, {
    variables: { personId },
    fetchPolicy: 'cache-and-network',
  });

  // A failure shows through the query's own error.
  const handleEnded = () => {
    refetch().catch(() => undefined);
  };

  const columns = [
    { title: 'Token', dataIndex: 'tokenNumber', key: 'tokenNumber', width: 140 },
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 150,
      render: (_t: unknown, record: TokenRow) => (
        <Link
          to={{
            pathname: paths.conversationPath(record.conversationId),
            state: { personId, listSearch },
          }}
        >
          {record.conversationNumber}
        </Link>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 110,
      render: (_t: unknown, record: TokenRow) => <PeghamTokenStatusTag value={record.status} />,
    },
    {
      title: 'Assigned',
      key: 'createdAt',
      width: 190,
      render: (_t: unknown, record: TokenRow) => formatDateTime(record.createdAt),
    },
    { title: 'Assigned By', dataIndex: 'createdByName', key: 'createdByName' },
    {
      title: 'Closed / Cancelled',
      key: 'endedAt',
      width: 190,
      render: (_t: unknown, record: TokenRow) => formatDateTime(record.endedAt),
    },
    { title: 'Closed / Cancelled By', dataIndex: 'endedByName', key: 'endedByName' },
    ...(canManagePeghamTokens
      ? [
          {
            key: 'action',
            width: 80,
            render: (_t: unknown, record: TokenRow) =>
              record.status === PeghamTokenStatus.PENDING ? (
                <div className="list-actions-column">
                  <TokenActions token={record} onEnded={handleEnded} />
                </div>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <div className="list-container" ref={containerRef}>
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Table
        className="list-table"
        rowKey="_id"
        loading={loading && !data}
        dataSource={data?.correspondencePersonPeghamTokens ?? []}
        columns={columns}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'No tokens' }}
      />
    </div>
  );
};

export default PersonTokens;
