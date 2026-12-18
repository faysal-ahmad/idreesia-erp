import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  ExclamationCircleOutlined,
  FilterOutlined,
  PlayCircleOutlined,
  PlusCircleOutlined,
  RobotOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Flex,
  Form,
  Pagination,
  Popconfirm,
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
import {
  KARKUN_SOP_RULE_STATUSES,
  KarkunSopRuleStatus,
  KarkunSopRuleStatusNames,
  type KarkunSopRuleStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';
import type {
  ExtractHrKarkunSopRulesMutation,
  HrKarkunSopRulesQuery,
} from 'meteor/idreesia-common/types/client-operations';
import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';
import { usePageHelp } from '/imports/ui/modules/common/page-help';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { HR_KARKUN_AI_STATUS } from '../common/ai/gql';
import { formatQmsDate, useKarkunQmsAccess } from '../common/qms/qms-display';
import {
  APPROVE_HR_KARKUN_SOP_RULE,
  CHECK_HR_KARKUN_SOP_RULES,
  DELETE_HR_KARKUN_SOP_RULE,
  EXTRACT_HR_KARKUN_SOP_RULES,
  HR_KARKUN_SOP_RULES,
  MARK_HR_KARKUN_SOP_RULE_REVIEWED,
  RESTORE_HR_KARKUN_SOP_RULE,
  RETIRE_HR_KARKUN_SOP_RULE,
  SOP_REFETCH_QUERIES,
} from './gql';
import ProposalsModal from './proposals-modal';
import RuleModal, { type EditableRule } from './rule-modal';
import { KarkunSopRuleStatusTag, describeRuleCheck } from './sop-tags';
import { useNameLookups } from './use-name-lookups';
import KarkunSopRulesHelp from './rules-list-help';

type RuleRow = NonNullable<NonNullable<HrKarkunSopRulesQuery['hrKarkunSopRules']>[number]>;
type Proposals = NonNullable<
  NonNullable<NonNullable<ExtractHrKarkunSopRulesMutation['extractHrKarkunSopRules']>['proposals']>[number]
>[];

interface FilterFormValues {
  documentId?: string;
  status?: string;
}

const PARAM_NAMES = ['documentId', 'status', 'pageIndex', 'pageSize'];

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Quality → SOP Rules: checkable rules taken from SOPs, approved, and checked every night. */
const SopRulesList = ({ history, location }: RouteComponentProps) => {
  useBreadcrumbs(['HR - Karkuns', 'Quality', 'SOP Rules']);
  usePageHelp(<KarkunSopRulesHelp />);
  const { containerRef, scrollY } = useListScrollY();
  const { canManageDocuments: canManage, canApproveDocuments: canApprove } = useKarkunQmsAccess();
  const { documents, names } = useNameLookups();
  const [filterForm] = Form.useForm<FilterFormValues>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [editing, setEditing] = useState<EditableRule | null>(null);
  const [proposals, setProposals] = useState<Proposals | null>(null);
  const { queryParams, setPageParams } = useQueryParams({
    history,
    location,
    paramNames: PARAM_NAMES,
  });

  const documentId = String(queryParams.documentId ?? '');
  const status = String(queryParams.status ?? '');
  const pageIndex = Number(queryParams.pageIndex ?? 0) || 0;
  const pageSize = Number(queryParams.pageSize ?? 20) || 20;

  const { data, loading, refetch } = useQuery(HR_KARKUN_SOP_RULES, {
    variables: { documentId: documentId || null, status: status || null },
  });
  const { data: statusData } = useQuery(HR_KARKUN_AI_STATUS, { skip: !canManage, fetchPolicy: 'cache-first' });
  const aiReady = !!statusData?.hrKarkunAiStatus?.configured;

  const options = { refetchQueries: SOP_REFETCH_QUERIES };
  const [extractRules, { loading: extracting }] = useMutation(EXTRACT_HR_KARKUN_SOP_RULES);
  const [checkRules, { loading: checking }] = useMutation(CHECK_HR_KARKUN_SOP_RULES, options);
  const [approveRule] = useMutation(APPROVE_HR_KARKUN_SOP_RULE, options);
  const [retireRule] = useMutation(RETIRE_HR_KARKUN_SOP_RULE, options);
  const [restoreRule] = useMutation(RESTORE_HR_KARKUN_SOP_RULE, options);
  const [deleteRule] = useMutation(DELETE_HR_KARKUN_SOP_RULE, options);
  const [markReviewed] = useMutation(MARK_HR_KARKUN_SOP_RULE_REVIEWED, options);

  const run = async (action: Promise<unknown>, done: string) => {
    try {
      await action;
      message.success(done, 2);
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  const handleExtract = async () => {
    try {
      const result = await extractRules({ variables: { documentId } });
      const extraction = result.data?.extractHrKarkunSopRules;
      setProposals((extraction?.proposals ?? []).filter(Boolean) as Proposals);
      if (extraction?.warning) message.warning(extraction.warning, 6);
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  const handleCheck = async (ruleId?: string) => {
    try {
      const result = await checkRules({ variables: { ruleId: ruleId ?? null } });
      const summary = result.data?.checkHrKarkunSopRules;
      const text = `Checked ${summary?.rules ?? 0} ${summary?.rules === 1 ? 'rule' : 'rules'}: ${summary?.findings ?? 0} found.`;
      if (summary?.failed) message.warning(`${text} ${summary.failed} could not be checked.`, 6);
      else message.success(text, 3);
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
  if (status) {
    chips.push({
      key: 'status',
      label: `Status: ${KarkunSopRuleStatusNames[status as KarkunSopRuleStatusValue] ?? status}`,
      clear: { status: '' },
    });
  }

  const openFilter = (nextOpen: boolean) => {
    if (nextOpen) filterForm.setFieldsValue({ documentId: documentId || undefined, status: status || '' });
    setFilterOpen(nextOpen);
  };

  const handleFilter = (values: FilterFormValues) => {
    setPageParams({ pageIndex: 0, documentId: values.documentId || '', status: values.status || '' });
    setFilterOpen(false);
  };

  const rows = (data?.hrKarkunSopRules ?? []).filter((row): row is RuleRow => !!row?._id);
  const pageRows = rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
  const needDocument = documentId ? '' : 'Choose a document in the filter first.';

  const renderActions = (rule: RuleRow) => {
    const _id = rule._id as string;
    const version = rule.version as number;
    const isRetired = rule.status === KarkunSopRuleStatus.RETIRED;
    return (
      <Space size={0} wrap>
        {canManage && !isRetired ? (
          <Button type="link" size="small" onClick={() => setEditing(rule)}>
            Edit
          </Button>
        ) : null}
        {canApprove && rule.status === KarkunSopRuleStatus.DRAFT ? (
          <Button
            type="link"
            size="small"
            onClick={() => run(approveRule({ variables: { _id, version } }), 'Rule approved')}
          >
            Approve
          </Button>
        ) : null}
        {canManage && rule.needsReview && !isRetired ? (
          <Popconfirm
            title="The SOP has a newer revision. Does this rule still hold?"
            okText="Still Holds"
            onConfirm={() => run(markReviewed({ variables: { _id, version } }), 'Marked as reviewed')}
          >
            <Button type="link" size="small">
              Reviewed
            </Button>
          </Popconfirm>
        ) : null}
        {canManage && rule.status === KarkunSopRuleStatus.APPROVED ? (
          <Button type="link" size="small" disabled={checking} onClick={() => handleCheck(_id)}>
            Check
          </Button>
        ) : null}
        {canManage && !isRetired ? (
          <Popconfirm
            title="Stop checking this rule? Its findings are removed."
            okText="Retire"
            onConfirm={() => run(retireRule({ variables: { _id, version } }), 'Rule retired')}
          >
            <Button type="link" size="small">
              Retire
            </Button>
          </Popconfirm>
        ) : null}
        {canManage && isRetired ? (
          <Button
            type="link"
            size="small"
            onClick={() => run(restoreRule({ variables: { _id, version } }), 'Rule restored as a draft')}
          >
            Restore
          </Button>
        ) : null}
        {canManage && rule.status !== KarkunSopRuleStatus.APPROVED ? (
          <Popconfirm
            title="Delete this rule?"
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => run(deleteRule({ variables: { _id } }), 'Rule deleted')}
          >
            <Button type="link" size="small" danger>
              Delete
            </Button>
          </Popconfirm>
        ) : null}
      </Space>
    );
  };

  const columns = [
    {
      title: 'Rule',
      key: 'title',
      render: (_t: unknown, rule: RuleRow) => (
        <div>
          <div>
            {rule.title}
            {rule.fromAi ? <Tag style={{ marginLeft: 8 }}>AI</Tag> : null}
            {rule.needsReview && rule.status !== KarkunSopRuleStatus.RETIRED ? (
              <Tooltip title="The SOP has a newer approved revision. Check that the rule still holds.">
                <Tag color="orange" style={{ marginLeft: 4 }}>
                  Needs Review
                </Tag>
              </Tooltip>
            ) : null}
          </div>
          <div className="karkun-sop-rule-check">{describeRuleCheck(rule, names)}</div>
        </div>
      ),
    },
    {
      title: 'Document',
      key: 'document',
      width: 130,
      render: (_t: unknown, rule: RuleRow) =>
        rule.document?._id ? (
          <Link to={paths.documentPath(rule.document._id)} title={rule.document.title ?? ''}>
            {rule.document.documentNo}
          </Link>
        ) : (
          '-'
        ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 100,
      render: (_t: unknown, rule: RuleRow) => <KarkunSopRuleStatusTag value={rule.status} />,
    },
    {
      title: 'Last Checked',
      key: 'lastRunAt',
      width: 140,
      render: (_t: unknown, rule: RuleRow) =>
        rule.lastRunAt ? (
          <Space size={4}>
            {formatQmsDate(rule.lastRunAt)}
            {rule.lastError ? (
              <Tooltip title={rule.lastError}>
                <ExclamationCircleOutlined className="karkun-sop-rule-error" aria-label="Last check failed" />
              </Tooltip>
            ) : null}
          </Space>
        ) : (
          '-'
        ),
    },
    {
      title: 'Open Findings',
      key: 'openFindingCount',
      width: 120,
      render: (_t: unknown, rule: RuleRow) => {
        if (rule.openFindingCount) {
          return <Link to={`${paths.sopFindingsPath}?ruleId=${rule._id}`}>{rule.openFindingCount}</Link>;
        }
        // Zero only when it was checked successfully.
        return rule.status === KarkunSopRuleStatus.APPROVED && rule.lastRunAt && !rule.lastError ? 0 : '-';
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 230,
      render: (_t: unknown, rule: RuleRow) => renderActions(rule),
    },
  ];

  const filterPanel = (
    <div className="list-filter-panel" style={{ width: 520 }}>
      <Form form={filterForm} layout="horizontal" style={{ width: '100%' }} onFinish={handleFilter}>
        <Form.Item name="documentId" label="Document" {...formItemLayout}>
          <Select allowClear showSearch optionFilterProp="label" options={documents} />
        </Form.Item>
        <Form.Item name="status" label="Status" {...formItemLayout}>
          <Select
            options={[
              { value: '', label: 'Draft or approved' },
              ...KARKUN_SOP_RULE_STATUSES.map(value => ({ value, label: KarkunSopRuleStatusNames[value] })),
            ]}
          />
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
          <>
            <Tooltip title={needDocument || (aiReady ? '' : 'AI is not configured on this server.')}>
              <Button
                type="primary"
                icon={<RobotOutlined />}
                loading={extracting}
                disabled={!documentId || !aiReady}
                onClick={handleExtract}
              >
                Propose Rules with AI
              </Button>
            </Tooltip>
            <Tooltip title={needDocument}>
              <Button
                icon={<PlusCircleOutlined />}
                disabled={!documentId}
                onClick={() => setEditing({})}
              >
                New Rule
              </Button>
            </Tooltip>
            <Button icon={<PlayCircleOutlined />} loading={checking} onClick={() => handleCheck()}>
              Check All Now
            </Button>
          </>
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
              onClick={() => setPageParams({ pageIndex: 0, documentId: '', status: '' })}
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
          dataSource={pageRows}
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
              total={rows.length}
            />
          )}
        />
      )}
      <RuleModal
        open={!!editing}
        documentId={(editing?._id ? (editing as RuleRow).documentId : documentId) ?? ''}
        rule={editing}
        onClose={() => setEditing(null)}
      />
      <ProposalsModal documentId={documentId} proposals={proposals} onClose={() => setProposals(null)} />
    </div>
  );
};

export default SopRulesList;
