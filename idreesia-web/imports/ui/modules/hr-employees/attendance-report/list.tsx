import React, { useEffect, useRef, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { type History, type Location } from 'history';
import { useQuery } from '@apollo/client/react';
import FileSaver from 'file-saver';
import {
  DownloadOutlined,
  LeftOutlined,
  PrinterOutlined,
  RightOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Dropdown,
  Select,
  Space,
  Spin,
  Table,
  type TableColumnsType,
} from 'antd';

import { Formats } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import { PersonName } from '/imports/ui/modules/helpers/controls';
import { useAllJobs } from '/imports/ui/modules/hr-employees/common/hooks';
import { HrEmployeesSubModulePaths as paths } from '/imports/ui/modules/hr-employees';

import {
  EMPLOYEE_ATTENDANCE_SHEET,
  SHEET_PARAM_NAMES,
  sheetQueryString,
  type SheetParams,
  type SheetRow,
} from './gql';

const TABLE_HEADER_ROW_HEIGHT = 55;
const VIEWPORT_BOTTOM_GAP = 16;

interface Props {
  history: History;
  location: Location;
}

/** Monthly attendance of employees, per job, from the job rosters. */
const AttendanceReportList = ({ history, location }: Props) => {
  useBreadcrumbs(['HR - Employees', 'Attendance Report', 'List']);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(360);
  const [selectedRows, setSelectedRows] = useState<SheetRow[]>([]);
  const { queryParams } = useQueryParams({
    history,
    location,
    paramNames: SHEET_PARAM_NAMES,
  });
  const params = queryParams as SheetParams;
  const selectedMonth = params.selectedMonth
    ? dayjs(`01-${params.selectedMonth}`, Formats.DATE_FORMAT)
    : dayjs();
  const month = selectedMonth.format('MM-YYYY');
  const jobId = params.jobId || undefined;

  const { allJobs } = useAllJobs();
  const jobs = (allJobs ?? [])
    .flatMap(job => (job?._id && job.name ? [{ _id: job._id, name: job.name }] : []))
    .sort((left, right) => left.name.localeCompare(right.name));

  const { data, loading } = useQuery(EMPLOYEE_ATTENDANCE_SHEET, {
    variables: { month, jobId },
    fetchPolicy: 'cache-and-network',
  });
  const rows = (data?.employeeAttendanceSheet ?? []).filter(
    (row): row is SheetRow => row?._id != null && row.employeeId != null
  );

  const updateScrollY = () => {
    requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;
      const table = container.querySelector('.list-table');
      if (!table) return;
      const title = table.querySelector('.ant-table-title');
      const thead = table.querySelector('.ant-table-thead');
      const titleBottom = title
        ? title.getBoundingClientRect().bottom
        : table.getBoundingClientRect().top;
      const theadHeight = thead
        ? Math.ceil((thead as HTMLElement).getBoundingClientRect().height)
        : TABLE_HEADER_ROW_HEIGHT;
      const contentEl = container.closest('.ant-layout-content') as HTMLElement | null;
      let bottomLimit = window.innerHeight;
      if (contentEl) {
        const paddingBottom =
          Number.parseFloat(getComputedStyle(contentEl).paddingBottom) || 0;
        bottomLimit = contentEl.getBoundingClientRect().bottom - paddingBottom;
      }
      const nextScrollY = Math.max(
        200,
        Math.floor(bottomLimit - titleBottom - theadHeight - VIEWPORT_BOTTOM_GAP)
      );
      setScrollY(prev => (Math.abs(nextScrollY - prev) > 2 ? nextScrollY : prev));
    });
  };

  useEffect(() => {
    updateScrollY();
    window.addEventListener('resize', updateScrollY);
    return () => window.removeEventListener('resize', updateScrollY);
  });

  const go = (next: SheetParams) =>
    history.push(`${location.pathname}?${sheetQueryString(next)}`);

  const handleMonthChange = (value: Dayjs | null) => {
    if (value) go({ selectedMonth: value.format('MM-YYYY'), jobId });
  };

  const handleDownloadAsCSV = () => {
    const header =
      'Name, CNIC, Phone No., Job, Days, Present, Late, Absent, Not Marked, Leave, Percentage \r\n';
    const lines = rows.map(row =>
      [
        row.name ?? '',
        row.cnicNumber ?? '',
        row.contactNumber ?? '',
        row.jobName ?? '',
        row.daysOnRoster ?? 0,
        row.presentCount ?? 0,
        row.lateCount ?? 0,
        row.absentCount ?? 0,
        row.unmarkedCount ?? 0,
        row.leaveDays ?? 0,
        row.percentage ?? 0,
      ].join(', ')
    );
    const blob = new Blob([`${header}${lines.join('\r\n')}`], {
      type: 'data:text/csv;charset=utf-8',
    });
    FileSaver.saveAs(blob, `employee-attendance-${month}.csv`);
  };

  const handlePrintEmployeesList = () => {
    const ids = [...new Set(selectedRows.map(row => row.employeeId))];
    if (ids.length === 0) return;
    history.push(`${paths.employeesPrintListPath}?karkunIds=${ids.join(',')}`);
  };

  const menuItems = [
    {
      key: 'csv',
      label: (
        <>
          <DownloadOutlined />
          &nbsp; Download as CSV
        </>
      ),
      onClick: handleDownloadAsCSV,
    },
    { type: 'divider' as const },
    {
      key: 'print',
      label: 'Print',
      icon: <PrinterOutlined />,
      children: [
        {
          key: 'print-employees-list',
          label: 'Employees List',
          onClick: handlePrintEmployeesList,
        },
        { type: 'divider' as const },
        {
          key: 'print-attendance-sheet',
          label: 'Attendance Sheet',
          onClick: () =>
            history.push(
              `${paths.attendanceReportPrintSheetPath}?${sheetQueryString({
                selectedMonth: month,
                jobId,
              })}`
            ),
        },
      ],
    },
  ];

  const countColumn = (title: string, dataIndex: keyof SheetRow, width = 76) => ({
    title,
    dataIndex,
    key: dataIndex,
    width,
    align: 'right' as const,
    render: (value: number | null) => value ?? 0,
  });

  const columns: TableColumnsType<SheetRow> = [
    {
      title: 'Name',
      key: 'name',
      onCell: () => ({ style: { whiteSpace: 'nowrap' } }),
      render: (_text, record) => (
        <PersonName
          person={{
            _id: record.employeeId,
            name: record.name ?? '',
            imageUrl: record.imageUrl ?? undefined,
            imageThumbnailUrl: record.imageThumbnailUrl ?? undefined,
          }}
          onPersonNameClicked={() =>
            history.push(paths.employeeEditFormPath(record.employeeId))
          }
        />
      ),
    },
    { title: 'Job', dataIndex: 'jobName', key: 'jobName', width: 180 },
    countColumn('Days', 'daysOnRoster'),
    countColumn('Present', 'presentCount'),
    countColumn('Late', 'lateCount'),
    countColumn('Absent', 'absentCount'),
    countColumn('Not Marked', 'unmarkedCount', 100),
    countColumn('Leave', 'leaveDays'),
    {
      title: 'Percentage',
      dataIndex: 'percentage',
      key: 'percentage',
      width: 100,
      align: 'right',
      render: (value: number | null) => `${value ?? 0}%`,
    },
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <div className="list-table-header-section">
        <Space size={8}>
          <Select
            style={{ width: 260 }}
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="All jobs"
            value={jobId}
            options={jobs.map(job => ({ value: job._id, label: job.name }))}
            onChange={value => go({ selectedMonth: month, jobId: value || undefined })}
          />
          <Button
            type="primary"
            shape="circle"
            icon={<LeftOutlined />}
            onClick={() => handleMonthChange(selectedMonth.subtract(1, 'month'))}
          />
          <DatePicker.MonthPicker
            allowClear={false}
            format="MMM, YYYY"
            onChange={handleMonthChange}
            value={selectedMonth}
          />
          <Button
            type="primary"
            shape="circle"
            icon={<RightOutlined />}
            onClick={() => handleMonthChange(selectedMonth.add(1, 'month'))}
          />
        </Space>
      </div>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Dropdown menu={{ items: menuItems }}>
            <Button icon={<SettingOutlined />}>Actions</Button>
          </Dropdown>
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

  return (
    <div className="list-container" ref={containerRef}>
      <Table
        className="list-table attendance-report-table"
        rowKey="_id"
        size="middle"
        title={getTableHeader}
        columns={columns}
        rowSelection={{
          onChange: (_keys: React.Key[], nextRows: SheetRow[]) => setSelectedRows(nextRows),
        }}
        dataSource={rows}
        pagination={false}
        bordered
        scroll={{ x: 'max-content', y: scrollY }}
      />
    </div>
  );
};

export default AttendanceReportList;
