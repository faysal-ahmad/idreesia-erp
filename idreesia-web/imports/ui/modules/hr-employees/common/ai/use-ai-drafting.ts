import { useQuery } from '@apollo/client/react';

import { HR_AI_STATUS } from '../../ai-assistant/gql';

/**
 * Whether AI drafting can be offered: the server has the DO key. Pass false to skip asking (the user can't
 * draft anyway).
 */
export const useAiDrafting = (canDraft: boolean) => {
  const { data } = useQuery(HR_AI_STATUS, { skip: !canDraft, fetchPolicy: 'cache-first' });
  const status = data?.hrAiStatus;
  return { aiDrafting: canDraft && !!status?.configured };
};
