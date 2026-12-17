import React from 'react';
import { useMutation } from '@apollo/client/react';
import { Button, Popconfirm, Select, Space, Typography } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';

import {
  VISIT_ACTION_ITEM_STATUSES,
  VisitActionItemStatusNames,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';

import { DELETE_VISIT_ACTION_ITEM, SET_VISIT_ACTION_ITEM_STATUS } from './gql';
import {
  formatVisitDate,
  personLabel,
  placeName,
  runVisitAction,
  VisitActionItemStatusTag,
  type VisitActionItem,
} from './visit-display';

interface Options<TItem extends VisitActionItem> {
  refetchQueries: string[];
  /** Whether the item can be changed; a cancelled visit's can't. */
  canEdit(item: TItem): boolean;
  showActions: boolean;
  showLocation: boolean;
  onEdit(item: TItem): void;
}

/** The action item columns shared by the visit page and the Visit Action Items page. */
export function useActionItemColumns<TItem extends VisitActionItem>({
  refetchQueries,
  canEdit,
  showActions,
  showLocation,
  onEdit,
}: Options<TItem>) {
  const options = { refetchQueries };
  const [setStatus] = useMutation(SET_VISIT_ACTION_ITEM_STATUS, options);
  const [deleteItem] = useMutation(DELETE_VISIT_ACTION_ITEM, options);

  return [
    {
      title: 'Action Item',
      key: 'title',
      render: (_: unknown, item: TItem) => (
        <>
          <div>{item.title}</div>
          {item.description ? (
            <Typography.Text type="secondary" className="visit-pre-wrap">
              {item.description}
            </Typography.Text>
          ) : null}
        </>
      ),
    },
    ...(showLocation
      ? [
          {
            title: 'Location',
            key: 'location',
            width: 190,
            render: (_: unknown, item: TItem) => placeName(item.location),
          },
        ]
      : []),
    {
      title: 'Assigned To',
      key: 'assignee',
      width: 170,
      render: (_: unknown, item: TItem) => (item.assigneeId ? personLabel(item.assignee) : '-'),
    },
    {
      title: 'Due',
      key: 'dueDate',
      width: 120,
      render: (_: unknown, item: TItem) => (
        <Typography.Text type={item.isOverdue ? 'danger' : undefined}>
          {formatVisitDate(item.dueDate) || '-'}
        </Typography.Text>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 150,
      render: (_: unknown, item: TItem) =>
        canEdit(item) ? (
          <Select
            size="small"
            style={{ width: '100%' }}
            value={item.status}
            options={VISIT_ACTION_ITEM_STATUSES.map(value => ({
              value: value as string,
              label: VisitActionItemStatusNames[value],
            }))}
            onChange={status =>
              runVisitAction(
                setStatus({ variables: { _id: item._id, status } }),
                'Action item updated'
              )
            }
          />
        ) : (
          <VisitActionItemStatusTag status={item.status} />
        ),
    },
    ...(showActions
      ? [
          {
            key: 'actions',
            width: 90,
            render: (_: unknown, item: TItem) =>
              canEdit(item) ? (
                <Space size={4}>
                  <Button
                    type="text"
                    size="small"
                    icon={<EditOutlined />}
                    title="Edit"
                    onClick={() => onEdit(item)}
                  />
                  <Popconfirm
                    title="Delete this action item?"
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() =>
                      runVisitAction(
                        deleteItem({ variables: { _id: item._id } }),
                        'Action item deleted'
                      )
                    }
                  >
                    <Button type="text" size="small" icon={<DeleteOutlined />} title="Delete" />
                  </Popconfirm>
                </Space>
              ) : null,
          },
        ]
      : []),
  ];
}
