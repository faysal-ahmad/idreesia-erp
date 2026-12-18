import React, { useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, SyncOutlined, UserAddOutlined } from '@ant-design/icons';
import {
  Button,
  Flex,
  Pagination,
  Popconfirm,
  Row,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import dayjs from 'dayjs';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { AllMehfilCoordinationTeamMembersQuery } from 'meteor/idreesia-common/types/client-operations';
import { message } from '/imports/ui/antd-feedback';
import {
  PersonName,
  PersonPickerDrawer,
  type PickerPerson,
} from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useMehfilCoordinationAccess } from '../common/use-mehfil-coordination-access';
import { default as paths } from '../submodule-paths';
import {
  ADD_TEAM_MEMBER,
  ALL_TEAM_MEMBERS,
  REMOVE_TEAM_MEMBER,
  teamKarkunSource,
} from './gql';

type TeamMemberRow = NonNullable<
  NonNullable<AllMehfilCoordinationTeamMembersQuery['allMehfilCoordinationTeamMembers']>[number]
>;

const REFETCH = ['allMehfilCoordinationTeamMembers'];

const reportError = (error: Error) => message.error(error.message, 5);

const nameOf = (row: TeamMemberRow) => row.person?.sharedData?.name ?? '';

/**
 * The karkuns currently on the mehfil coordination team, who go on visits.
 * Being on the team gives no access to the module.
 */
const List = () => {
  useBreadcrumbs(['Mehfil Coordination', 'Setup', 'Team Members']);
  const history = useHistory();
  const { canManageSetupData, canViewKarkuns } = useMehfilCoordinationAccess();
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  const { data, loading, refetch } = useQuery(ALL_TEAM_MEMBERS, {
    fetchPolicy: 'cache-and-network',
  });
  const [addMember] = useMutation(ADD_TEAM_MEMBER, { refetchQueries: REFETCH });
  const [removeMember] = useMutation(REMOVE_TEAM_MEMBER, { refetchQueries: REFETCH });

  const members = useMemo(
    () =>
      (data?.allMehfilCoordinationTeamMembers ?? [])
        .filter((row): row is TeamMemberRow => row != null)
        .sort((a, b) => nameOf(a).localeCompare(nameOf(b))),
    [data]
  );

  const handleAdd = (karkun: PickerPerson) => {
    setAddingId(karkun._id);
    addMember({ variables: { personId: karkun._id } })
      .then(() => message.success(`${karkun.name} added to the team.`, 3))
      .catch(reportError)
      .finally(() => setAddingId(null));
  };

  const handleRemove = (row: TeamMemberRow) => {
    removeMember({ variables: { personId: row.personId } })
      .then(() => message.success(`${nameOf(row) || 'Member'} removed from the team.`, 3))
      .catch(reportError);
  };

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_text: unknown, row: TeamMemberRow) => {
        const { person } = row;
        if (!person?._id) return <Tag>Person not found</Tag>;
        const isCurrentKarkun = !!person.isKarkun && !person.deletedAt;
        return (
          <Flex justify="space-between" align="center" gap={8}>
            <PersonName
              person={{
                _id: person._id,
                name: person.sharedData?.name ?? '',
                imageUrl: person.sharedData?.imageUrl ?? undefined,
                imageThumbnailUrl: person.sharedData?.imageThumbnailUrl ?? undefined,
              }}
              onPersonNameClicked={
                canViewKarkuns && isCurrentKarkun
                  ? () => history.push(paths.karkunsEditFormPath(person._id as string))
                  : undefined
              }
            />
            {isCurrentKarkun ? null : <Tag color="warning">No longer a karkun</Tag>}
          </Flex>
        );
      },
    },
    {
      title: 'Contact Number',
      key: 'contactNumber',
      width: 160,
      render: (_text: unknown, row: TeamMemberRow) => {
        const { contactNumber1, contactNumber2 } = row.person?.sharedData ?? {};
        return [contactNumber1, contactNumber2]
          .filter(Boolean)
          .map(number => <Row key={number}>{number}</Row>);
      },
    },
    {
      title: 'City/Mehfil',
      key: 'cityMehfil',
      width: 220,
      render: (_text: unknown, row: TeamMemberRow) =>
        [
          row.person?.karkunData?.cityLocation?.name,
          row.person?.karkunData?.mehfilLocation?.name,
        ]
          .filter(Boolean)
          .join(' - '),
    },
    {
      title: 'Added On',
      key: 'createdAt',
      width: 130,
      render: (_text: unknown, row: TeamMemberRow) =>
        row.createdAt ? dayjs(Number(row.createdAt)).format('DD MMM YYYY') : '',
    },
    ...(canManageSetupData
      ? [
          {
            key: 'action',
            width: 60,
            render: (_text: unknown, row: TeamMemberRow) => (
              <div className="list-actions-column">
                <Popconfirm
                  title={`Remove ${nameOf(row) || 'this person'} from the team?`}
                  onConfirm={() => handleRemove(row)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Tooltip title="Remove from team">
                    <DeleteOutlined className="list-actions-icon" />
                  </Tooltip>
                </Popconfirm>
              </div>
            ),
          },
        ]
      : []),
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManageSetupData ? (
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={() => setPickerOpen(true)}
          >
            Add Member
          </Button>
        ) : null}
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch()}
            title="Reload Data"
          />
        </Space>
      </div>
    </div>
  );

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  // Stay on a page that still exists after members are removed.
  const lastPageIndex = Math.max(0, Math.ceil(members.length / pageSize) - 1);
  const currentPageIndex = Math.min(pageIndex, lastPageIndex);
  const pageRows = members.slice(
    currentPageIndex * pageSize,
    (currentPageIndex + 1) * pageSize
  );

  const onPageChange = (nextPage: number, nextPageSize: number) => {
    setPageIndex(nextPage - 1);
    setPageSize(nextPageSize);
  };

  return (
    <div className="list-container" ref={containerRef}>
      <Table
        rowKey="_id"
        className="list-table"
        dataSource={pageRows}
        columns={columns}
        title={getTableHeader}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'No one is on the team yet.' }}
        footer={() => (
          <Pagination
            current={currentPageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total: number, range: [number, number]) =>
              `${range[0]}-${range[1]} of ${total} members`
            }
            onChange={onPageChange}
            total={members.length}
          />
        )}
      />

      <PersonPickerDrawer
        mode="multi"
        title="Add Team Member"
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        source={teamKarkunSource}
        selectedIds={members.map(member => member.personId)}
        selectedLabel="On Team"
        addingId={addingId}
        onPick={handleAdd}
      />
    </div>
  );
};

export default List;
