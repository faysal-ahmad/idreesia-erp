export const DEFAULT_SORT_ORDER = 'desc';
export const DEFAULT_SORT_BY = 'stayDate';

export const SORT_BY = {
  NAME: 'name',
  CITY: 'city',
  STAY_DATE: 'stayDate',
};

/** Visitor Report: one row per visitor, newest activity first by default. */
export const VISITOR_REPORT_SORT_BY = {
  NAME: 'name',
  CITY: 'city',
  ACTIVITY_DATE: 'activityDate',
};
export const VISITOR_REPORT_DEFAULT_SORT_BY = VISITOR_REPORT_SORT_BY.ACTIVITY_DATE;
export const VISITOR_REPORT_DEFAULT_SORT_ORDER = 'desc';

/** The Visitor Report's Activity filter values. */
export const VisitorReportActivities = {
  NIGHT_STAY: 'stay',
  BAGGAGE: 'baggage',
  PARKING: 'parking',
};
