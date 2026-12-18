import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityEventReview as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityEventReviewDocument } from './incident-types';

class SecurityEventReviews extends AggregatableCollection<SecurityEventReviewDocument> {
  constructor(name = 'security-event-reviews', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityEventReviews();
