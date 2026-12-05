import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { DisciplinaryAction as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { DisciplinaryActionDocument } from './qms-types';

class DisciplinaryActions extends AggregatableCollection<DisciplinaryActionDocument> {
  constructor(name = 'hr-disciplinary-actions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new DisciplinaryActions();
