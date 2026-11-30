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
  InputNumber,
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
  BonusBasis,
  BonusBasisNames,
} from 'meteor/idreesia-common/constants/hr/payments';
import type { AllBonusTypesQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { formatAmount } from '../common/payments/payments-display';
import {
  ALL_BONUS_TYPES,
  CREATE_BONUS_TYPE,
  REMOVE_BONUS_TYPE,
  UPDATE_BONUS_TYPE,
} from './gql';

type BonusTypeRow = NonNullable<NonNullable<AllBonusTypesQuery['allBonusTypes']>[number]> & {
  _id: string;
};

interface FormValues {
  name: string;
  defaultBasis: string;
  defaultValue: number;
  isActive: boolean;
}

const DEFAULT_PAGE_SIZE = 20;

const formItemLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

export const describeBonusBasis = (basis?: string | null, value?: number | null) =>
  basis === BonusBasis.FIXED
    ? `${formatAmount(value)} each`
    : `${value ?? 0} × monthly salary`;

/** Setup → Bonus Types: the kinds of bonus and how each is worked out. */
const BonusTypesList = () => {
  useBreadcrumbs(['HR - Employees', 'Setup', 'Bonus Types']);
  const { containerRef, scrollY } = useListScrollY();
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [form] = Form.useForm<FormValues>();
  const [editing, setEditing] = useState<BonusTypeRow | null>(null);
  const [open, setOpen] = useState(false);
  const { data, loading, refetch } = useQuery(ALL_BONUS_TYPES);
  const options = { refetchQueries: ['allBonusTypes'] };
  const [createBonusType, { loading: creating }] = useMutation(CREATE_BONUS_TYPE, options);
  const [updateBonusType, { loading: updating }] = useMutation(UPDATE_BONUS_TYPE, options);
  const [removeBonusType] = useMutation(REMOVE_BONUS_TYPE, options);
  const basis = Form.useWatch('defaultBasis', form);

  const bonusTypes = (data?.allBonusTypes ?? []).filter(
    (row): row is BonusTypeRow => !!row?._id
  );

  const handleNew = () => {
    setEditing(null);
    form.setFieldsValue({
      name: '',
      defaultBasis: BonusBasis.SALARY_MULTIPLE,
      defaultValue: 1,
      isActive: true,
    });
    setOpen(true);
  };

  const handleEdit = (record: BonusTypeRow) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name ?? '',
      defaultBasis: record.defaultBasis ?? BonusBasis.SALARY_MULTIPLE,
      defaultValue: record.defaultValue ?? 0,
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
        await updateBonusType({ variables: { _id: editing._id, ...values } });
        message.success('Bonus type updated', 2);
      } else {
        await createBonusType({ variables: values });
        message.success('Bonus type created', 2);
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

  const totalResults = bonusTypes.length;
  const maxPageIndex = Math.max(0, Math.ceil(totalResults / pageSize) - 1);
  const safePageIndex = Math.min(pageIndex, maxPageIndex);
  const pageData = bonusTypes.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: BonusTypeRow) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => handleEdit(record)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Amount',
      key: 'default',
      width: 220,
      render: (_t: unknown, record: BonusTypeRow) =>
        describeBonusBasis(record.defaultBasis, record.defaultValue),
    },
    {
      title: 'Status',
      key: 'isActive',
      width: 110,
      render: (_t: unknown, record: BonusTypeRow) =>
        record.isActive ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      key: 'action',
      width: 60,
      render: (_t: unknown, record: BonusTypeRow) =>
        record.usedCount ? null : (
          <div className="list-actions-column">
            <Popconfirm
              title="Are you sure you want to delete this bonus type?"
              onConfirm={() =>
                removeBonusType({ variables: { _id: record._id } })
                  .then(() => message.success('Bonus type deleted', 2))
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
          New Bonus Type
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
        title={editing ? 'Edit Bonus Type' : 'New Bonus Type'}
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
          <Form.Item name="defaultBasis" label="Worked Out As" {...formItemLayout}>
            <Radio.Group
              options={[
                { value: BonusBasis.SALARY_MULTIPLE, label: BonusBasisNames['salary-multiple'] },
                { value: BonusBasis.FIXED, label: BonusBasisNames.fixed },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="defaultValue"
            label={basis === BonusBasis.FIXED ? 'Amount' : 'Times Salary'}
            extra="New bonus runs of this type are worked out this way; runs already created keep what they had."
            rules={[{ required: true, message: 'Please enter the value.' }]}
            {...formItemLayout}
          >
            <InputNumber min={0} step={basis === BonusBasis.FIXED ? 100 : 0.5} style={{ width: 160 }} />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked" {...formItemLayout}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default BonusTypesList;
