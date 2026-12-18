import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { FilterOutlined, PlayCircleOutlined, SyncOutlined } from '@ant-design/icons';
import {
  Badge,
  Button,
  Flex,
  Form,
  Input,
  Modal,
  Pagination,
  Popover,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs, useQueryParams } from 'meteor/idreesia-common/hooks/common';
import { KARKUN_NCR_SEVERITIES, KarkunNcrSeverity, KarkunNcrSeverityNames } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  KARKUN_SOP_FINDING_STATUSES,
  KarkunSopFindingRefType,
  KarkunSopFindingStatus,
  KarkunSopFindingStatusNames,
  type KarkunSopFindingStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';
import type { PagedHrKarkunSopFindingsQuery } from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import { usePageHelp } from '/imports/ui/modules/common/page-help';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { formatQmsDate, useKarkunQmsAccess } from '../common/qms/qms-display';
import {
  CHECK_HR_KARKUN_SOP_RULES,
  DISMISS_HR_KARKUN_SOP_FINDING,
  PAGED_HR_KARKUN_SOP_FINDINGS,
  RAISE_KARKUN_NCR_FROM_SOP_FINDING,
  REOPEN_HR_KARKUN_SOP_FINDING,
  SOP_REFETCH_QUERIES,
} from './gql';
import { useNameLookups } from './use-name-lookups';
import KarkunSopFindingsHelp from './findings-list-help';

type FindingRow = NonNullable<
  NonNullable<NonNullable<PagedHrKarkunSopFindingsQuery['pagedHrKarkunSopFindings']>['data']>[number]
>;

interface FilterFormValues {
  documentId?: string;
  status?: string;
}

interface RaiseValues {
  severity: string;
  description?: string;
}

const PARAM_NAMES = ['documentId', 'ruleId', 'status', 'pageIndex', 'pageSize'];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Quality → SOP Findings: what the approved SOP rules found at their last check. */
const SopFindingsList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'SOP Findings']);
  usePageHelp(<KarkunSopFindingsHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageCapa: canManage } = useKarkunQmsAccess();
  const { documents, names } = useNameLookups();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [raiseForm] = Form.useForm<RaiseValues>();
  const [dismissForm] = Form.useForm<{ reason?: string }>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [raiseTarget, setRaiseTarget] = useState<FindingRow | null>(null);
  const [dismissTarget, setDismissTarget] = useState<FindingRow | null>(null);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
    paramDefaultValues: { status: KarkunSopFindingStatus.OPEN },
  });

  const documentId = String(queryParams.documentId ?? '');
  const ruleId = String(queryParams.ruleId ?? '');
  const status = String(queryParams.status ?? '') || KarkunSopFindingStatus.OPEN;
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(PAGED_HR_KARKUN_SOP_FINDINGS, {
    variables: {
      documentId: documentId || null,
      ruleId: ruleId || null,
      status,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    },
  });

  const options = { refetchQueries: SOP_REFETCH_QUERIES };
  const [checkRules, { loading: checking }] = useMutation(CHECK_HR_KARKUN_SOP_RULES, options);
  const [dismissFinding, { loading: dismissing }] = useMutation(DISMISS_HR_KARKUN_SOP_FINDING, options);
  const [reopenFinding] = useMutation(REOPEN_HR_KARKUN_SOP_FINDING, options);
  const [raiseNcr, { loading: raising }] = useMutation(RAISE_KARKUN_NCR_FROM_SOP_FINDING, options);

  const rows = (data?.pagedHrKarkunSopFindings?.data ?? []).filter((row): row is FindingRow => !!row?._id);
  const ruleTitle = rows.find(row => row.ruleId === ruleId)?.ruleTitle;

  const handleCheck = async () => {
    try {
      const result = await checkRules({ variables: { ruleId: null } });
      const summary = result.data?.checkHrKarkunSopRules;
      const text = `Checked ${summary?.rules ?? 0} ${summary?.rules === 1 ? 'rule' : 'rules'}: ${summary?.findings ?? 0} found.`;
      if (summary?.failed) message.warning(`${text} ${summary.failed} could not be checked.`, 6);
      else message.success(text, 3);
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  const openRaise = (finding: FindingRow) => {
    raiseForm.setFieldsValue({ severity: KarkunNcrSeverity.MINOR, description: finding.details ?? '' });
    setRaiseTarget(finding);
  };

  const handleRaise = async () => {
    if (!raiseTarget) return;
    let values: RaiseValues;
    try {
      values = await raiseForm.validateFields();
    } catch {
      return;
    }
    try {
      const result = await raiseNcr({
        variables: {
          _id: raiseTarget._id as string,
          severity: values.severity,
          description: values.description || null,
        },
      });
      message.success(`${result.data?.raiseKarkunNcrFromSopFinding?.ncrNo ?? 'NCR'} raised`, 2);
      setRaiseTarget(null);
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  const openDismiss = (finding: FindingRow) => {
    dismissForm.resetFields();
    setDismissTarget(finding);
  };

  const handleDismiss = async () => {
    if (!dismissTarget) return;
    const values = await dismissForm.validateFields();
    try {
      await dismissFinding({ variables: { _id: dismissTarget._id as string, reason: values.reason || null } });
      message.success('Finding dismissed', 2);
      setDismissTarget(null);
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  const handleReopen = async (finding: FindingRow) => {
    try {
      await reopenFinding({ variables: { _id: finding._id as string } });
      message.success('Finding reopened', 2);
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  const chips: Array<{ key: string; label: string; clear: Record<string, string> }> = [];
  if (documentId) {
    chips.push({
      key: 'documentId',
      label: `Document: ${names.documents.get(documentId) ?? '...'}`,
      clear: { documentId: '' },
    });
  }
  if (ruleId) chips.push({ key: 'ruleId', label: `Rule: ${ruleTitle ?? '...'}`, clear: { ruleId: '' } });
  if (status !== KarkunSopFindingStatus.OPEN) {
    chips.push({
      key: 'status',
      label: `Status: ${KarkunSopFindingStatusNames[status as KarkunSopFindingStatusValue] ?? status}`,
      clear: { status: KarkunSopFindingStatus.OPEN },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) filterForm.setFieldsValue({ documentId: documentId || undefined, status });
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      documentId: values.documentId || '',
      status: values.status || KarkunSopFindingStatus.OPEN,
    });
    setFilterOpen(false);
  };

  const findingLink = (finding: FindingRow) => {
    if (finding.refType === KarkunSopFindingRefType.PERSON && finding.refId) {
      return <Link to={paths.karkunsEditFormPath(finding.refId)}>{finding.label}</Link>;
    }
    if (finding.refType === KarkunSopFindingRefType.NCR && finding.refId) {
      return <Link to={paths.ncrPath(finding.refId)}>{finding.label}</Link>;
    }
    return finding.label;
  };

  const columns = [
    {
      title: 'Finding',
      key: 'label',
      width: 260,
      render: (_t: unknown, finding: FindingRow) => findingLink(finding),
    },
    {
      title: 'Details',
      key: 'details',
      render: (_t: unknown, finding: FindingRow) =>
        finding.status === KarkunSopFindingStatus.DISMISSED && finding.dismissReason ? (
          <div>
            <div>{finding.details ?? '-'}</div>
            <div className="karkun-sop-finding-dismissed">Dismissed: {finding.dismissReason}</div>
          </div>
        ) : (
          finding.details ?? '-'
        ),
    },
    {
      title: 'Rule',
      key: 'rule',
      width: 220,
      render: (_t: unknown, finding: FindingRow) => (
        <div>
          <Link to={`${paths.sopRulesPath}?documentId=${finding.documentId}`}>{finding.ruleTitle ?? '-'}</Link>
          {finding.document?._id ? (
            <div className="karkun-sop-rule-check">
              <Link to={paths.documentPath(finding.document._id)} title={finding.document.title ?? ''}>
                {finding.document.documentNo}
              </Link>
            </div>
          ) : null}
        </div>
      ),
    },
    {
      title: 'Found Since',
      key: 'firstFoundAt',
      width: 120,
      render: (_t: unknown, finding: FindingRow) => formatQmsDate(finding.firstFoundAt),
    },
    {
      title: 'NCR',
      key: 'ncr',
      width: 120,
      render: (_t: unknown, finding: FindingRow) => {
        if (finding.ncr?._id) return <Link to={paths.ncrPath(finding.ncr._id)}>{finding.ncr.ncrNo}</Link>;
        if (finding.ncrId) {
          return (
            <Tooltip title="An NCR you can't see">
              <Tag>Raised</Tag>
            </Tooltip>
          );
        }
        return canManage && finding.status === KarkunSopFindingStatus.OPEN ? (
          <Button type="link" size="small" style={{ padding: 0 }} onClick={() => openRaise(finding)}>
            Raise NCR
          </Button>
        ) : (
          '-'
        );
      },
    },
    ...(canManage
      ? [
          {
            title: 'Actions',
            key: 'actions',
            width: 100,
            render: (_t: unknown, finding: FindingRow) =>
              finding.status === KarkunSopFindingStatus.OPEN ? (
                <Button type="link" size="small" style={{ padding: 0 }} onClick={() => openDismiss(finding)}>
                  Dismiss
                </Button>
              ) : (
                <Button type="link" size="small" style={{ padding: 0 }} onClick={() => handleReopen(finding)}>
                  Reopen
                </Button>
              ),
          },
        ]
      : []),
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 520 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="documentId" label="Document" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={documents} />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select options={KARKUN_SOP_FINDING_STATUSES.map(value => ({ value, label: KarkunSopFindingStatusNames[value] }))} />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0 }}>
          <Flex justify="flex-end">
            <Button type="primary" htmlType="submit">
              Search
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </div>
  );

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManage ? (
          <Button type="primary" icon={<PlayCircleOutlined />} loading={checking} onClick={handleCheck}>
            Check All Now
          </Button>
        ) : null}
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Popover
            trigger="click"
            placement="bottomRight"
            open={filterOpen}
            onOpenChange={openFilter}
            content={filterPanel}
          >
            <Badge count={chips.length} size="small" offset={[-2, 2]}>
              <Button icon={<FilterOutlined />}>Filter</Button>
            </Badge>
          </Popover>
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
        {chips.length > 0 ? (
          <Flex wrap="wrap" gap={8} align="center" justify="flex-end" className="list-filter-chips">
            {chips.map(chip => (
              <Tag
                key={chip.key}
                closable
                onClose={event => {
                  event.preventDefault();
                  setPageParams({ pageIndex: 0, ...chip.clear });
                }}
              >
                {chip.label}
              </Tag>
            ))}
            <Button
              type="link"
              size="small"
              onClick={() =>
                setPageParams({ pageIndex: 0, documentId: '', ruleId: '', status: KarkunSopFindingStatus.OPEN })
              }
            >
              Clear all
            </Button>
          </Flex>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="list-container" ref={containerRef}>
      {loading && !data ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={rows}
          columns={columns}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          footer={() => (
            <Pagination
              current={pageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={(page, size) => setPageParams({ pageIndex: page - 1, pageSize: size })}
              total={data?.pagedHrKarkunSopFindings?.totalResults ?? 0}
            />
          )}
        />
      )}
      <Modal
        title="Raise NCR"
        open={!!raiseTarget}
        okText="Raise"
        confirmLoading={raising}
        onOk={handleRaise}
        onCancel={() => setRaiseTarget(null)}
        forceRender
      >
        <p>
          {raiseTarget?.ruleTitle}: {raiseTarget?.label}
        </p>
        <Form form={raiseForm} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item
            name="severity"
            label="Severity"
            rules={[{ required: true, message: 'Please choose the severity.' }]}
            {...formItemLayout}
          >
            <Select options={KARKUN_NCR_SEVERITIES.map(value => ({ value, label: KarkunNcrSeverityNames[value] }))} />
          </Form.Item>
          <Form.Item name="description" label="What Happened" {...formItemLayout}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="Dismiss Finding"
        open={!!dismissTarget}
        okText="Dismiss"
        confirmLoading={dismissing}
        onOk={handleDismiss}
        onCancel={() => setDismissTarget(null)}
        forceRender
      >
        <p>{dismissTarget?.label}</p>
        <p>It stays dismissed for as long as the rule keeps finding it.</p>
        <Form form={dismissForm} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item name="reason" label="Reason" {...formItemLayout}>
            <Input.TextArea rows={3} maxLength={1000} placeholder="e.g. an agreed exception" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SopFindingsList;
