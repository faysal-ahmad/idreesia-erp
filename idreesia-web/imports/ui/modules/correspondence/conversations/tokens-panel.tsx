import React from 'react';
import { Space } from 'antd';

import { PeghamTokenStatus } from 'meteor/idreesia-common/constants/correspondence';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import TokenActions from '../pegham-tokens/token-actions';
import { PeghamTokenStatusTag } from './display';

interface Props {
  tokens: Array<{ _id: string; tokenNumber: string; status: string }>;
  /** Called after one was closed or cancelled, which also adds to the timeline. */
  onChanged: () => void;
}

/** The Pegham tokens given in the conversation. A pending one can be closed or cancelled. */
const TokensPanel = ({ tokens, onChanged }: Props) => {
  const { canManagePeghamTokens } = useCorrespondenceAccess();

  return (
    <section className="correspondence-panel">
      <h4>Tokens</h4>
      {tokens.length ? (
        tokens.map(token => (
          <div className="correspondence-other-title" key={token._id}>
            <span>{token.tokenNumber}</span>
            <Space size={4}>
              <PeghamTokenStatusTag value={token.status} />
              {canManagePeghamTokens && token.status === PeghamTokenStatus.PENDING ? (
                <TokenActions token={token} onEnded={onChanged} />
              ) : null}
            </Space>
          </div>
        ))
      ) : (
        <div className="correspondence-meta">No associated tokens</div>
      )}
    </section>
  );
};

export default TokensPanel;
