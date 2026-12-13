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
import { VisitorTokenTypes } from 'meteor/idreesia-common/constants/security';
import { VisitorStaysList } from '/imports/ui/modules/security/visitor-stays';
import { PAGED_VISITOR_STAYS } from '/imports/ui/modules/security/visitor-stays/gql';

import GeneralInfo from './general-info';
import { ISSUED_VISITOR_TOKENS_BY_VISITOR_ID, SECURITY_VISITOR_BY_ID } from '../gql';
import VisitorTokensTab from '../scan/visitor-tokens-tab';

type Props = RouteComponentProps<{ visitorId: string }>;

const TAB_GENERAL = 'general';
const TAB_STAYS = 'stays';
const TAB_BAG = 'bag';
const TAB_PARKING = 'parking';
const VALID_TAB_KEYS = new Set([TAB_GENERAL, TAB_STAYS, TAB_BAG, TAB_PARKING]);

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

  // The counts on the tabs: stays that haven't ended yet, and tokens not yet returned.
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
  const { data: tokensData } = useQuery(ISSUED_VISITOR_TOKENS_BY_VISITOR_ID, {
    variables: { visitorId },
  });
  const issuedTokens = tokensData?.issuedVisitorTokensByVisitorId ?? [];
  const bagTokens = issuedTokens.filter(t => t?.tokenType === VisitorTokenTypes.BAG).length;
  const parkingTokens = issuedTokens.filter(
    t => t?.tokenType === VisitorTokenTypes.PARKING
  ).length;

  const securityVisitorById = data?.securityVisitorById;
  const visitorName = securityVisitorById?.sharedData?.name?.trim();

  useDynamicBreadcrumbs([
    'Security',
    'Visitor Registration',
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

  const cardVisitor = {
    name: securityVisitorById.sharedData?.name,
    parentName: securityVisitorById.sharedData?.parentName,
    cnicNumber: securityVisitorById.sharedData?.cnicNumber,
    referenceName: securityVisitorById.sharedData?.referenceName,
    contactNumber1: securityVisitorById.sharedData?.contactNumber1,
    imageUrl: securityVisitorById.sharedData?.imageUrl,
    city: securityVisitorById.visitorData?.city,
    country: securityVisitorById.visitorData?.country,
    criminalRecord: securityVisitorById.visitorData?.criminalRecord,
  };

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
              showNewButton
              showDutyColumn
              showActionsColumn
              visitor={cardVisitor}
            />
          ),
        },
        {
          key: TAB_BAG,
          label: `Baggage Tokens (${bagTokens})`,
          children: (
            <VisitorTokensTab
              visitorId={visitorId}
              visitorName={visitorName}
              tokenType={VisitorTokenTypes.BAG}
            />
          ),
        },
        {
          key: TAB_PARKING,
          label: `Parking Tokens (${parkingTokens})`,
          children: (
            <VisitorTokensTab
              visitorId={visitorId}
              visitorName={visitorName}
              tokenType={VisitorTokenTypes.PARKING}
            />
          ),
        },
      ]}
    />
  );
};

export default EditForm;
