import React from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import dayjs from 'dayjs';
import { Empty, Spin, Tabs } from 'antd';

import {
  useDynamicBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import { Formats } from 'meteor/idreesia-common/constants';
import { VisitorCardTypes } from 'meteor/idreesia-common/constants/security';
import { VisitorStaysList } from '/imports/ui/modules/security/visitor-stays';
import { PAGED_VISITOR_STAYS } from '/imports/ui/modules/security/visitor-stays/gql';
import { PersonIncidents, useSecurityIncidentAccess } from '/imports/ui/modules/security/incidents';

import GeneralInfo from './general-info';
import { ISSUED_VISITOR_CARDS_BY_VISITOR_ID, SECURITY_VISITOR_BY_ID } from '../gql';
import VisitorCardsTab from './visitor-cards-tab';

type Props = RouteComponentProps<{ visitorId: string }>;

const TAB_GENERAL = 'general';
const TAB_STAYS = 'stays';
const TAB_BAGGAGE = 'baggage';
const TAB_PARKING = 'parking';
const TAB_INCIDENTS = 'incidents';
const VALID_TAB_KEYS = new Set([TAB_GENERAL, TAB_STAYS, TAB_BAGGAGE, TAB_PARKING, TAB_INCIDENTS]);

const normalizeTabKey = (key: string) => {
  // Current keys, plus legacy numeric URLs from earlier tab layouts
  if (key === TAB_GENERAL || key === '1') return TAB_GENERAL;
  if (key === TAB_STAYS || key === '3' || key === '4') return TAB_STAYS;
  // Legacy key 2 was Picture (now part of General Info)
  if (key === '2') return TAB_GENERAL;
  return VALID_TAB_KEYS.has(key) ? key : TAB_GENERAL;
};

const EditForm = ({ history, location, match }: Props) => {
  const visitorId = match.params.visitorId;
  const { canView: canViewIncidents } = useSecurityIncidentAccess();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: ['default-active-tab'],
    paramDefaultValues: { 'default-active-tab': TAB_GENERAL },
  });

  const activeKey = normalizeTabKey(
    String(queryParams['default-active-tab'] || TAB_GENERAL)
  );

  const { data, loading } = useQuery(SECURITY_VISITOR_BY_ID, {
    variables: { _id: visitorId },
  });

  // The counts on the tabs: stays that haven't ended yet, and cards not yet returned.
  const { data: activeStaysData } = useQuery(PAGED_VISITOR_STAYS, {
    variables: {
      queryString: new URLSearchParams({
        visitorId,
        excludeCancelled: 'true',
        startDate: dayjs().format(Formats.DATE_FORMAT),
        pageIndex: '0',
        pageSize: '1',
      }).toString(),
    },
  });
  const activeStays = activeStaysData?.pagedVisitorStays?.totalResults ?? 0;
  const { data: cardsData } = useQuery(ISSUED_VISITOR_CARDS_BY_VISITOR_ID, {
    variables: { visitorId },
  });
  const issuedCards = cardsData?.issuedVisitorCardsByVisitorId ?? [];
  const baggageCards = issuedCards.filter(c => c?.cardType === VisitorCardTypes.BAGGAGE).length;
  const parkingCards = issuedCards.filter(
    c => c?.cardType === VisitorCardTypes.PARKING
  ).length;

  const securityVisitorById = data?.securityVisitorById;
  const visitorName = securityVisitorById?.sharedData?.name?.trim();

  useDynamicBreadcrumbs([
    'Security',
    'Visitors',
    visitorName || 'Edit',
  ]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!securityVisitorById) {
    return (
      <Empty
        description="Visitor not found"
        style={{ padding: '80px 0' }}
      />
    );
  }

  return (
    <Tabs
      activeKey={activeKey}
      onChange={(key) => {
        setPageParams({ 'default-active-tab': key });
      }}
      items={[
        {
          key: TAB_GENERAL,
          label: 'General Info',
          children: (
            <GeneralInfo
              history={history}
              visitorId={visitorId}
              securityVisitorById={securityVisitorById}
            />
          ),
        },
        {
          key: TAB_STAYS,
          label: `Stay History (${activeStays})`,
          children: (
            <VisitorStaysList
              visitorId={visitorId}
              showDutyColumn
            />
          ),
        },
        {
          key: TAB_BAGGAGE,
          label: `Baggage Cards (${baggageCards})`,
          children: (
            <VisitorCardsTab
              visitorId={visitorId}
              cardType={VisitorCardTypes.BAGGAGE}
            />
          ),
        },
        {
          key: TAB_PARKING,
          label: `Parking Cards (${parkingCards})`,
          children: (
            <VisitorCardsTab
              visitorId={visitorId}
              cardType={VisitorCardTypes.PARKING}
            />
          ),
        },
        ...(canViewIncidents
          ? [
              {
                key: TAB_INCIDENTS,
                label: 'Incidents',
                children: <PersonIncidents personId={visitorId} />,
              },
            ]
          : []),
      ]}
    />
  );
};

export default EditForm;
