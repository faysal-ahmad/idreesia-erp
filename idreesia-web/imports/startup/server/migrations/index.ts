import { Meteor } from 'meteor/meteor';
import { Migrations } from 'meteor/quave:migrations';

import './1-seed-users';
import './2-create-admin-indexes';
import './3-create-organization';
import './4-create-people-hr-indexes';
import './5-create-security';
import './6-create-stores-indexes';
import './7-create-purchasing-indexes';
import './8-create-workspaces-indexes';
import './9-create-employment-history';
import './10-create-leaves';
import './11-create-loans-and-bonuses';
import './12-create-benefits';
import './13-drop-employee-day-overrides';
import './14-split-manage-visitors';
import './15-create-qms-indexes';
import './16-create-document-indexes';
import './17-create-appraisals';
import './18-create-capa-indexes';
import './19-create-karkun-qms-indexes';
import './20-create-karkun-document-indexes';
import './21-create-karkun-capa-indexes';
import './22-create-ai-indexes';
import './23-create-karkun-ai-indexes';
import './24-rename-token-permissions-and-indexes';
import './25-create-security-booths';
import './26-create-security-incidents';
import './27-create-security-restrictions-lost-found';
import './28-add-security-report-permissions';
import './29-create-security-risks-inspections-drills';
import './30-create-mehfil-coordination-visits';
import './31-create-mehfil-coordination-team-members';
import './32-create-purchasing-projects';
import './33-create-correspondence';
import './34-create-discussions';
import './35-correspondence-letters';
import './36-correspondence-files';
import './37-correspondence-questionnaire-types';
import './38-correspondence-people';
import './39-create-correspondence-ai-indexes';
import './40-create-security-ai-indexes';
import './41-correspondence-languages';
import './42-create-correspondence-pegham-tokens';

Migrations.config({
  log: true,
});

Meteor.startup(async () => {
  await Migrations.migrateTo('latest');
});
