import React from 'react';
import { type RouteComponentProps } from 'react-router';

import { toSafeInteger } from 'meteor/idreesia-common/utilities/lodash';
import {
  useBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import { default as paths } from '/imports/ui/modules/security/submodule-paths';

import { printQueryString, type SecurityCardKind, type SecurityCardType } from '../common';
import List, { type SecurityCardPersonRow } from './list';
import { type PageParams } from './list-filter';

const FILTER_PARAMS = ['name', 'dutyId', 'dutyShiftId', 'jobId', 'card'] as const;

const PRINT_PATHS: Record<SecurityCardKind, Record<SecurityCardType, string>> = {
  karkun: {
    meeting: paths.securityCardsKarkunsMeetingCardsPath,
    identity: paths.securityCardsKarkunsKarkunCardsPath,
  },
  employee: {
    meeting: paths.securityCardsEmployeesMeetingCardsPath,
    identity: paths.securityCardsEmployeesEmployeeCardsPath,
  },
};

type Props = RouteComponentProps & { kind: SecurityCardKind };

const ListContainer = ({ kind, history, location }: Props) => {
  useBreadcrumbs([
    'Security',
    'Security Cards',
    kind === 'karkun' ? 'Karkuns' : 'Employees',
  ]);
  const { queryParams } = useQueryParams({ history, location });
  const param = (key: string) => String(queryParams[key] || '');

  const setPageParams = (newParams: PageParams) => {
    const has = (key: keyof PageParams) =>
      Object.prototype.hasOwnProperty.call(newParams, key);
    const search = new URLSearchParams();
    for (const key of FILTER_PARAMS) {
      search.set(key, has(key) ? String(newParams[key] || '') : param(key));
    }
    search.set(
      'pageIndex',
      String(has('pageIndex') ? toSafeInteger(newParams.pageIndex) : toSafeInteger(param('pageIndex')))
    );
    search.set(
      'pageSize',
      String(
        (has('pageSize') ? toSafeInteger(newParams.pageSize) : toSafeInteger(param('pageSize'))) ||
          20
      )
    );
    history.push(`${location.pathname}?${search.toString()}`);
  };

  const handlePrint = (cardType: SecurityCardType, rows: SecurityCardPersonRow[]) => {
    if (rows.length === 0) return;
    history.push(
      `${PRINT_PATHS[kind][cardType]}?${printQueryString({
        personIds: rows.map(row => row._id),
        dutyId: kind === 'karkun' ? param('dutyId') : null,
        dutyShiftId: kind === 'karkun' ? param('dutyShiftId') : null,
      })}`
    );
  };

  return (
    <List
      kind={kind}
      pageIndex={toSafeInteger(param('pageIndex'))}
      pageSize={toSafeInteger(param('pageSize')) || 20}
      name={param('name')}
      dutyId={param('dutyId')}
      dutyShiftId={param('dutyShiftId')}
      jobId={param('jobId')}
      card={param('card')}
      setPageParams={setPageParams}
      onPrint={handlePrint}
    />
  );
};

export const KarkunsListContainer = (props: RouteComponentProps) => (
  <ListContainer {...props} kind="karkun" />
);

export const EmployeesListContainer = (props: RouteComponentProps) => (
  <ListContainer {...props} kind="employee" />
);
