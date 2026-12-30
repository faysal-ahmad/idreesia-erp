import React from 'react';
import { type RouteComponentProps } from 'react-router';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { SyncOutlined } from '@ant-design/icons';
import { Alert, Button, Pagination, Spin, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import type { PagedCorrespondencePeopleQuery } from 'meteor/idreesia-common/types/client-operations';
import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import SearchBox from '../common/search-box';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import { PAGED_CORRESPONDENCE_PEOPLE } from './gql';

type PersonRow = NonNullable<
  NonNullable<PagedCorrespondencePeopleQuery['pagedCorrespondencePeople']>['data']
>[number];

const PARAM_NAMES = ['searchText', 'pageIndex', 'pageSize'];

/** Everyone who has been in touch, by name. */
const PeopleList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.people]);
  const { containerRef, scrollY } = useListScrollY();
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
  });
  const searchText = String(queryParams.searchText ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, previousData, loading, error, refetch } = useQuery(PAGED_CORRESPONDENCE_PEOPLE, {
    variables: {
      searchText: searchText || null,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
    fetchPolicy: 'cache-and-network',
  });
  // While searching, the previous rows stay, and with them the search box and its focus.
  const page = (data ?? (loading ? previousData : undefined))?.pagedCorrespondencePeople;

  // Replaces the URL, so that going back doesn't go through everything typed.
  const handleSearch = (value: string) => {
    const { pathname, search } = history.location;
    const params = new URLSearchParams(search);
    params.set('searchText', value);
    params.set('pageIndex', '0');
    history.replace(`${pathname}?${params.toString()}`);
  };

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_t: unknown, record: PersonRow) => (
        <Link
          to={{ pathname: paths.personPath(record._id), state: { listSearch: location.search } }}
        >
          <span dir="auto">{record.name}</span>
        </Link>
      ),
    },
    {
      title: 'Mobile Number',
      key: 'mobileNumber',
      width: 150,
      render: (_t: unknown, record: PersonRow) => formatMobileNumber(record.mobileNumber),
    },
    { title: 'Landline Number', dataIndex: 'landlineNumber', key: 'landlineNumber', width: 160 },
    { title: 'CNIC Number', dataIndex: 'cnicNumber', key: 'cnicNumber', width: 170 },
    {
      title: 'City / Country',
      key: 'city',
      render: (_t: unknown, record: PersonRow) => (
        <span dir="auto">{[record.city, record.country].filter(Boolean).join(', ')}</span>
      ),
    },
    {
      title: 'Conversations',
      dataIndex: 'conversationCount',
      key: 'conversationCount',
      width: 130,
      align: 'right' as const,
    },
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <SearchBox
        value={searchText}
        loading={loading}
        placeholder="Name, phone number or CNIC"
        onSearch={handleSearch}
      />
      <div className="list-table-header-utilities">
        <Button
          icon={<SyncOutlined />}
          title="Reload Data"
          onClick={() =>
            refetch()
              .then(() => message.success('Data Reloaded', 2))
              .catch(() => undefined)
          }
        />
      </div>
    </div>
  );

  if (loading && !page) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="list-container" ref={containerRef}>
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Table
        className="list-table"
        rowKey="_id"
        dataSource={page?.data ?? []}
        columns={columns}
        title={getTableHeader}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'No people' }}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            onChange={(pageNumber, size) =>
              setPageParams({
                pageIndex: pageNumber - 1,
                pageSize: size,
                searchText: encodeURIComponent(searchText),
              })
            }
            total={page?.totalResults ?? 0}
          />
        )}
      />
    </div>
  );
};

export default PeopleList;
