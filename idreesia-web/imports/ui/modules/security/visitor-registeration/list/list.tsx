import React, { useRef, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Button,
  Drawer,
  Dropdown,
  Space,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';
import { downloadReport } from 'meteor/idreesia-common/utilities';
import {
  DownloadOutlined,
  UploadOutlined,
  PlusCircleOutlined,
  SettingOutlined,
  ScanOutlined,
} from '@ant-design/icons';

import {
  useBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import { useDistinctCities } from 'meteor/idreesia-common/hooks/security';
import { toSafeInteger } from 'meteor/idreesia-common/utilities/lodash';

import {
  PersonGeneralList,
  PersonGeneralListFilter,
  PersonGeneralListFilterChips,
} from '/imports/ui/modules/common';
import type { PersonListItem } from '/imports/ui/modules/common/visitors/list';
import { VisitorStaysList } from '/imports/ui/modules/security/visitor-stays';
import { SecuritySubModulePaths as paths } from '/imports/ui/modules/security';
import { ALL_PEOPLE_TAGS } from '/imports/ui/modules/admin/people-tags/gql';

import { PAGED_SECURITY_VISITORS, DELETE_SECURITY_VISITOR } from '../gql';
import useCanDeleteVisitors from '../use-can-delete-visitors';

type VisitorRecord = PersonListItem;

type Props = RouteComponentProps;

const List = ({ history, location }: Props) => {
  useBreadcrumbs(['Security', 'Visitor Registration', 'List']);

  const visitorsList = useRef<InstanceType<typeof PersonGeneralList> | null>(null);
  const [showStayList, setShowStayList] = useState(false);
  const [visitorForStayList, setVisitorForStayList] = useState<VisitorRecord | null>(null);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: [
      'name',
      'cnicNumber',
      'phoneNumber',
      'city',
      'ehadDuration',
      'additionalInfo',
      'updatedBetween',
      'tagId',
      'pageIndex',
      'pageSize',
    ],
  });

  const canDeleteVisitors = useCanDeleteVisitors();
  const [deleteSecurityVisitor] = useMutation(DELETE_SECURITY_VISITOR);
  const { distinctCities, distinctCitiesRefetch } = useDistinctCities(
    'cache-first'
  );
  const { data: peopleTagsData } = useQuery(ALL_PEOPLE_TAGS);
  const { data, refetch } = useQuery(PAGED_SECURITY_VISITORS, {
    variables: { filter: queryParams },
  });

  const {
    name,
    cnicNumber,
    phoneNumber,
    city,
    ehadDuration,
    additionalInfo,
    updatedBetween,
    tagId,
    pageIndex,
    pageSize,
  } = queryParams;

  const filterTags = (peopleTagsData?.allPeopleTags ?? []).flatMap((tag) =>
    tag?._id ? [{ _id: tag._id, name: tag.name }] : []
  );

  const refreshData = async () => {
    await refetch();
    await distinctCitiesRefetch();
  };

  const handleFilterSetPageParams = (params: {
    pageIndex?: string | number;
    name?: string;
    cnicNumber?: string;
    phoneNumber?: string;
    city?: string;
    ehadDuration?: string;
    additionalInfo?: string;
    updatedBetween?: string;
    tagId?: string;
  }) => {
    setPageParams(params);
  };

  const handleListSetPageParams = (params: { pageIndex: string; pageSize: string }) => {
    setPageParams(params);
  };

  const handleSelectItem = (visitor: VisitorRecord) => {
    history.push(paths.visitorRegistrationEditFormPath(visitor._id));
  };

  const handleDeleteItem = (record: VisitorRecord) => {
    deleteSecurityVisitor({
      variables: {
        _id: record._id,
      },
    })
      .then(() => {
        refetch();
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  const handleNewClicked = () => {
    history.push(paths.visitorRegistrationNewFormPath);
  };

  const handleUploadClicked = () => {
    history.push(paths.visitorRegistrationUploadFormPath);
  };

  const handleScanClicked = () => {
    history.push(paths.visitorRegistrationPath);
  };

  const handleAuditLogsAction = (visitor: VisitorRecord) => {
    history.push(`${paths.auditLogsPath}?entityId=${visitor._id}`);
  };

  const handleStayHistoryAction = (visitor: VisitorRecord) => {
    setShowStayList(true);
    setVisitorForStayList(visitor);
  };

  const handleStayListClose = () => {
    setShowStayList(false);
    setVisitorForStayList(null);
  };

  const handleDownloadSelectedAsCSV = () => {
    const selectedRows = visitorsList.current?.getSelectedRows() ?? [];
    if (selectedRows.length === 0) return;

    const reportArgs = (selectedRows as PersonListItem[]).map((row) => row._id);
    downloadReport('Visitors', reportArgs.join(',')).catch(() =>
      message.error('The report could not be downloaded.', 5)
    );
  };

  const handleDownloadAllAsCSV = () => {
    downloadReport('Visitors', 'all').catch(() =>
      message.error('The report could not be downloaded.', 5)
    );
  };

  const getActionsMenu = () => {
    const menuItems = [
      {
        key: '1',
        label: (
          <>
            <DownloadOutlined />&nbsp;
            Download Selected
          </>
        ),
        onClick: handleDownloadSelectedAsCSV,
      },
      {
        key: '2',
        label: (
          <>
            <UploadOutlined />&nbsp;
            Download All
          </>
        ),
        onClick: handleDownloadAllAsCSV,
      },
      { type: 'divider' as const },
      {
        key: '3',
        label: (
          <>
            <UploadOutlined />&nbsp;
            Upload CSV Data
          </>
        ),
        onClick: handleUploadClicked,
      },
    ];

    return (
      <Dropdown menu={{ items: menuItems }}>
        <Button icon={<SettingOutlined />} />
      </Dropdown>
    );
  };

  const filterProps = {
    name: name as string | undefined,
    cnicNumber: cnicNumber as string | undefined,
    phoneNumber: phoneNumber as string | undefined,
    city: city as string | undefined,
    ehadDuration: ehadDuration as string | undefined,
    additionalInfo: additionalInfo as string | undefined,
    updatedBetween: updatedBetween as string | undefined,
    tagId: tagId as string | undefined,
    showAdditionalInfoFilter: true,
    distinctCities: distinctCities ?? [],
    tags: filterTags,
    setPageParams: handleFilterSetPageParams,
    refreshData,
  };

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        <Button
          type="primary"
          icon={<PlusCircleOutlined />}
          onClick={handleNewClicked}
        >
          New Visitor
        </Button>
        <Button icon={<ScanOutlined />} onClick={handleScanClicked}>
          Scan CNIC
        </Button>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <PersonGeneralListFilter {...filterProps} />
          {getActionsMenu()}
        </Space>
        <PersonGeneralListFilterChips {...filterProps} />
      </div>
    </div>
  );

  const pagedData = data?.pagedSecurityVisitors;
  const pagedSecurityVisitors = {
    totalResults: pagedData?.totalResults ?? 0,
    data: (pagedData?.data ?? []).flatMap((person) =>
      person?._id
        ? [
            {
              _id: person._id,
              name: person.sharedData?.name,
              parentName: person.sharedData?.parentName,
              referenceName: person.sharedData?.referenceName,
              cnicNumber: person.sharedData?.cnicNumber,
              contactNumber1: person.sharedData?.contactNumber1,
              contactNumber2: person.sharedData?.contactNumber2,
              city: person.visitorData?.city,
              country: person.visitorData?.country,
              imageUrl: person.sharedData?.imageUrl,
              imageThumbnailUrl: person.sharedData?.imageThumbnailUrl,
              imageVectorStatus: person.sharedData?.imageVectorData?.status,
              criminalRecord: person.visitorData?.criminalRecord,
              otherNotes: person.visitorData?.otherNotes,
              isKarkun: person.isKarkun,
              isEmployee: person.isEmployee,
              tags: person.sharedData?.tags,
            } as PersonListItem,
          ]
        : []
    ),
  };
  const numPageIndex = pageIndex ? toSafeInteger(pageIndex) : 0;
  const numPageSize = pageSize ? toSafeInteger(pageSize) : 20;

  return (
    <>
      <PersonGeneralList
        ref={visitorsList}
        itemsLabel="visitors"
        showSelectionColumn
        showCnicColumn
        showPhoneNumbersColumn
        showCityCountryColumn
        showStayHistoryAction
        showAuditLogsAction
        showDeleteAction={canDeleteVisitors}
        listHeader={getTableHeader}
        handleSelectItem={handleSelectItem}
        handleDeleteItem={handleDeleteItem}
        handleStayHistoryAction={handleStayHistoryAction}
        handleAuditLogsAction={handleAuditLogsAction}
        setPageParams={handleListSetPageParams}
        pageIndex={numPageIndex}
        pageSize={numPageSize}
        pagedData={pagedSecurityVisitors}
      />
      <Drawer
        title="Stay History"
        size={600}
        onClose={handleStayListClose}
        open={showStayList}
      >
        {visitorForStayList ? (
          <VisitorStaysList
            showNewButton
            showActionsColumn
            visitorId={visitorForStayList._id}
            visitor={{
              name: visitorForStayList.name,
              parentName: visitorForStayList.parentName,
              cnicNumber: visitorForStayList.cnicNumber,
              referenceName: visitorForStayList.referenceName,
              contactNumber1: visitorForStayList.contactNumber1,
              imageUrl: visitorForStayList.imageUrl,
              city: visitorForStayList.city,
              country: visitorForStayList.country,
              criminalRecord: visitorForStayList.criminalRecord,
            }}
          />
        ) : null}
      </Drawer>
    </>
  );
};

export default List;
