import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Button,
  Collapse,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Table,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  SecurityFileOwnerType,
  SecurityLostFoundKind,
  SecurityLostFoundStatus,
} from 'meteor/idreesia-common/constants/security';
import type { SecurityLostFoundMatchCandidatesQuery } from 'meteor/idreesia-common/types/client-operations';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks/use-user-name-map';
import { usePageHelp } from '/imports/ui/modules/common/page-help';

import { default as paths } from '../submodule-paths';
import LostFoundItemViewHelp from './item-view-help';
import SecurityFilesPanel from '../incidents/files-panel';
import {
  DISPOSE_SECURITY_LOST_FOUND_ITEM,
  MATCH_SECURITY_LOST_FOUND_ITEMS,
  RETURN_SECURITY_LOST_FOUND_ITEM,
  SECURITY_LOST_FOUND_ITEM_BY_ID,
  SECURITY_LOST_FOUND_MATCH_CANDIDATES,
  SECURITY_LOST_FOUND_REFETCH_QUERIES,
  UNMATCH_SECURITY_LOST_FOUND_ITEM,
} from './gql';
import LostFoundItemModal from './item-modal';
import {
  LostFoundKindTag,
  LostFoundStatusTag,
  formatLostFoundTime,
  lostFoundPlace,
  useSecurityLostFoundAccess,
} from './lost-found-display';

type Props = RouteComponentProps<{ itemId: string }>;
type CandidateRow = NonNullable<
  NonNullable<SecurityLostFoundMatchCandidatesQuery['securityLostFoundMatchCandidates']>[number]
>;

interface ReturnValues {
  returnedToName: string;
  returnedToCnic?: string;
  returnedToPhone?: string;
  returnNote?: string;
  returnedAt?: Dayjs | null;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const multiline = (text?: string | null) =>
  text ? <span style={{ whiteSpace: 'pre-wrap' }}>{text}</span> : '-';

/** One lost or found item: its details, its match, and how it went back. */
const LostFoundItemView = ({ match, history }: Props) => {
  const { itemId } = match.params;
  const { canManage } = useSecurityLostFoundAccess();
  const [editing, setEditing] = useState(false);
  const [matching, setMatching] = useState(false);
  const [candidateText, setCandidateText] = useState('');
  const [returning, setReturning] = useState(false);
  const [disposing, setDisposing] = useState(false);
  const [returnForm] = Form.useForm<ReturnValues>();
  const [disposeForm] = Form.useForm<{ note: string }>();

  const { data, loading } = useQuery(SECURITY_LOST_FOUND_ITEM_BY_ID, { variables: { _id: itemId } });
  const { data: candidatesData, loading: loadingCandidates } = useQuery(
    SECURITY_LOST_FOUND_MATCH_CANDIDATES,
    { variables: { _id: itemId, text: candidateText || null }, skip: !matching }
  );
  const options = { refetchQueries: SECURITY_LOST_FOUND_REFETCH_QUERIES };
  const [matchItems] = useMutation(MATCH_SECURITY_LOST_FOUND_ITEMS, options);
  const [unmatchItem] = useMutation(UNMATCH_SECURITY_LOST_FOUND_ITEM, options);
  const [returnItem, { loading: returningNow }] = useMutation(RETURN_SECURITY_LOST_FOUND_ITEM, options);
  const [disposeItem, { loading: disposingNow }] = useMutation(DISPOSE_SECURITY_LOST_FOUND_ITEM, options);

  const item = data?.securityLostFoundItemById;
  const userNames = useUserNameMap([item?.reportedBy, item?.returnedBy, item?.disposedBy]);
  useDynamicBreadcrumbs([
    'Security',
    'Incidents & Quality',
    'Lost & Found',
    item?.itemNo ?? 'Item',
  ]);
  usePageHelp(<LostFoundItemViewHelp />);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!item?._id) {
    return <Empty description="Item not found" style={{ padding: '80px 0' }} />;
  }

  const status = item.status ?? '';
  const isOpen = status === SecurityLostFoundStatus.OPEN;
  const isMatched = status === SecurityLostFoundStatus.MATCHED;
  const isFinished = !isOpen && !isMatched;
  const isFound = item.kind === SecurityLostFoundKind.FOUND;
  const userName = (id?: string | null) => (id ? userNames[id] ?? '' : '');
  const candidates = (candidatesData?.securityLostFoundMatchCandidates ?? []).filter(
    (row): row is CandidateRow => !!row?._id
  );
  const matched = item.matchedItem;

  const run = async (promise: Promise<unknown>, success: string) => {
    try {
      await promise;
      message.success(success, 2);
      return true;
    } catch (error) {
      message.error((error as Error).message, 5);
      return false;
    }
  };

  const handleMatch = async (otherId: string) => {
    if (await run(matchItems({ variables: { _id: itemId, otherId } }), 'Items matched')) {
      setMatching(false);
    }
  };

  const handleReturn = async () => {
    let values: ReturnValues;
    try {
      values = await returnForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      returnItem({
        variables: {
          _id: itemId,
          returnedToName: values.returnedToName,
          returnedToCnic: values.returnedToCnic || null,
          returnedToPhone: values.returnedToPhone || null,
          returnNote: values.returnNote || null,
          returnedAt: values.returnedAt ? String(values.returnedAt.valueOf()) : null,
        },
      }),
      'Item returned'
    );
    if (done) setReturning(false);
  };

  const handleDispose = async () => {
    let values: { note: string };
    try {
      values = await disposeForm.validateFields();
    } catch {
      return;
    }
    const done = await run(
      disposeItem({ variables: { _id: itemId, note: values.note } }),
      isFound ? 'Item disposed of' : 'Report closed'
    );
    if (done) setDisposing(false);
  };

  const sections: CollapseProps['items'] = [
    {
      key: 'item',
      label: 'Item',
      children: (
        <Descriptions
          column={1}
          size="small"
          labelStyle={{ width: 180 }}
          items={[
            { key: 'no', label: 'Item', children: item.itemNo },
            { key: 'kind', label: 'Lost / Found', children: <LostFoundKindTag value={item.kind} /> },
            { key: 'description', label: 'Description', children: multiline(item.description) },
            {
              key: 'when',
              label: isFound ? 'Found At' : 'Lost At',
              children: formatLostFoundTime(item.occurredAt),
            },
            { key: 'where', label: 'Where', children: lostFoundPlace(item) || '-' },
            {
              key: 'contact',
              label: isFound ? 'Found By' : 'Lost By',
              children:
                [item.contactName, item.contactPhone, item.contactCnic].filter(Boolean).join(' · ') ||
                '-',
            },
            ...(isFound ? [{ key: 'stored', label: 'Kept At', children: item.storedAt || '-' }] : []),
            {
              key: 'recorded',
              label: 'Recorded',
              children: [formatLostFoundTime(item.reportedAt), userName(item.reportedBy)]
                .filter(Boolean)
                .join(' · '),
            },
            { key: 'status', label: 'Status', children: <LostFoundStatusTag value={status} /> },
          ]}
        />
      ),
    },
    ...(matched?._id
      ? [
          {
            key: 'match',
            label: `Matched With ${matched.itemNo}`,
            children: (
              <Descriptions
                column={1}
                size="small"
                labelStyle={{ width: 180 }}
                items={[
                  {
                    key: 'no',
                    label: 'Item',
                    children: (
                      <Link to={paths.lostFoundItemPath(matched._id)}>{matched.itemNo}</Link>
                    ),
                  },
                  { key: 'kind', label: 'Lost / Found', children: <LostFoundKindTag value={matched.kind} /> },
                  { key: 'description', label: 'Description', children: multiline(matched.description) },
                  { key: 'when', label: 'When', children: formatLostFoundTime(matched.occurredAt) },
                  { key: 'where', label: 'Where', children: lostFoundPlace(matched) || '-' },
                  {
                    key: 'contact',
                    label: 'Contact',
                    children: [matched.contactName, matched.contactPhone].filter(Boolean).join(' · ') || '-',
                  },
                ]}
              />
            ),
          },
        ]
      : []),
    ...(status === SecurityLostFoundStatus.RETURNED
      ? [
          {
            key: 'returned',
            label: 'Returned',
            children: (
              <Descriptions
                column={1}
                size="small"
                labelStyle={{ width: 180 }}
                items={[
                  { key: 'to', label: 'Returned To', children: item.returnedToName },
                  { key: 'cnic', label: 'CNIC', children: item.returnedToCnic || '-' },
                  { key: 'phone', label: 'Phone', children: item.returnedToPhone || '-' },
                  {
                    key: 'at',
                    label: 'When',
                    children: [formatLostFoundTime(item.returnedAt), userName(item.returnedBy)]
                      .filter(Boolean)
                      .join(' · '),
                  },
                  { key: 'note', label: 'Note', children: multiline(item.returnNote) },
                ]}
              />
            ),
          },
        ]
      : []),
    ...(status === SecurityLostFoundStatus.DISPOSED
      ? [
          {
            key: 'disposed',
            label: isFound ? 'Disposed Of' : 'Closed',
            children: (
              <Descriptions
                column={1}
                size="small"
                labelStyle={{ width: 180 }}
                items={[
                  {
                    key: 'at',
                    label: 'When',
                    children: [formatLostFoundTime(item.disposedAt), userName(item.disposedBy)]
                      .filter(Boolean)
                      .join(' · '),
                  },
                  { key: 'note', label: 'Note', children: multiline(item.disposalNote) },
                ]}
              />
            ),
          },
        ]
      : []),
    {
      key: 'files',
      label: `Photos (${item.fileCount ?? 0})`,
      children: (
        <SecurityFilesPanel
          ownerType={SecurityFileOwnerType.LOST_FOUND_ITEM}
          ownerId={itemId}
          canAdd={canManage && !isFinished}
          canDelete={canManage && !isFinished}
          refetchQueries={['securityLostFoundItemById']}
        />
      ),
    },
  ];

  return (
    <div className="visitor-form" style={{ maxWidth: 960 }}>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['item', 'match', 'returned', 'disposed', 'files']}
        items={sections}
      />
      <Space wrap style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => history.push(paths.lostFoundPath)}>Back</Button>
        {canManage && !isFinished ? <Button onClick={() => setEditing(true)}>Edit</Button> : null}
        {canManage && isOpen ? (
          <>
            <Button
              onClick={() => {
                disposeForm.resetFields();
                setDisposing(true);
              }}
            >
              {isFound ? 'Dispose Of' : 'Close Report'}
            </Button>
            <Button
              onClick={() => {
                setCandidateText('');
                setMatching(true);
              }}
            >
              Match
            </Button>
          </>
        ) : null}
        {canManage && isMatched ? (
          <Popconfirm
            title="Undo the match? Both items will be open again."
            okText="Yes"
            cancelText="No"
            onConfirm={() => run(unmatchItem({ variables: { _id: itemId } }), 'Match undone')}
          >
            <Button>Undo Match</Button>
          </Popconfirm>
        ) : null}
        {canManage && !isFinished ? (
          <Button
            type="primary"
            onClick={() => {
              returnForm.resetFields();
              returnForm.setFieldsValue({
                returnedAt: dayjs(),
                returnedToName: (isFound ? matched?.contactName : item.contactName) ?? '',
                returnedToPhone: (isFound ? matched?.contactPhone : item.contactPhone) ?? '',
              });
              setReturning(true);
            }}
          >
            Return to Owner
          </Button>
        ) : null}
      </Space>
      <AuditInfo record={item} />

      <LostFoundItemModal open={editing} item={item} onClose={() => setEditing(false)} />

      <Modal
        title={`Match With a ${isFound ? 'Lost Report' : 'Found Item'}`}
        open={matching}
        width={840}
        footer={null}
        onCancel={() => setMatching(false)}
      >
        <Input.Search
          allowClear
          placeholder="Search by number, description or location"
          style={{ marginBottom: 12 }}
          onSearch={value => setCandidateText(value.trim())}
        />
        <Table
          rowKey="_id"
          size="small"
          bordered
          loading={loadingCandidates}
          pagination={false}
          dataSource={candidates}
          locale={{ emptyText: `No open ${isFound ? 'lost reports' : 'found items'}.` }}
          columns={[
            { title: 'Item', key: 'no', width: 150, render: (_t: unknown, row: CandidateRow) => row.itemNo },
            { title: 'Description', key: 'description', render: (_t: unknown, row: CandidateRow) => row.description },
            {
              title: 'When',
              key: 'when',
              width: 170,
              render: (_t: unknown, row: CandidateRow) => formatLostFoundTime(row.occurredAt),
            },
            {
              title: 'Where',
              key: 'where',
              width: 160,
              render: (_t: unknown, row: CandidateRow) => lostFoundPlace(row) || '-',
            },
            {
              key: 'pick',
              width: 90,
              render: (_t: unknown, row: CandidateRow) => (
                <Button type="link" size="small" onClick={() => handleMatch(row._id as string)}>
                  Match
                </Button>
              ),
            },
          ]}
        />
      </Modal>

      <Modal
        title="Return to Owner"
        open={returning}
        width={640}
        okText="Returned"
        confirmLoading={returningNow}
        onOk={handleReturn}
        onCancel={() => setReturning(false)}
        forceRender
      >
        {isMatched ? (
          <p>The matched {isFound ? 'lost report' : 'found item'} is returned with it.</p>
        ) : null}
        <Form form={returnForm} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item
            name="returnedToName"
            label="Returned To"
            rules={[{ required: true, message: 'Please enter who it was returned to.' }]}
            {...formItemLayout}
          >
            <Input />
          </Form.Item>
          <Form.Item name="returnedToCnic" label="CNIC" {...formItemLayout}>
            <Input placeholder="#####-#######-#" />
          </Form.Item>
          <Form.Item name="returnedToPhone" label="Phone" {...formItemLayout}>
            <Input />
          </Form.Item>
          <Form.Item name="returnedAt" label="When" {...formItemLayout}>
            <DatePicker
              showTime={{ format: 'hh:mm A', use12Hours: true }}
              format="DD MMM YYYY, hh:mm A"
              style={{ width: '100%' }}
            />
          </Form.Item>
          <Form.Item name="returnNote" label="Note" {...formItemLayout}>
            <Input.TextArea rows={2} placeholder="e.g. Identified by the photo in the wallet" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={isFound ? 'Dispose Of Item' : 'Close Report'}
        open={disposing}
        okText={isFound ? 'Dispose Of' : 'Close'}
        confirmLoading={disposingNow}
        onOk={handleDispose}
        onCancel={() => setDisposing(false)}
        forceRender
      >
        <Form form={disposeForm} layout="vertical">
          <Form.Item
            name="note"
            label={isFound ? 'What was done with it?' : 'Why is the report closed?'}
            rules={[{ required: true, message: 'Please add a note.' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LostFoundItemView;
