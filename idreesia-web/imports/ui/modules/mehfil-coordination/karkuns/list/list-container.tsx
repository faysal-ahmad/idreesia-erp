import React from 'react';
import { type RouteComponentProps } from 'react-router';

import { toSafeInteger } from 'meteor/idreesia-common/utilities/lodash';
import {
  useBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import { MehfilCoordinationSubModulePaths as paths } from '/imports/ui/modules/mehfil-coordination';

import List from './list';
import type { PageParams } from './list-filter';

type Props = RouteComponentProps;

const TEXT_PARAMS = [
  'name',
  'cnicNumber',
  'phoneNumber',
  'bloodGroup',
  'locationId',
] as const;

const ListContainer = ({ history, location }: Props) => {
  const { queryParams } = useQueryParams({ history, location });
  useBreadcrumbs(['Mehfil Coordination', 'Karkuns', 'List']);

  // Each param keeps its current value unless the new params name it.
  const setPageParams = (newParams: PageParams) => {
    const has = (key: keyof PageParams) =>
      Object.prototype.hasOwnProperty.call(newParams, key);

    const textValues = TEXT_PARAMS.map(key => {
      const value = has(key)
        ? newParams[key] || ''
        : (queryParams[key] as string) || '';
      return `${key}=${encodeURIComponent(String(value))}`;
    });

    const pageIndexVal = has('pageIndex')
      ? toSafeInteger(newParams.pageIndex) || 0
      : toSafeInteger(queryParams.pageIndex) || 0;
    const pageSizeVal = has('pageSize')
      ? toSafeInteger(newParams.pageSize) || 20
      : toSafeInteger(queryParams.pageSize) || 20;

    history.push(
      `${location.pathname}?${textValues.join('&')}&pageIndex=${pageIndexVal}&pageSize=${pageSizeVal}`
    );
  };

  const handleNewClicked = () => {
    history.push(paths.karkunsNewFormPath);
  };

  const handleItemSelected = (karkun: { _id?: string | null }) => {
    history.push(paths.karkunsEditFormPath(karkun._id ?? ''));
  };

  const {
    pageIndex,
    pageSize,
    name,
    cnicNumber,
    phoneNumber,
    bloodGroup,
    locationId,
  } = queryParams;

  const numPageIndex = pageIndex ? toSafeInteger(pageIndex) : 0;
  const numPageSize = pageSize ? toSafeInteger(pageSize) : 20;

  return (
    <List
      pageIndex={numPageIndex}
      pageSize={numPageSize}
      name={String(name || '')}
      cnicNumber={String(cnicNumber || '')}
      phoneNumber={String(phoneNumber || '')}
      bloodGroup={String(bloodGroup || '')}
      locationId={String(locationId || '')}
      setPageParams={setPageParams}
      handleItemSelected={handleItemSelected}
      handleNewClicked={handleNewClicked}
    />
  );
};

export default ListContainer;
