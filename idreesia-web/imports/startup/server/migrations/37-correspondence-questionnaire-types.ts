import { Migrations } from 'meteor/quave:migrations';

import { QuestionnaireType } from 'meteor/idreesia-common/constants/correspondence';
import { CorrespondenceQuestionnaires } from 'meteor/idreesia-common/server/collections/correspondence';

Migrations.add({
  version: 37,
  name: 'Give the existing Correspondence questionnaires the type issue',
  async up() {
    await CorrespondenceQuestionnaires.rawCollection().updateMany(
      { type: { $exists: false } },
      { $set: { type: QuestionnaireType.ISSUE } }
    );
  },
});
