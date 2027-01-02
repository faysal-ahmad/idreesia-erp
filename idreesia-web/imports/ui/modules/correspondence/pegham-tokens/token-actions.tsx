import React from 'react';
import { useMutation } from '@apollo/client/react';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { Popconfirm, Tooltip } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { CANCEL_CORRESPONDENCE_PEGHAM_TOKEN, CLOSE_CORRESPONDENCE_PEGHAM_TOKEN } from './gql';

interface Props {
  token: { _id: string; tokenNumber: string };
  /** Called after either, also when it was refused, as the token has then changed. */
  onEnded: (isDone: boolean) => void;
}

/** Closes or cancels a pending token. For those who can manage Pegham tokens. */
const TokenActions = ({ token: { _id, tokenNumber }, onEnded }: Props) => {
  const [closeToken] = useMutation(CLOSE_CORRESPONDENCE_PEGHAM_TOKEN);
  const [cancelToken] = useMutation(CANCEL_CORRESPONDENCE_PEGHAM_TOKEN);

  const endToken = async (end: typeof closeToken | typeof cancelToken, done: string) => {
    try {
      await end({ variables: { _id } });
      message.success(done, 2);
      onEnded(true);
    } catch (error) {
      message.error((error as Error).message, 5);
      onEnded(false);
    }
  };

  return (
    <>
      <Popconfirm
        title={`Close the token ${tokenNumber}?`}
        onConfirm={() => endToken(closeToken, 'Token closed')}
        okText="Yes"
        cancelText="No"
      >
        <Tooltip title="Close">
          <CheckCircleOutlined className="list-actions-icon" />
        </Tooltip>
      </Popconfirm>
      <Popconfirm
        title={`Cancel the token ${tokenNumber}?`}
        onConfirm={() => endToken(cancelToken, 'Token cancelled')}
        okText="Yes"
        cancelText="No"
      >
        <Tooltip title="Cancel">
          <CloseCircleOutlined className="list-actions-icon" />
        </Tooltip>
      </Popconfirm>
    </>
  );
};

export default TokenActions;
