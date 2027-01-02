import { Migrations } from 'meteor/quave:migrations';

import { ConversationActionType } from 'meteor/idreesia-common/constants/correspondence';
import {
  CorrespondenceConversations,
  CorrespondenceEntries,
  CorrespondenceLibraryResponses,
} from 'meteor/idreesia-common/server/collections/correspondence';

// Responses and notes had one text, in either language. Text with any Urdu script goes to
// the Urdu one, and the rest to the English one.
const URDU_SCRIPT = /[ء-ۿ]/;

Migrations.add({
  version: 41,
  name: 'Give Correspondence responses and notes an Urdu and an English text',
  async up() {
    const conversations = CorrespondenceConversations.rawCollection();
    const entries = CorrespondenceEntries.rawCollection();
    const responses = {
      actionType: {
        $in: [ConversationActionType.RESPONSE_ADDED, ConversationActionType.RESPONSE_CHANGED],
      },
    };
    const renames = [
      [CorrespondenceLibraryResponses.rawCollection(), {}, 'text', 'urduText', 'englishText'],
      [entries, responses, 'text', 'urduText', 'englishText'],
      [entries, {}, 'note', 'urduNote', 'englishNote'],
      [
        conversations,
        {},
        'informationRequest.note',
        'informationRequest.urduNote',
        'informationRequest.englishNote',
      ],
    ] as const;
    for (const [collection, filter, old, urdu, english] of renames) {
      await collection.updateMany(
        { ...filter, [old]: { $regex: URDU_SCRIPT } },
        { $rename: { [old]: urdu } }
      );
      await collection.updateMany(
        { ...filter, [old]: { $exists: true } },
        { $rename: { [old]: english } }
      );
    }
  },
});
