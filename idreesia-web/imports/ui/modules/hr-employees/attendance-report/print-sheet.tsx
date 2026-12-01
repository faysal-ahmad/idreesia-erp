import React, { useEffect, useRef, type CSSProperties } from 'react';
import { useDispatch } from 'react-redux';
import ReactToPrint from 'react-to-print';
import { useQuery } from '@apollo/client/react';
import { Button, Divider, Table } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { type History, type Location } from 'history';

import { setBreadcrumbs } from 'meteor/idreesia-common/action-creators';
import { useQueryParams } from 'meteor/idreesia-common/hooks/common';
import { PersonName } from '/imports/ui/modules/helpers/controls';

import {
  EMPLOYEE_ATTENDANCE_SHEET,
  SHEET_PARAM_NAMES,
  type SheetParams,
  type SheetRow,
} from './gql';

const ROWS_PER_PAGE = 15;

const HeadingStyle: CSSProperties = {
  display: 'flex',
  flexFlow: 'row wrap',
  justifyContent: 'center',
  fontWeight: 'bold',
};

const columns = [
  {
    title: 'Name',
    key: 'name',
    render: (_text: unknown, record: SheetRow) => (
      <PersonName
        person={{
          _id: record.employeeId,
          name: record.name ?? '',
          imageUrl: record.imageUrl ?? undefined,
          imageThumbnailUrl: record.imageThumbnailUrl ?? undefined,
        }}
      />
    ),
  },
  { title: 'Contact Number', dataIndex: 'contactNumber', key: 'contactNumber' },
  { title: 'Job', dataIndex: 'jobName', key: 'jobName' },
  {
    title: 'Leave',
    dataIndex: 'leaveDays',
    key: 'leaveDays',
    render: (value: number | null) => value ?? 0,
  },
  {
    title: 'Attendance %',
    dataIndex: 'percentage',
    key: 'percentage',
    render: (value: number | null) => `${value ?? 0}%`,
  },
];

/** The month's attendance sheet, 15 employees per printed page. */
const Sheet = React.forwardRef<HTMLDivElement, { month?: string; rows: SheetRow[] }>(
  ({ month, rows }, ref) => {
    const pages: SheetRow[][] = [];
    for (let index = 0; index < rows.length; index += ROWS_PER_PAGE) {
      pages.push(rows.slice(index, index + ROWS_PER_PAGE));
    }
    return (
      <div ref={ref}>
        {pages.map((page, index) => (
          <React.Fragment key={index}>
            <div style={HeadingStyle}>Attendance for Month: {month}</div>
            <Table
              rowKey="_id"
              dataSource={page}
              columns={columns}
              bordered
              size="small"
              pagination={false}
              style={{ padding: '20px' }}
            />
            <div className="pagebreak" />
          </React.Fragment>
        ))}
      </div>
    );
  }
);

interface Props {
  history: History;
  location: Location;
}

const PrintAttendanceSheet = ({ history, location }: Props) => {
  const sheetRef = useRef<any>(null);
  const dispatch = useDispatch();
  const { queryParams } = useQueryParams({
    history,
    location,
    paramNames: SHEET_PARAM_NAMES,
  });
  const params = queryParams as SheetParams;
  const { data, loading, error } = useQuery(EMPLOYEE_ATTENDANCE_SHEET, {
    variables: { month: params.selectedMonth ?? '', jobId: params.jobId || undefined },
    skip: !params.selectedMonth,
  });
  const rows = (data?.employeeAttendanceSheet ?? []).filter(
    (row): row is SheetRow => row?._id != null && row.employeeId != null
  );

  useEffect(() => {
    dispatch(
      setBreadcrumbs(['HR - Employees', 'Attendance Report', 'Print Attendance Sheet'])
    );
  }, [dispatch, location]);

  if (loading || error) return null;

  return (
    <>
      <ReactToPrint
        content={() => sheetRef.current}
        trigger={() => (
          <Button size="large" type="primary" icon={<PrinterOutlined />}>
            Print Data
          </Button>
        )}
      />
      &nbsp;
      <Button size="large" type="primary" onClick={() => history.goBack()}>
        Back
      </Button>
      <Divider />
      <Sheet ref={sheetRef} month={params.selectedMonth} rows={rows} />
    </>
  );
};

export default PrintAttendanceSheet;
