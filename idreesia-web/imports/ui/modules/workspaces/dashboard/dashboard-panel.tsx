import React, { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Card, Empty, Spin } from 'antd';

interface Props<Row> {
  title: string;
  /** Where the whole list is. */
  viewAll?: string;
  /** The panel's query; `rows` are read from it by the page. */
  query: { loading: boolean; error?: { message: string }; data?: unknown };
  rows: Row[];
  emptyText: string;
  renderRow: (row: Row) => ReactNode;
}

/** The first few rows of one feature's list, with a link to all of it. */
const DashboardPanel = <Row extends { _id?: string | null }>({
  title,
  viewAll,
  query,
  rows,
  emptyText,
  renderRow,
}: Props<Row>) => {
  let content: ReactNode;
  if (rows.length) {
    content = (
      <ul className="workspace-dashboard-rows">
        {rows.map(row => (
          <li key={row._id}>{renderRow(row)}</li>
        ))}
      </ul>
    );
  } else if (query.error) {
    content = (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description={query.error.message}
      />
    );
  } else if (query.loading && !query.data) {
    content = (
      <div className="workspace-dashboard-panel-loading">
        <Spin />
      </div>
    );
  } else {
    content = (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} />
    );
  }

  return (
    <Card
      size="small"
      title={title}
      extra={viewAll ? <Link to={viewAll}>View all</Link> : null}
      className="workspace-dashboard-card"
    >
      {content}
    </Card>
  );
};

/** One row: a title, what it belongs to under it, and a tag or date at the end. */
export const PanelRow = ({
  title,
  to,
  detail,
  extra,
}: {
  title: ReactNode;
  to?: string;
  detail?: ReactNode;
  extra?: ReactNode;
}) => (
  <div className="workspace-dashboard-row">
    <div className="workspace-dashboard-row-main">
      <div className="workspace-dashboard-row-title">
        {to ? <Link to={to}>{title}</Link> : title}
      </div>
      {detail ? (
        <div className="workspace-dashboard-row-detail">{detail}</div>
      ) : null}
    </div>
    {extra ? <div className="workspace-dashboard-row-extra">{extra}</div> : null}
  </div>
);

export default DashboardPanel;
