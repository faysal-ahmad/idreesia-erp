import React, { useState } from 'react';
import { Link, type RouteComponentProps } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { PlusCircleOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Form, Modal, Popconfirm, Select, Space, Spin, Statistic, Table, Tabs } from 'antd';

import { Permissions } from 'meteor/idreesia-common/constants';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';

import HistoryTab from '../common/history-tab';
import { formatDate, formatMoney, toDayjs } from '../common/format';
import { runAction } from '../common/run-action';
import StatusTag from '../common/status-tag';
import usePurchasingAccess from '../common/use-purchasing-access';
import { METHOD_LABELS } from '../payments/list';
import { PAGED_PURCHASING_REQUISITIONS } from '../requisitions/gql';
import { default as paths } from '../submodule-paths';
import ProjectForm, { toProjectVariables, type ProjectFormValues } from './project-form';
import ProjectTable from './project-table';
import {
  DELETE_PURCHASING_PROJECT,
  PURCHASING_PROJECT_DASHBOARD,
  SET_PURCHASING_PROJECT_STATUS,
  SET_PURCHASING_REQUISITION_PROJECT,
  UPDATE_PURCHASING_PROJECT,
} from './gql';

const P = Permissions;
const REFETCH = ['purchasingProjectDashboard', 'pagedPurchasingProjects', 'purchasingProjectOptions'];

const vendorName = (record: any) => record?.vendor?.name ?? '';

/** A searchable picker of requisitions to add to the project. */
const RequisitionPicker = ({
  projectId,
  value,
  onChange,
}: {
  projectId: string;
  value?: string;
  onChange: (id: string | undefined) => void;
}) => {
  const [search, setSearch] = useState('');
  const { data, loading } = useQuery(PAGED_PURCHASING_REQUISITIONS, {
    variables: { search: search || undefined, pageIndex: 0, pageSize: 30 },
    fetchPolicy: 'cache-and-network',
  });
  const options = (data?.pagedPurchasingRequisitions?.data ?? [])
    .filter((r) => r?._id && r.project?._id !== projectId && r.status !== 'cancelled')
    .map((r) => ({
      value: r!._id!,
      label: `${r!.number} - ${r!.title}${r!.project ? ` (now in ${r!.project.name})` : ''}`,
    }));
  return (
    <Select
      showSearch
      allowClear
      filterOption={false}
      value={value}
      options={options}
      loading={loading}
      placeholder="Search number or title"
      style={{ width: '100%' }}
      onSearch={setSearch}
      onChange={(next) => onChange(next)}
    />
  );
};

const ProjectDashboard = ({ match, history }: RouteComponentProps<{ projectId: string }>) => {
  const id = match.params.projectId;
  const { can } = usePurchasingAccess();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addId, setAddId] = useState<string | undefined>();
  const [form] = Form.useForm<ProjectFormValues>();

  const { data, loading } = useQuery(PURCHASING_PROJECT_DASHBOARD, {
    variables: { _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const dashboard = data?.purchasingProjectDashboard;
  const project = dashboard?.project;

  const [updateProject, { loading: updating }] = useMutation(UPDATE_PURCHASING_PROJECT, { refetchQueries: REFETCH });
  const [setStatus] = useMutation(SET_PURCHASING_PROJECT_STATUS, { refetchQueries: REFETCH });
  const [deleteProject] = useMutation(DELETE_PURCHASING_PROJECT, { refetchQueries: ['pagedPurchasingProjects'] });
  const [setRequisitionProject, { loading: settingProject }] = useMutation(SET_PURCHASING_REQUISITION_PROJECT, {
    refetchQueries: [...REFETCH, 'pagedPurchasingRequisitions'],
  });

  useDynamicBreadcrumbs(['Purchasing', 'Projects', project?.name || '']);

  if (loading && !dashboard) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!dashboard || !project?._id) {
    return <Empty description="Project not found" style={{ padding: '80px 0' }} />;
  }

  const summary = dashboard.summary;
  const isActive = project.status === 'active';
  const canManage = can(P.PURCHASING_MANAGE_PROJECTS);
  const canPickRequisitions = can(
    P.PURCHASING_VIEW_REQUISITIONS,
    P.PURCHASING_MANAGE_REQUISITIONS,
    P.PURCHASING_APPROVE_REQUISITIONS
  );
  // Links open a document only for those who may see that kind of document.
  const canSee = {
    requisitions: canPickRequisitions || can(P.PURCHASING_MANAGE_ORDERS),
    orders: can(P.PURCHASING_VIEW_ORDERS, P.PURCHASING_MANAGE_ORDERS, P.PURCHASING_APPROVE_ORDERS),
    receipts: can(P.PURCHASING_VIEW_RECEIPTS, P.PURCHASING_MANAGE_RECEIPTS),
    invoices: can(P.PURCHASING_VIEW_INVOICES, P.PURCHASING_MANAGE_INVOICES),
    payments: can(P.PURCHASING_VIEW_PAYMENTS, P.PURCHASING_MANAGE_PAYMENTS),
  };
  const linkTo = (allowed: boolean, to: string, text: React.ReactNode) =>
    allowed ? <Link to={to}>{text}</Link> : text;

  const removeRequisition = (requisitionId: string) =>
    runAction(
      setRequisitionProject({ variables: { _id: requisitionId, projectId: null } }),
      'Requisition taken out of the project'
    );

  const money = (title: string, dataIndex: string | string[], width = 140) => ({
    title,
    dataIndex,
    key: Array.isArray(dataIndex) ? dataIndex.join('.') : dataIndex,
    width,
    align: 'right' as const,
    render: formatMoney,
  });
  const status = (dataIndex: string | string[]) => ({
    title: 'Status',
    dataIndex,
    key: 'status',
    width: 150,
    render: (value: string) => <StatusTag status={value} />,
  });

  const cards: { title: string; value: number | string; alert?: boolean }[] = [
    { title: 'Requisitions', value: summary?.requisitionCount ?? 0 },
    { title: 'Estimated', value: formatMoney(summary?.estimated ?? 0) },
    { title: 'Ordered', value: formatMoney(summary?.ordered ?? 0) },
    { title: 'Received', value: formatMoney(summary?.received ?? 0) },
    { title: 'Invoiced', value: formatMoney(summary?.invoiced ?? 0) },
    { title: 'Paid', value: formatMoney(summary?.paid ?? 0) },
    { title: 'Outstanding', value: formatMoney(summary?.outstanding ?? 0) },
    ...(summary?.budget != null
      ? [
          { title: 'Budget', value: formatMoney(summary.budget) },
          {
            title: 'Budget remaining',
            value: formatMoney(summary.budgetRemaining ?? 0),
            alert: (summary.budgetRemaining ?? 0) < 0,
          },
        ]
      : []),
  ];

  const overview = (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {project.description ? <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{project.description}</p> : null}
      <div className="purchasing-dashboard-cards">
        {cards.map((card) => (
          <Card key={card.title} size="small">
            <Statistic
              title={card.title}
              value={card.value}
              valueStyle={card.alert ? { color: '#b42318' } : undefined}
            />
          </Card>
        ))}
      </div>
      <Table
        className="list-table"
        style={{ maxWidth: 1100 }}
        rowKey="vendorId"
        dataSource={(dashboard.vendorSpending ?? []).filter((row) => row?.vendorId)}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        title={() => <strong>Spending by vendor</strong>}
        locale={{ emptyText: 'Nothing ordered yet' }}
        columns={[
          { title: 'Vendor', key: 'vendor', render: (_: unknown, row: any) => vendorName(row) },
          money('Ordered', 'ordered', 160),
          money('Invoiced', 'invoiced', 160),
          money('Paid', 'paid', 160),
        ]}
      />
      <AuditInfo record={project} />
    </Space>
  );

  const requisitions = (
    <ProjectTable
      rows={(dashboard.requisitions ?? []).filter((r) => r?._id) as any[]}
      rowKey="_id"
      noun="requisitions"
      toolbar={
        canManage && canPickRequisitions && isActive ? (
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => {
              setAddId(undefined);
              setAdding(true);
            }}
          >
            Add Requisition
          </Button>
        ) : undefined
      }
      columns={[
        {
          title: 'Number',
          dataIndex: 'number',
          key: 'number',
          width: 150,
          render: (text: string, row: any) => linkTo(canSee.requisitions, paths.requisitionEditPath(row._id), text),
        },
        { title: 'Title', dataIndex: 'title', key: 'title' },
        {
          title: 'Requested By',
          key: 'requestedBy',
          width: 200,
          render: (_: unknown, row: any) => row.requestedByPerson?.sharedData?.name ?? '',
        },
        { title: 'Needed By', dataIndex: 'neededBy', key: 'neededBy', width: 130, render: formatDate },
        money('Estimated Total', 'estimatedTotal', 150),
        status('status'),
        ...(canManage || can(P.PURCHASING_MANAGE_REQUISITIONS)
          ? [
              {
                title: '',
                key: 'actions',
                width: 90,
                render: (_: unknown, row: any) => (
                  <Popconfirm
                    title="Take this requisition out of the project?"
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() => removeRequisition(row._id)}
                  >
                    <Button type="link" size="small" danger>
                      Remove
                    </Button>
                  </Popconfirm>
                ),
              },
            ]
          : []),
      ]}
    />
  );

  const requisitionNumber = (requisitionId: string) =>
    dashboard.requisitions?.find((r) => r?._id === requisitionId)?.number ?? '';

  const quotes = (
    <ProjectTable
      rows={(dashboard.quotes ?? []).filter((q) => q?._id) as any[]}
      rowKey="_id"
      noun="quotes"
      columns={[
        {
          title: 'Vendor',
          key: 'vendor',
          render: (_: unknown, row: any) => linkTo(canSee.orders, paths.quoteEditPath(row._id), vendorName(row)),
        },
        {
          title: 'Requisition',
          key: 'requisition',
          width: 150,
          render: (_: unknown, row: any) => requisitionNumber(row.requisitionId),
        },
        { title: 'Quote Date', dataIndex: 'quoteDate', key: 'quoteDate', width: 130, render: formatDate },
        money('Total', 'total'),
        status('status'),
      ]}
    />
  );

  const orders = (
    <ProjectTable
      rows={(dashboard.orders ?? []).filter((o) => o?._id) as any[]}
      rowKey="_id"
      noun="orders"
      columns={[
        {
          title: 'Number',
          dataIndex: 'number',
          key: 'number',
          width: 150,
          render: (text: string, row: any) => linkTo(canSee.orders, paths.orderEditPath(row._id), text),
        },
        { title: 'Vendor', key: 'vendor', render: (_: unknown, row: any) => vendorName(row) },
        { title: 'Order Date', dataIndex: 'orderDate', key: 'orderDate', width: 130, render: formatDate },
        money('Total', 'total'),
        status('status'),
      ]}
    />
  );

  const receipts = (
    <ProjectTable
      rows={(dashboard.receipts ?? []).filter((r) => r?._id) as any[]}
      rowKey="_id"
      noun="receipts"
      columns={[
        {
          title: 'Number',
          dataIndex: 'number',
          key: 'number',
          width: 150,
          render: (text: string, row: any) => linkTo(canSee.receipts, paths.receiptViewPath(row._id), text),
        },
        { title: 'Order', key: 'order', width: 150, render: (_: unknown, row: any) => row.order?.number ?? '' },
        { title: 'Vendor', key: 'vendor', render: (_: unknown, row: any) => vendorName(row) },
        { title: 'Received', dataIndex: 'receivedDate', key: 'receivedDate', width: 130, render: formatDate },
        status('status'),
      ]}
    />
  );

  const invoices = (
    <ProjectTable
      rows={(dashboard.invoices ?? []).filter((i) => i?.invoice?._id) as any[]}
      rowKey={(row: any) => row.invoice._id}
      noun="invoices"
      columns={[
        {
          title: 'Number',
          key: 'number',
          width: 150,
          render: (_: unknown, row: any) =>
            linkTo(canSee.invoices, paths.invoiceViewPath(row.invoice._id), row.invoice.number),
        },
        { title: 'Vendor Invoice', key: 'vendorInvoiceNo', width: 150, render: (_: unknown, row: any) => row.invoice.vendorInvoiceNo },
        { title: 'Vendor', key: 'vendor', render: (_: unknown, row: any) => vendorName(row.invoice) },
        { title: 'Date', key: 'invoiceDate', width: 130, render: (_: unknown, row: any) => formatDate(row.invoice.invoiceDate) },
        money('Invoice Total', ['invoice', 'total']),
        money('Project Share', 'projectTotal'),
        money('Project Paid', 'projectPaid'),
        status(['invoice', 'status']),
      ]}
    />
  );

  const payments = (
    <ProjectTable
      rows={(dashboard.payments ?? []).filter((p) => p?.payment?._id) as any[]}
      rowKey={(row: any) => row.payment._id}
      noun="payments"
      columns={[
        {
          title: 'Number',
          key: 'number',
          width: 150,
          render: (_: unknown, row: any) =>
            linkTo(canSee.payments, paths.paymentViewPath(row.payment._id), row.payment.number),
        },
        { title: 'Vendor', key: 'vendor', render: (_: unknown, row: any) => vendorName(row.payment) },
        { title: 'Date', key: 'paymentDate', width: 130, render: (_: unknown, row: any) => formatDate(row.payment.paymentDate) },
        {
          title: 'Method',
          key: 'method',
          width: 140,
          render: (_: unknown, row: any) => METHOD_LABELS[row.payment.method] ?? row.payment.method,
        },
        money('Payment Amount', ['payment', 'amount'], 150),
        money('Project Share', 'projectAmount', 150),
        status(['payment', 'status']),
      ]}
    />
  );

  const items = [
    { key: 'overview', label: 'Overview', children: overview },
    { key: 'requisitions', label: `Requisitions (${dashboard.requisitions?.length ?? 0})`, children: requisitions },
    { key: 'quotes', label: `Quotes (${dashboard.quotes?.length ?? 0})`, children: quotes },
    { key: 'orders', label: `Orders (${dashboard.orders?.length ?? 0})`, children: orders },
    { key: 'receipts', label: `Receipts (${dashboard.receipts?.length ?? 0})`, children: receipts },
    { key: 'invoices', label: `Invoices (${dashboard.invoices?.length ?? 0})`, children: invoices },
    { key: 'payments', label: `Payments (${dashboard.payments?.length ?? 0})`, children: payments },
    ...(can(P.PURCHASING_VIEW_AUDIT_LOGS)
      ? [{ key: 'history', label: 'History', children: <HistoryTab entityId={project._id} /> }]
      : []),
  ];

  const dates = [formatDate(project.startDate), formatDate(project.endDate)].filter(Boolean).join(' - ');

  return (
    <>
      <Space style={{ marginBottom: 12 }} size={12}>
        <strong>{project.name}</strong>
        <StatusTag status={project.status} />
        {dates ? <span style={{ color: '#667085' }}>{dates}</span> : null}
      </Space>
      {canManage ? (
        <div className="purchasing-actions-bar">
          <Space wrap>
            <Button type="primary" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Popconfirm
              title={isActive ? 'Close this project? It will take no new requisitions.' : 'Reopen this project?'}
              okText="Yes"
              cancelText="No"
              onConfirm={() =>
                runAction(
                  setStatus({ variables: { _id: project._id!, status: isActive ? 'closed' : 'active' } }),
                  isActive ? 'Project closed' : 'Project reopened'
                )
              }
            >
              <Button>{isActive ? 'Close Project' : 'Reopen Project'}</Button>
            </Popconfirm>
            {(summary?.requisitionCount ?? 0) === 0 ? (
              <Popconfirm
                title="Delete this project?"
                okText="Yes"
                cancelText="No"
                onConfirm={async () => {
                  const ok = await runAction(deleteProject({ variables: { _id: project._id! } }), 'Project deleted');
                  if (ok) history.replace(paths.projectsPath);
                }}
              >
                <Button danger>Delete</Button>
              </Popconfirm>
            ) : null}
          </Space>
        </div>
      ) : null}
      <Tabs items={items} />

      <Modal
        title="Edit Project"
        open={editing}
        okText="Save"
        confirmLoading={updating}
        onCancel={() => setEditing(false)}
        onOk={async () => {
          const values = await form.validateFields();
          const ok = await runAction(
            updateProject({
              variables: { _id: project._id!, version: project.version!, ...toProjectVariables(values) },
            }),
            'Project saved'
          );
          if (ok) setEditing(false);
        }}
        destroyOnHidden
        width={640}
      >
        <ProjectForm
          form={form}
          initialValues={{
            name: project.name ?? '',
            description: project.description ?? undefined,
            budget: project.budget ?? null,
            startDate: toDayjs(project.startDate),
            endDate: toDayjs(project.endDate),
          }}
        />
      </Modal>
      <Modal
        title="Add Requisition"
        open={adding}
        okText="Add"
        okButtonProps={{ disabled: !addId }}
        confirmLoading={settingProject}
        onCancel={() => setAdding(false)}
        onOk={async () => {
          const ok = await runAction(
            setRequisitionProject({ variables: { _id: addId!, projectId: project._id! } }),
            'Requisition added to the project'
          );
          if (ok) setAdding(false);
        }}
        destroyOnHidden
      >
        <p>
          Its quotes, orders, receipts, invoices and payments count toward this project too. A requisition in another
          project is moved here.
        </p>
        <RequisitionPicker projectId={project._id} value={addId} onChange={setAddId} />
      </Modal>
    </>
  );
};

export default ProjectDashboard;
