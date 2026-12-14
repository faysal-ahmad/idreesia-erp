import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { Button, Popconfirm, Space, Table, Tag, Tooltip } from 'antd';
import { PlusCircleOutlined, RollbackOutlined, StopOutlined } from '@ant-design/icons';

import { message } from '/imports/ui/antd-feedback';
import { Formats } from 'meteor/idreesia-common/constants';
import {
  VehicleTypeNames,
  VisitorTokenStatus,
  VisitorTokenTypes,
  type VehicleTypeValue,
  type VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';

import {
  CANCEL_BAG_TOKEN,
  CANCEL_PARKING_TOKEN,
  RETURN_BAG_TOKEN,
  RETURN_PARKING_TOKEN,
  VISITOR_TOKENS_BY_VISITOR_ID,
} from '/imports/ui/modules/security/visitor-registeration/gql';
import useCanIssueBaggageToken from '/imports/ui/modules/security/visitor-registeration/use-can-issue-baggage-token';
import useCanIssueParkingToken from '/imports/ui/modules/security/visitor-registeration/use-can-issue-parking-token';
import IssueTokenModal from './issue-token-modal';

// Date and time go on separate lines, to keep the Issued and Status columns narrow.
const TIME_FORMAT = 'hh:mm a';

// Everything on the page that shows a visitor's tokens.
const refetchQueries = [
  'visitorTokensByVisitorId',
  'issuedVisitorTokensByVisitorId',
  'securityVisitorByToken',
];

interface Props {
  visitorId: string;
  visitorName?: string | null;
  tokenType: VisitorTokenTypeValue;
}

// One kind of token for one visitor: every one they've been issued, outstanding ones first,
// with issuing, returning and cancelling for those allowed to.
const VisitorTokensTab = ({ visitorId, visitorName, tokenType }: Props) => {
  const isBag = tokenType === VisitorTokenTypes.BAG;
  const kind = isBag ? 'Bag' : 'Parking';
  const [issuing, setIssuing] = useState(false);
  const canIssueBaggageToken = useCanIssueBaggageToken();
  const canIssueParkingToken = useCanIssueParkingToken();
  // The same permission issues, returns and cancels a type of token.
  const canManage = isBag ? canIssueBaggageToken : canIssueParkingToken;

  const { data, loading } = useQuery(VISITOR_TOKENS_BY_VISITOR_ID, {
    variables: { visitorId },
  });
  const [returnToken, { loading: returning }] = useMutation(
    isBag ? RETURN_BAG_TOKEN : RETURN_PARKING_TOKEN,
    { refetchQueries }
  );
  const [cancelToken, { loading: cancelling }] = useMutation(
    isBag ? CANCEL_BAG_TOKEN : CANCEL_PARKING_TOKEN,
    { refetchQueries }
  );

  // Newest first from the server; outstanding ones are moved to the top.
  const tokens = (data?.visitorTokensByVisitorId ?? [])
    .flatMap(token => (token && token.tokenType === tokenType ? [token] : []))
    .sort(
      (a, b) =>
        Number(b.status === VisitorTokenStatus.ISSUED) -
        Number(a.status === VisitorTokenStatus.ISSUED)
    );
  type Token = (typeof tokens)[number];
  const userNames = useUserNameMap(
    tokens.flatMap(token => [token.issuedBy, token.returnedBy, token.cancelledBy])
  );

  const when = (date?: string | null, userId?: string | null) => {
    if (!date) return null;
    const by = userId ? userNames[userId] : null;
    return (
      <>
        <div>{dayjs(Number(date)).format(Formats.DATE_FORMAT)}</div>
        <div>{dayjs(Number(date)).format(TIME_FORMAT)}</div>
        {by ? <div className="visitor-tokens-tab-by">by {by}</div> : null}
      </>
    );
  };

  const handleReturn = (token: Token) => {
    returnToken({ variables: { _id: token._id ?? '' } })
      .then(() => message.success(`${kind} token ${token.tokenNumber} returned`, 2))
      .catch((error: Error) => message.error(error.message, 5));
  };

  const handleCancel = (token: Token) => {
    cancelToken({ variables: { _id: token._id ?? '' } })
      .then(() => message.success(`${kind} token ${token.tokenNumber} cancelled`, 2))
      .catch((error: Error) => message.error(error.message, 5));
  };

  const columns = [
    {
      title: 'Token No.',
      key: 'tokenNumber',
      dataIndex: 'tokenNumber',
      width: 110,
    },
    {
      title: isBag ? 'Baggage Details' : 'Vehicle',
      key: 'details',
      render: (_: unknown, token: Token) =>
        isBag
          ? token.baggageDetails
          : [VehicleTypeNames[token.vehicleType as VehicleTypeValue], token.registrationNumber]
              .filter(Boolean)
              .join(' · '),
    },
    {
      title: 'Issued',
      key: 'issued',
      width: 130,
      render: (_: unknown, token: Token) => when(token.issuedAt, token.issuedBy),
    },
    {
      title: 'Status',
      key: 'status',
      width: 130,
      render: (_: unknown, token: Token) => {
        if (token.status === VisitorTokenStatus.RETURNED) {
          return (
            <>
              <Tag color="green">Returned</Tag>
              {when(token.returnedAt, token.returnedBy)}
            </>
          );
        }
        if (token.status === VisitorTokenStatus.CANCELLED) {
          return (
            <>
              <Tag>Cancelled</Tag>
              {when(token.cancelledAt, token.cancelledBy)}
            </>
          );
        }
        return <Tag color="gold">Outstanding</Tag>;
      },
    },
    ...(canManage
      ? [
          {
            key: 'action',
            width: 90,
            render: (_: unknown, token: Token) =>
              token.status === VisitorTokenStatus.ISSUED ? (
                <Space size={4}>
                  <Popconfirm
                    title={`Return ${kind.toLowerCase()} token ${token.tokenNumber}?`}
                    okText="Return"
                    cancelText="No"
                    onConfirm={() => handleReturn(token)}
                  >
                    <Tooltip title="Return">
                      <Button
                        size="small"
                        icon={<RollbackOutlined />}
                        aria-label="Return"
                        loading={returning}
                      />
                    </Tooltip>
                  </Popconfirm>
                  <Popconfirm
                    title={`Cancel ${kind.toLowerCase()} token ${token.tokenNumber}?`}
                    description="Use this for a token issued by mistake."
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() => handleCancel(token)}
                  >
                    <Tooltip title="Cancel">
                      <Button
                        size="small"
                        danger
                        icon={<StopOutlined />}
                        aria-label="Cancel"
                        loading={cancelling}
                      />
                    </Tooltip>
                  </Popconfirm>
                </Space>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <div className="visitor-tokens-tab">
      {canManage ? (
        <div className="visitor-tokens-tab-toolbar">
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setIssuing(true)}>
            Issue {kind} Token
          </Button>
        </div>
      ) : null}
      <Table
        size="small"
        bordered
        // Fixed widths for every column but the details, which take the rest.
        tableLayout="fixed"
        rowKey="_id"
        loading={loading}
        columns={columns}
        dataSource={tokens}
        pagination={false}
        locale={{ emptyText: `No ${kind.toLowerCase()} tokens issued yet.` }}
      />
      {issuing ? (
        <IssueTokenModal
          open
          tokenType={tokenType}
          visitorId={visitorId}
          visitorName={visitorName}
          onClose={() => setIssuing(false)}
        />
      ) : null}
    </div>
  );
};

export default VisitorTokensTab;
