import {
  INBOX_STATES,
  ConversationStateNames,
} from 'meteor/idreesia-common/constants/correspondence';

/** The states an inbox can be for. One that another inbox has can't be picked. */
export const stateOptions = (
  inboxes: Array<{ _id: string; name: string; state?: string | null }>,
  inboxId?: string
) =>
  INBOX_STATES.map(state => {
    const other = inboxes.find(inbox => inbox.state === state && inbox._id !== inboxId);
    return {
      value: state as string,
      label: other
        ? `${ConversationStateNames[state]} (${other.name})`
        : ConversationStateNames[state],
      disabled: !!other,
    };
  });
