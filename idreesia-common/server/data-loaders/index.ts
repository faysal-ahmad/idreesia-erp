import {
  locationCommitteesDataLoader,
  mehfilTemplateDutiesDataLoader,
  orgLocationsDataLoader,
} from './admin';
import {
  attachmentsDataLoader,
  peopleDataLoader,
  usersDataLoader,
} from './common';
import {
  correspondenceConversationCountsDataLoader,
  correspondenceConversationsDataLoader,
  correspondencePeopleDataLoader,
  correspondenceIssueCategoriesDataLoader,
} from './correspondence';
import {
  bonusRunsDataLoader,
  bonusRunTotalsDataLoader,
  bonusTypesDataLoader,
  competenciesDataLoader,
  jobsDataLoader,
  karkunTeamsDataLoader,
  loanOutstandingsDataLoader,
  loansDataLoader,
  trainingCoursesDataLoader,
  hrDocumentsDataLoader,
  karkunCompetenciesDataLoader,
  karkunDocumentsDataLoader,
  karkunTrainingCoursesDataLoader,
  dutiesDataLoader,
  dutyLocationsDataLoader,
  dutyShiftsDataLoader,
} from './hr';
import {
  itemCategoriesDataLoader,
  locationsDataLoader,
  physicalStoresDataLoader,
  stockItemsDataLoader,
  vendorsDataLoader,
} from './inventory';
import {
  visitLocationsDataLoader,
  visitOpenActionItemCountsDataLoader,
  visitsDataLoader,
} from './mehfil-coordination';
import { citiesDataLoader, cityMehfilsDataLoader } from './outstation';
import {
  securityAreasDataLoader,
  securityBoothsDataLoader,
  securityEventsDataLoader,
  securityIncidentCategoriesDataLoader,
} from './security';
import {
  purchasingOrdersDataLoader,
  purchasingPettyCashExpenseHeadsDataLoader,
  purchasingPettyCashFundsDataLoader,
  purchasingProjectsDataLoader,
  purchasingVendorsDataLoader,
} from './purchasing';

export function getDataLoaders() {
  return {
    admin: {
      locationCommittees: locationCommitteesDataLoader(),
      mehfilTemplateDuties: mehfilTemplateDutiesDataLoader(),
      orgLocations: orgLocationsDataLoader(),
    },
    common: {
      attachments: attachmentsDataLoader(),
      people: peopleDataLoader(),
      users: usersDataLoader(),
    },
    correspondence: {
      conversationCounts: correspondenceConversationCountsDataLoader(),
      conversations: correspondenceConversationsDataLoader(),
      people: correspondencePeopleDataLoader(),
      issueCategories: correspondenceIssueCategoriesDataLoader(),
    },
    hr: {
      jobs: jobsDataLoader(),
      karkunTeams: karkunTeamsDataLoader(),
      loans: loansDataLoader(),
      loanOutstandings: loanOutstandingsDataLoader(),
      bonusTypes: bonusTypesDataLoader(),
      bonusRuns: bonusRunsDataLoader(),
      bonusRunTotals: bonusRunTotalsDataLoader(),
      competencies: competenciesDataLoader(),
      trainingCourses: trainingCoursesDataLoader(),
      hrDocuments: hrDocumentsDataLoader(),
      karkunCompetencies: karkunCompetenciesDataLoader(),
      karkunTrainingCourses: karkunTrainingCoursesDataLoader(),
      karkunDocuments: karkunDocumentsDataLoader(),
      duties: dutiesDataLoader(),
      dutyLocations: dutyLocationsDataLoader(),
      dutyShifts: dutyShiftsDataLoader(),
    },
    inventory: {
      itemCategories: itemCategoriesDataLoader(),
      locations: locationsDataLoader(),
      physicalStores: physicalStoresDataLoader(),
      stockItems: stockItemsDataLoader(),
      vendors: vendorsDataLoader(),
    },
    mehfilCoordination: {
      visits: visitsDataLoader(),
      visitLocations: visitLocationsDataLoader(),
      visitOpenActionItemCounts: visitOpenActionItemCountsDataLoader(),
    },
    purchasing: {
      orders: purchasingOrdersDataLoader(),
      pettyCashExpenseHeads: purchasingPettyCashExpenseHeadsDataLoader(),
      pettyCashFunds: purchasingPettyCashFundsDataLoader(),
      projects: purchasingProjectsDataLoader(),
      vendors: purchasingVendorsDataLoader(),
    },
    outstation: {
      cities: citiesDataLoader(),
      cityMehfils: cityMehfilsDataLoader(),
    },
    security: {
      incidentCategories: securityIncidentCategoriesDataLoader(),
      areas: securityAreasDataLoader(),
      events: securityEventsDataLoader(),
      booths: securityBoothsDataLoader(),
    },
  };
}
