import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { DeleteOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space, message } from 'antd';
import { useMutation, useQuery } from '@apollo/client/react';

import {
  useBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import { useDistinctCities } from 'meteor/idreesia-common/hooks/security';
import { toSafeInteger } from 'meteor/idreesia-common/utilities/lodash';

import {
  PersonGeneralListFilter,
  PersonGeneralListFilterChips,
} from '/imports/ui/modules/common';
import { ALL_PEOPLE_TAGS } from '/imports/ui/modules/admin/people-tags/gql';
import { AdminSubModulePaths as paths } from '/imports/ui/modules/admin';

import {
  PAGED_DELETED_PEOPLE,
  DELETED_PERSON_RELATION_COUNTS,
  HARD_DELETE_PEOPLE,
  RESTORE_PERSON,
} from './gql';
import DeletedPeopleList, {
  type DeletedPersonListItem,
} from './person-list';

type Props = RouteComponentProps;

const List = ({ history, location }: Props) => {
  useBreadcrumbs(['Admin', 'Data Management', 'Deleted People']);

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

  const { distinctCities, distinctCitiesRefetch } = useDistinctCities(
    'cache-first'
  );
  const { data: peopleTagsData } = useQuery(ALL_PEOPLE_TAGS);
  const { data, refetch } = useQuery(PAGED_DELETED_PEOPLE, {
    variables: { filter: queryParams },
  });

  const pageIds = (data?.pagedDeletedPeople?.data ?? []).flatMap((person) =>
    person?._id ? [person._id] : []
  );
  const { data: relationCountsData, loading: relationCountsLoading } = useQuery(
    DELETED_PERSON_RELATION_COUNTS,
    {
      variables: { ids: pageIds },
      skip: pageIds.length === 0,
    }
  );
  const relationCountsByPersonId = Object.fromEntries(
    (relationCountsData?.deletedPersonRelationCounts ?? []).map((item) => [
      item.personId,
      item,
    ])
  );

  const [selectedPersonIds, setSelectedPersonIds] = useState<string[]>([]);

  const [hardDeletePeople, { loading: hardDeletingPeople }] = useMutation(
    HARD_DELETE_PEOPLE,
    {
      refetchQueries: ['pagedDeletedPeople', 'deletedPersonRelationCounts'],
    }
  );
  const [restorePerson] = useMutation(RESTORE_PERSON, {
    refetchQueries: ['pagedDeletedPeople', 'deletedPersonRelationCounts'],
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
    // A new filter can hide selected people, so don't carry them over.
    setSelectedPersonIds([]);
    setPageParams(params);
  };

  const handleListSetPageParams = (params: { pageIndex: string; pageSize: string }) => {
    setPageParams(params);
  };

  const handleSelectItem = (person: DeletedPersonListItem) => {
    history.push(paths.deletedPersonEditFormPath(person._id));
  };

  const handleHardDeleteSelected = () => {
    if (selectedPersonIds.length === 0) return;
    hardDeletePeople({
      variables: { _ids: selectedPersonIds },
    })
      .then(({ data: result }) => {
        const deletedCount = result?.hardDeletePeople ?? 0;
        const skippedCount = selectedPersonIds.length - deletedCount;
        const text = `Permanently deleted ${deletedCount} people`;
        if (skippedCount > 0) {
          message.warning(
            `${text}. Skipped ${skippedCount} that could not be deleted.`,
            5
          );
        } else {
          message.success(text, 2);
        }
        setSelectedPersonIds([]);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  const handleRestoreItem = (person: DeletedPersonListItem) => {
    restorePerson({
      variables: { _id: person._id },
    })
      .then(() => {
        setSelectedPersonIds((prev) =>
          prev.filter((_id) => _id !== person._id)
        );
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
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
        <Popconfirm
          title={`Are you sure you want to permanently delete ${selectedPersonIds.length} selected people?`}
          onConfirm={handleHardDeleteSelected}
          okText="Yes"
          cancelText="No"
          disabled={selectedPersonIds.length === 0}
        >
          <Button
            danger
            icon={<DeleteOutlined />}
            disabled={selectedPersonIds.length === 0}
            loading={hardDeletingPeople}
            title="Delete Selected Permanently"
          >
            {selectedPersonIds.length > 0
              ? `Delete Permanently (${selectedPersonIds.length})`
              : 'Delete Permanently'}
          </Button>
        </Popconfirm>
      </Space>
      <div className="list-table-header-utilities">
        <PersonGeneralListFilter {...filterProps} />
        <PersonGeneralListFilterChips {...filterProps} />
      </div>
    </div>
  );

  const pagedData = data?.pagedDeletedPeople;
  const pagedDeletedPeople = {
    totalResults: pagedData?.totalResults ?? 0,
    data: (pagedData?.data ?? []).flatMap((person) =>
      person?._id
        ? [
            {
              _id: person._id,
              name: person.sharedData?.name,
              cnicNumber: person.sharedData?.cnicNumber,
              contactNumber1: person.sharedData?.contactNumber1,
              contactNumber2: person.sharedData?.contactNumber2,
              city: person.visitorData?.city,
              country: person.visitorData?.country,
              imageUrl: person.sharedData?.imageUrl,
              criminalRecord: person.visitorData?.criminalRecord,
              otherNotes: person.visitorData?.otherNotes,
              isKarkun: person.isKarkun,
              isEmployee: person.isEmployee,
              tags: person.sharedData?.tags,
            } as DeletedPersonListItem,
          ]
        : []
    ),
  };
  const numPageIndex = pageIndex ? toSafeInteger(pageIndex) : 0;
  const numPageSize = pageSize ? toSafeInteger(pageSize) : 20;

  return (
    <DeletedPeopleList
      listHeader={getTableHeader}
      handleSelectItem={handleSelectItem}
      handleRestoreItem={handleRestoreItem}
      setPageParams={handleListSetPageParams}
      pageIndex={numPageIndex}
      pageSize={numPageSize}
      pagedData={pagedDeletedPeople}
      relationCountsByPersonId={relationCountsByPersonId}
      relationCountsLoading={relationCountsLoading}
      selectedPersonIds={selectedPersonIds}
      setSelectedPersonIds={setSelectedPersonIds}
    />
  );
};

export default List;
