import React, { useState } from 'react';
import { Pagination, Table } from 'antd';

import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

interface ProjectTableProps<T> {
  rows: T[];
  columns: any[];
  rowKey: string | ((row: T) => string);
  // Plural, for the pagination text: "12 orders".
  noun: string;
  // Optional toolbar (e.g. an Add button) shown in the table title.
  toolbar?: React.ReactNode;
}

/**
 * One of the project dashboard's document lists. The dashboard loads every
 * document of the project at once, so the rows are paged here; only the table
 * body scrolls.
 */
const ProjectTable = <T extends object>({ rows, columns, rowKey, noun, toolbar }: ProjectTableProps<T>) => {
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const page = rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  const handlePaginationChange = (next: number, size?: number) => {
    setPageIndex(next - 1);
    setPageSize(size ?? pageSize);
  };

  return (
    <div className="list-container" ref={containerRef}>
      <Table
        className="list-table"
        rowKey={rowKey as any}
        dataSource={page}
        columns={columns}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        title={toolbar ? () => <div className="list-table-header">{toolbar}</div> : undefined}
        footer={() => (
          <Pagination
            current={pageIndex + 1}
            pageSize={pageSize}
            showSizeChanger
            showTotal={(total, range) => (total ? `${range[0]}-${range[1]} of ${total} ${noun}` : `No ${noun}`)}
            onChange={handlePaginationChange}
            onShowSizeChange={handlePaginationChange}
            total={rows.length}
          />
        )}
      />
    </div>
  );
};

export default ProjectTable;
