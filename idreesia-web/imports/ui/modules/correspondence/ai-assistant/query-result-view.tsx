import React, { useMemo } from 'react';
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import { DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Spin, Statistic, Table } from 'antd';
import { message as toast } from '/imports/ui/antd-feedback';

import type { CorrespondenceAiQueryResultQuery } from 'meteor/idreesia-common/types/client-operations';

import { CORRESPONDENCE_AI_QUERY_RESULT, RERUN_CORRESPONDENCE_AI_QUERY_RESULT } from './gql';
import { scriptClass, stateName } from '../conversations/display';
import type { ViewField } from './use-chat-stream';

type QueryResult = NonNullable<CorrespondenceAiQueryResultQuery['correspondenceAiQueryResult']>;
type Row = Record<string, unknown>;

const MAX_INFERRED_COLUMNS = 12;
// Lets Excel read the CSV as UTF-8.
const BOM = String.fromCharCode(0xfeff);

/** A value at a dotted path, e.g. "_id.state". */
const valueAt = (row: Row, path: string): unknown =>
  path.split('.').reduce<unknown>(
    (value, key) => (value && typeof value === 'object' ? (value as Row)[key] : undefined),
    row
  );

/** A cell as text, with states by name. Rows are relaxed Extended JSON: dates are {"$date": "<ISO>"}. */
export function formatCell(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'number') return value.toLocaleString('en', { maximumFractionDigits: 2 });
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.map(formatCell).join(', ');
  if (typeof value === 'object') {
    const object = value as Row;
    if (typeof object.$date === 'string' || typeof object.$date === 'number') {
      const date = dayjs(object.$date as string);
      const midnight = date.hour() === 0 && date.minute() === 0;
      return date.format(midnight ? 'DD MMM YYYY' : 'DD MMM YYYY, HH:mm');
    }
    if (typeof object.$oid === 'string') return object.$oid;
    if (typeof object.$numberDecimal === 'string') return object.$numberDecimal;
    return JSON.stringify(value);
  }
  return stateName(String(value));
}

/** Columns for rows the model gave no columns for: their top-level fields. */
function inferColumns(rows: Row[]): ViewField[] {
  const fields: string[] = [];
  rows.slice(0, 50).forEach(row => {
    Object.keys(row).forEach(key => {
      if (!fields.includes(key)) fields.push(key);
    });
  });
  return fields.slice(0, MAX_INFERRED_COLUMNS).map(field => ({ field, label: field }));
}

function parseRows(result: QueryResult | null | undefined): Row[] {
  try {
    const rows = JSON.parse(result?.rows || '[]');
    return Array.isArray(rows) ? rows.filter(row => row && typeof row === 'object') : [];
  } catch {
    return [];
  }
}

function downloadCsv(rows: Row[], columns: ViewField[], name: string) {
  const escape = (text: string) => (/[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
  const lines = [
    columns.map(column => escape(column.label)).join(','),
    ...rows.map(row => columns.map(column => escape(formatCell(valueAt(row, column.field)))).join(',')),
  ];
  const url = URL.createObjectURL(new Blob([`${BOM}${lines.join('\n')}`], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name.replace(/[^\w -]+/g, '').trim() || 'query-result'}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

interface Props {
  resultId: string;
  type?: string;
  title?: string | null;
  columns?: ViewField[] | null;
  stats?: ViewField[] | null;
}

/**
 * A stored query result below an answer: a table of its
 * rows (with CSV download), or headline numbers from its first row. Results
 * are kept 24 hours; after that the query can be run again.
 */
const QueryResultView = ({ resultId, type = 'table', title, columns, stats }: Props) => {
  const { data, loading } = useQuery(CORRESPONDENCE_AI_QUERY_RESULT, {
    variables: { _id: resultId },
  });
  const [rerun, { loading: rerunning }] = useMutation(RERUN_CORRESPONDENCE_AI_QUERY_RESULT, {
    refetchQueries: ['correspondenceAiQueryResult'],
  });
  const result = data?.correspondenceAiQueryResult;
  const rows = useMemo(() => parseRows(result), [result]);
  const shownColumns = columns?.length ? columns : inferColumns(rows);

  if (loading && !result) {
    return (
      <div className="correspondence-ai-result">
        <Spin size="small" />
      </div>
    );
  }
  if (!result) {
    return (
      <div className="correspondence-ai-result">
        <Alert
          type="info"
          showIcon
          message={`${title ? `${title}: the` : 'The'} rows are no longer kept (results are kept for 24 hours).`}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              loading={rerunning}
              onClick={async () => {
                try {
                  await rerun({ variables: { _id: resultId } });
                } catch (error) {
                  toast.error((error as Error).message, 5);
                }
              }}
            >
              Run Again
            </Button>
          }
        />
      </div>
    );
  }

  if (type === 'stats' && stats?.length) {
    const first = rows[0] ?? {};
    return (
      <div className="correspondence-ai-result">
        {title ? <div className="correspondence-ai-result-title">{title}</div> : null}
        <div className="correspondence-ai-result-stats">
          {stats.map(stat => (
            <Statistic key={stat.field} title={stat.label} value={formatCell(valueAt(first, stat.field)) || '-'} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="correspondence-ai-result">
      <div className="correspondence-ai-result-head">
        <span className="correspondence-ai-result-title">
          {title || 'Rows'} <span className="correspondence-ai-chat-muted">({result.rowCount ?? rows.length})</span>
        </span>
        <Button
          size="small"
          type="text"
          icon={<DownloadOutlined />}
          disabled={!rows.length}
          onClick={() => downloadCsv(rows, shownColumns, title || result.collection || 'query-result')}
        >
          CSV
        </Button>
      </div>
      <Table
        size="small"
        bordered
        rowKey={(_row, index) => String(index)}
        dataSource={rows}
        pagination={rows.length > 10 ? { pageSize: 10, size: 'small', showSizeChanger: false } : false}
        scroll={{ x: 'max-content' }}
        columns={shownColumns.map(column => ({
          key: column.field,
          title: column.label,
          render: (_value: unknown, row: Row) => {
            const text = formatCell(valueAt(row, column.field));
            return (
              <div dir="auto" className={scriptClass(text)}>
                {text}
              </div>
            );
          },
        }))}
        locale={{ emptyText: 'No rows' }}
      />
      {result.truncated ? (
        <div className="correspondence-ai-chat-muted">Not every row is shown: the result was too large to keep.</div>
      ) : null}
    </div>
  );
};

export default QueryResultView;
