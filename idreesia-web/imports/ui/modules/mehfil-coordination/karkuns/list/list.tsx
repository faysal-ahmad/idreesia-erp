import React from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  DeleteOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons';
import {
  Button,
  Pagination,
  Popconfirm,
  Row,
  Space,
  Spin,
  Table,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';
import type { MehfilCoordinationPagedKarkunsQuery } from 'meteor/idreesia-common/types/client-operations';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { useMehfilCoordinationAccess } from '../../common/use-mehfil-coordination-access';
import AddKarkunButton from './add-karkun-button';
import ListFilter, {
  KarkunsFilterChips,
  type PageParams,
} from './list-filter';

import { PAGED_KARKUNS, DELETE_KARKUN } from '../gql';

type KarkunRow = NonNullable<
  NonNullable<
    NonNullable<MehfilCoordinationPagedKarkunsQuery['pagedMehfilCoordinationKarkuns']>['data']
  >[number]
>;

interface Props {
  pageIndex: number;
  pageSize: number;
  name?: string;
  cnicNumber?: string;
  phoneNumber?: string;
  bloodGroup?: string;
  locationId?: string;
  setPageParams(params: PageParams): void;
  handleItemSelected(record: KarkunRow): void;
  handleNewClicked(): void;
}

const List = ({
  pageIndex,
  pageSize,
  name,
  cnicNumber,
  phoneNumber,
  bloodGroup,
  locationId,
  setPageParams,
  handleItemSelected,
  handleNewClicked,
}: Props) => {
  const { canManageKarkuns, canDeleteKarkuns } = useMehfilCoordinationAccess();
  const { containerRef, scrollY } = useListScrollY();
  const {
    data,
    loading,
    refetch: refetchListQuery,
  } = useQuery(PAGED_KARKUNS, {
    variables: {
      filter: {
        name,
        cnicNumber,
        phoneNumber,
        bloodGroup,
        locationId: locationId || undefined,
        pageIndex: pageIndex.toString(),
        pageSize: pageSize.toString(),
      },
    },
  });
  const [deleteKarkun] = useMutation(DELETE_KARKUN, {
    refetchQueries: ['mehfilCoordinationPagedKarkuns'],
  });

  const handleDeleteClicked = (record: KarkunRow) => {
    if (!record._id) return;

    deleteKarkun({
      variables: {
        _id: record._id,
      },
    }).catch((error: Error) => {
      message.error(error.message, 5);
    });
  };

  const nameColumn = {
    title: 'Name',
    dataIndex: ['sharedData', 'name'],
    key: 'name',
    render: (_text: unknown, record: KarkunRow) => {
      if (!record._id || !record.sharedData?.name) return null;

      return (
        <PersonName
          person={{
            _id: record._id,
            name: record.sharedData.name,
            imageUrl: record.sharedData.imageUrl ?? undefined,
            imageThumbnailUrl: record.sharedData.imageThumbnailUrl ?? undefined,
          }}
          onPersonNameClicked={() => handleItemSelected(record)}
        />
      );
    },
  };

  const cnicColumn = {
    title: 'CNIC Number',
    dataIndex: ['sharedData', 'cnicNumber'],
    key: 'cnicNumber',
    width: 170,
  };

  const phoneNumberColumn = {
    title: 'Contact Number',
    key: 'contactNumber',
    width: 160,
    render: (_text: unknown, record: KarkunRow) => {
      const numbers: React.ReactNode[] = [];
      const { contactNumber1, contactNumber2 } = record.sharedData ?? {};
      if (contactNumber1) {
        numbers.push(<Row key="1">{contactNumber1}</Row>);
      }

      if (contactNumber2) {
        numbers.push(<Row key="2">{contactNumber2}</Row>);
      }

      if (numbers.length === 0) return '';
      return <>{numbers}</>;
    },
  };

  const cityMehfilColumn = {
    title: 'City/Mehfil',
    key: 'cityMehfil',
    width: 220,
    render: (_text: unknown, record: KarkunRow) => {
      const cityName = record.karkunData?.cityLocation?.name;
      const mehfilName = record.karkunData?.mehfilLocation?.name;
      return [cityName, mehfilName].filter(Boolean).join(' - ');
    },
  };

  const actionsColumn = {
    key: 'action',
    width: 60,
    render: (_text: unknown, record: KarkunRow) => (
      <div className="list-actions-column">
        {canDeleteKarkuns ? (
          <Popconfirm
            title="Are you sure you want to delete this karkun?"
            onConfirm={() => {
              handleDeleteClicked(record);
            }}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete">
              <DeleteOutlined className="list-actions-icon" />
            </Tooltip>
          </Popconfirm>
        ) : null}
      </div>
    ),
  };

  const columns = [
    nameColumn,
    cnicColumn,
    phoneNumberColumn,
    cityMehfilColumn,
    actionsColumn,
  ];

  const onChange = (nextPageIndex: number, nextPageSize?: number) => {
    setPageParams({
      pageIndex: nextPageIndex - 1,
      pageSize: nextPageSize ?? 20,
    });
  };

  const getTableHeader = () => {
    const filterProps = {
      name,
      cnicNumber,
      phoneNumber,
      bloodGroup,
      locationId,
      setPageParams,
      refreshData: refetchListQuery,
    };

    return (
      <div className="list-table-header">
        <Space size={12}>
          {canManageKarkuns ? (
            <Button
              type="primary"
              icon={<PlusCircleOutlined />}
              onClick={handleNewClicked}
            >
              New Karkun
            </Button>
          ) : null}
          {canManageKarkuns ? <AddKarkunButton /> : null}
        </Space>
        <div className="list-table-header-utilities">
          <Space size={8}>
            <ListFilter {...filterProps} />
          </Space>
          <KarkunsFilterChips {...filterProps} />
        </div>
      </div>
    );
  };

  if (loading || !data?.pagedMehfilCoordinationKarkuns) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const { totalResults, data: rawKarkuns } = data.pagedMehfilCoordinationKarkuns;
  const karkuns = (rawKarkuns ?? []).filter(
    (row): row is KarkunRow => row != null
  );

  const numPageIndex = pageIndex ? pageIndex + 1 : 1;
  const numPageSize = pageSize || 20;

  return (
    <div className="list-container" ref={containerRef}>
      <Table
        rowKey="_id"
        className="list-table"
        dataSource={karkuns}
        columns={columns}
        title={getTableHeader}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        footer={() => (
          <Pagination
            current={numPageIndex}
            pageSize={numPageSize}
            showSizeChanger
            showTotal={(total: number, range: [number, number]) =>
              `${range[0]}-${range[1]} of ${total} items`
            }
            onChange={onChange}
            onShowSizeChange={onChange}
            total={totalResults ?? 0}
          />
        )}
      />
    </div>
  );
};

export default List;
