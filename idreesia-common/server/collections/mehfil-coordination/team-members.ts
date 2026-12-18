import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { MehfilCoordinationTeamMember as Schema } from 'meteor/idreesia-common/server/schemas/mehfil-coordination';

import type { TeamMemberDocument } from './types';

class MehfilCoordinationTeamMembers extends AggregatableCollection<TeamMemberDocument> {
  constructor(name = 'mehfil-coordination-team-members', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new MehfilCoordinationTeamMembers();
