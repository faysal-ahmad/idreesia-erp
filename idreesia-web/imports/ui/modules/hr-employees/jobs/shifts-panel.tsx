import React from 'react';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Table, Tooltip } from 'antd';

import { formatShiftDuration, formatShiftTime } from '/imports/ui/modules/helpers/shifts';

export interface JobShiftRow {
  _id: string;
  name: string;
  startTime?: string | null;
  endTime?: string | null;
  // Employees on the shift; a shift in use can't be deleted.
  usedCount?: number | null;
}

interface Props {
  shifts: JobShiftRow[];
  onAdd: () => void;
  onEdit: (shift: JobShiftRow) => void;
  onRemove: (shift: JobShiftRow) => void;
}

/** A job's shifts, in its expanded row on the Jobs list (as on Duties & Shifts). */
const JobShiftsPanel = ({ shifts, onAdd, onEdit, onRemove }: Props) => {
  const columns = [
    {
      title: 'Shift Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: JobShiftRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => onEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Start Time',
      dataIndex: 'startTime',
      key: 'startTime',
      width: 140,
      render: (value: string | null | undefined) => formatShiftTime(value),
    },
    {
      title: 'End Time',
      dataIndex: 'endTime',
      key: 'endTime',
      width: 140,
      render: (value: string | null | undefined) => formatShiftTime(value),
    },
    {
      title: 'Duration',
      key: 'duration',
      width: 110,
      render: (_text: unknown, record: JobShiftRow) =>
        formatShiftDuration(record.startTime, record.endTime),
    },
    {
      title: 'Employees',
      key: 'usedCount',
      width: 110,
      render: (_text: unknown, record: JobShiftRow) => record.usedCount ?? 0,
    },
    {
      key: 'action',
      width: 72,
      render: (_text: unknown, record: JobShiftRow) =>
        record.usedCount ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this shift?"
              onConfirm={() => onRemove(record)}
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title="Delete">
                <DeleteOutlined className="list-actions-icon" />
              </Tooltip>
            </Popconfirm>
          </div>
        ),
    },
  ];

  return (
    <div>
      <div className="duty-expanded-header">
        <div className="duty-expanded-title">Shifts</div>
        <Button size="small" icon={<PlusOutlined />} onClick={onAdd}>
          Add Shift
        </Button>
      </div>
      <Table
        rowKey="_id"
        dataSource={shifts}
        columns={columns}
        size="small"
        bordered
        pagination={false}
        locale={{ emptyText: 'No shifts added yet' }}
      />
    </div>
  );
};

export default JobShiftsPanel;
