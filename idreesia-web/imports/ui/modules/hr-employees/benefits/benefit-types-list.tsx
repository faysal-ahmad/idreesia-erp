import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  DeleteOutlined,
  PlusCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {
  Button,
  Form,
  Input,
  Modal,
  Pagination,
  Popconfirm,
  Radio,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  BenefitPayment,
  BenefitPaymentNames,
  type BenefitPaymentValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import type { AllBenefitTypesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  ALL_BENEFIT_TYPES,
  CREATE_BENEFIT_TYPE,
  REMOVE_BENEFIT_TYPE,
  UPDATE_BENEFIT_TYPE,
} from './gql';

type BenefitTypeRow = NonNullable<NonNullable<AllBenefitTypesQuery['allBenefitTypes']>[number]> & {
  _id: string;
};

interface FormValues {
  name: string;
  payment: string;
  isActive: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

/** Setup → Benefit Types: the standing monthly benefits employees can get. */
const BenefitTypesList = () => {
  useBreadcrumbs(['HR - Employees', 'Setup', 'Benefit Types']);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<BenefitTypeRow | null>(null);
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(ALL_BENEFIT_TYPES);
  const options = { refetchQueries: ['allBenefitTypes'] };
  const [createBenefitType, { loading: creating }] = useMutation(CREATE_BENEFIT_TYPE, options);
  const [updateBenefitType, { loading: updating }] = useMutation(UPDATE_BENEFIT_TYPE, options);
  const [removeBenefitType] = useMutation(REMOVE_BENEFIT_TYPE, options);

  const benefitTypes = (data?.allBenefitTypes ?? []).filter(
    (row): row is BenefitTypeRow => !!row?._id
  );

  const handleNew = () => {
    setEditing(null);
    form.setFieldsValue({
      name: '',
      payment: BenefitPayment.WITH_SALARY,
      isActive: true,
    });
    setOpen(true);
  };

  const handleEdit = (record: BenefitTypeRow) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name ?? '',
      payment: record.payment ?? BenefitPayment.WITH_SALARY,
      isActive: !!record.isActive,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    let values: FormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      if (editing) {
        await updateBenefitType({ variables: { _id: editing._id, ...values } });
        message.success('Benefit type updated', 2);
      } else {
        await createBenefitType({ variables: values });
        message.success('Benefit type created', 2);
      }
      setOpen(false);
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const onPaginationChange = (page: number, nextPageSize?: number) => {
    setPageIndex(page - 1);
    if (nextPageSize != null) setPageSize(nextPageSize);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const totalResults = benefitTypes.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = benefitTypes.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: BenefitTypeRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => handleEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Paid',
      key: 'payment',
      width: 220,
      render: (_t: unknown, record: BenefitTypeRow) =>
        BenefitPaymentNames[record.payment as BenefitPaymentValue] ?? record.payment,
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: BenefitTypeRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      key: 'action',
      width: 60,
      render: (_t: unknown, record: BenefitTypeRow) =>
        record.usedCount ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this benefit type?"
              onConfirm={() =>
                removeBenefitType({ variables: { _id: record._id } })
                  .then(() => message.success('Benefit type deleted', 2))
                  .catch((error: Error) => message.error(error.message, 5))
              }
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title="Delete">
                <DeleteOutlined className="list-actions-icon" />
              </Tooltip>
            </Popconfirm>
          </div>
        ),
    },
  ];

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        <Button type="primary" icon={<PlusCircleOutlined />} onClick={handleNew}>
          New Benefit Type
        </Button>
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Button
            icon={<SyncOutlined />}
            onClick={() => refetch().then(() => message.success('Data Reloaded', 2))}
            title="Reload Data"
          />
        </Space>
      </div>
    </div>
  );

  return (
    <>
      <div className="list-container" ref={containerRef}>
        <Table
          className="list-table"
          rowKey="_id"
          dataSource={pageData}
          columns={columns}
          title={getTableHeader}
          bordered
          size="middle"
          tableLayout="fixed"
          pagination={false}
          scroll={{ y: scrollY }}
          footer={() => (
            <Pagination
              current={safePageIndex + 1}
              pageSize={pageSize}
              showSizeChanger
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={onPaginationChange}
              onShowSizeChange={onPaginationChange}
              total={totalResults}
            />
          )}
        />
      </div>
      <Modal
        title={editing ? 'Edit Benefit Type' : 'New Benefit Type'}
        open={open}
        width={560}
        okText="Save"
        confirmLoading={creating || updating}
        onOk={handleSave}
        onCancel={() => setOpen(false)}
        forceRender
      >
        <Form form={form} layout="horizontal" style={{ width: '100%' }}>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter a name.' }]}
            {...formItemLayout}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="payment"
            label="Paid"
            extra="With salary adds it to the net payment; paid separately gives it its own receipt."
            {...formItemLayout}
          >
            <Radio.Group
              options={[
                { value: BenefitPayment.WITH_SALARY, label: BenefitPaymentNames['with-salary'] },
                { value: BenefitPayment.SEPARATE, label: BenefitPaymentNames.separate },
              ]}
            />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked" {...formItemLayout}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default BenefitTypesList;
