import React, { useState } from 'react';
import { Link, type RouteComponentProps } from 'react-router-dom';
import { useMutation } from '@apollo/client/react';
import { Form, Modal } from 'antd';

import { Permissions } from 'meteor/idreesia-common/constants';

import { default as paths } from '../submodule-paths';
import DocumentList from '../common/document-list';
import { formatDate, formatMoney } from '../common/format';
import { runAction } from '../common/run-action';
import StatusTag from '../common/status-tag';
import usePurchasingAccess from '../common/use-purchasing-access';
import ProjectForm, { toProjectVariables, type ProjectFormValues } from './project-form';
import { CREATE_PURCHASING_PROJECT, PAGED_PURCHASING_PROJECTS } from './gql';

export const PROJECT_STATUSES = ['active', 'closed'];

const money = (field: string) => ({
  title: field.charAt(0).toUpperCase() + field.slice(1),
  key: field,
  width: 140,
  align: 'right' as const,
  render: (_: unknown, record: any) => formatMoney(record.summary?.[field] ?? 0),
});

const List = (props: RouteComponentProps) => {
  const { can } = usePurchasingAccess();
  const [showNewForm, setShowNewForm] = useState(false);
  const [form] = Form.useForm<ProjectFormValues>();
  const [createProject, { loading: creating }] = useMutation(CREATE_PURCHASING_PROJECT, {
    refetchQueries: ['pagedPurchasingProjects'],
  });

  const handleCreate = async () => {
    const values = await form.validateFields();
    const result = await runAction(
      createProject({ variables: toProjectVariables(values) }),
      'Project created'
    );
    if (result) {
      setShowNewForm(false);
      form.resetFields();
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: { _id: string }) => (
        <Link to={paths.projectViewPath(record._id)}>{text}</Link>
      ),
    },
    {
      title: 'Dates',
      key: 'dates',
      width: 230,
      render: (_: unknown, record: any) =>
        [formatDate(record.startDate), formatDate(record.endDate)].filter(Boolean).join(' - '),
    },
    {
      title: 'Requisitions',
      key: 'requisitionCount',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: any) => record.summary?.requisitionCount ?? 0,
    },
    {
      title: 'Budget',
      dataIndex: 'budget',
      key: 'budget',
      width: 140,
      align: 'right' as const,
      render: formatMoney,
    },
    money('ordered'),
    money('invoiced'),
    money('paid'),
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => <StatusTag status={status} />,
    },
  ];

  return (
    <>
      <DocumentList
        {...props}
        breadcrumbs={['Purchasing', 'Projects']}
        query={PAGED_PURCHASING_PROJECTS}
        dataKey="pagedPurchasingProjects"
        columns={columns}
        noun="projects"
        searchPlaceholder="Search name"
        statuses={PROJECT_STATUSES}
        newButton={
          can(Permissions.PURCHASING_MANAGE_PROJECTS)
            ? { label: 'New Project', onClick: () => setShowNewForm(true) }
            : undefined
        }
      />
      <Modal
        title="New Project"
        open={showNewForm}
        okText="Create"
        confirmLoading={creating}
        onOk={handleCreate}
        onCancel={() => {
          setShowNewForm(false);
          form.resetFields();
        }}
        destroyOnHidden
        width={640}
      >
        <ProjectForm form={form} />
      </Modal>
    </>
  );
};

export default List;
