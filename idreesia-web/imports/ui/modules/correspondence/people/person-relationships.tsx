import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, EditOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Modal, Popconfirm, Space, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type { CorrespondenceRelationshipsQuery } from 'meteor/idreesia-common/types/client-operations';
import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  CORRESPONDENCE_RELATIONSHIPS,
  REMOVE_CORRESPONDENCE_RELATIONSHIP,
  SET_CORRESPONDENCE_RELATIONSHIP,
} from '../common/gql';
import PersonStep from '../common/person-step';
import RelationshipFields, { type RelationshipFormValues } from '../common/relationship-fields';
import { relationshipName } from '../conversations/display';
import type { Person } from '../conversations/person-panel';
import { default as paths } from '../submodule-paths';

type Related = NonNullable<CorrespondenceRelationshipsQuery['correspondenceRelationships']>[number];

interface Props {
  person: Person;
  canEdit: boolean;
}

/** Who a person is related to, e.g. those they report issues for. */
const PersonRelationships = ({ person, canEdit }: Props) => {
  const { containerRef, scrollY } = useListScrollY();
  const [form] = Form.useForm<RelationshipFormValues>();
  const [isOpen, setIsOpen] = useState(false);
  // Null while the other person is being picked.
  const [other, setOther] = useState<Person | null>(null);
  const { data, loading, error, refetch } = useQuery(CORRESPONDENCE_RELATIONSHIPS, {
    variables: { personId: person._id },
    fetchPolicy: 'no-cache',
  });
  const [setRelationship, { loading: saving }] = useMutation(SET_CORRESPONDENCE_RELATIONSHIP);
  const [removeRelationship] = useMutation(REMOVE_CORRESPONDENCE_RELATIONSHIP);
  const related = data?.correspondenceRelationships ?? [];

  const open = (relatedPerson: Person | null) => {
    const known = related.find(item => item.relatedPersonId === relatedPerson?._id);
    form.resetFields();
    form.setFieldsValue({
      relationship: known?.relationship,
      description: known?.description ?? undefined,
    });
    setOther(relatedPerson);
    setIsOpen(true);
  };

  const handlePicked = (picked: Person) => {
    if (picked._id === person._id) message.error('Please pick someone else.', 5);
    else open(picked);
  };

  const handleSave = async () => {
    if (!other) return;
    let values: RelationshipFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    try {
      await setRelationship({
        variables: {
          personId: person._id,
          relatedPersonId: other._id,
          relationship: values.relationship ?? '',
          description: values.description,
        },
      });
      message.success('Relationship saved', 2);
      setIsOpen(false);
      await refetch();
    } catch (saveError) {
      message.error((saveError as Error).message, 5);
    }
  };

  const handleRemove = async (_id: string) => {
    try {
      await removeRelationship({ variables: { _id } });
      message.success('Relationship removed', 2);
      await refetch();
    } catch (removeError) {
      message.error((removeError as Error).message, 5);
    }
  };

  const columns = [
    {
      title: 'Related Person',
      key: 'relatedPerson',
      render: (_t: unknown, record: Related) => (
        <Link to={paths.personPath(record.relatedPersonId)}>
          <span dir="auto">{record.relatedPerson?.name}</span>
        </Link>
      ),
    },
    {
      title: (
        <>
          <bdi>{person.name}</bdi> Is Their
        </>
      ),
      key: 'relationship',
      render: (_t: unknown, record: Related) => <span dir="auto">{relationshipName(record)}</span>,
    },
    {
      title: 'Phone Number',
      key: 'phoneNumber',
      width: 160,
      render: (_t: unknown, { relatedPerson }: Related) =>
        formatMobileNumber(relatedPerson?.mobileNumber) || relatedPerson?.landlineNumber,
    },
    ...(canEdit
      ? [
          {
            key: 'action',
            width: 100,
            render: (_t: unknown, record: Related) => (
              <Space size={8}>
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  title="Edit Relationship"
                  onClick={() => open(record.relatedPerson ?? null)}
                />
                <Popconfirm
                  title="Remove this relationship?"
                  okText="Remove"
                  onConfirm={() => handleRemove(record._id)}
                >
                  <Button
                    type="text"
                    size="small"
                    icon={<DeleteOutlined />}
                    title="Remove Relationship"
                  />
                </Popconfirm>
              </Space>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="list-container" ref={containerRef}>
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Table
        className="list-table"
        rowKey="_id"
        loading={loading && !data}
        dataSource={related}
        columns={columns}
        title={
          canEdit
            ? () => (
                <div className="list-table-header">
                  <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => open(null)}>
                    Add Related Person
                  </Button>
                </div>
              )
            : undefined
        }
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'No related people' }}
      />
      <Modal
        title="Related Person"
        open={isOpen}
        width={other ? undefined : 860}
        okText="Save"
        okButtonProps={{ disabled: !other }}
        confirmLoading={saving}
        onOk={handleSave}
        onCancel={() => setIsOpen(false)}
        destroyOnHidden
      >
        {other ? (
          <Form form={form} layout="vertical" style={{ width: '100%' }}>
            <RelationshipFields personName={person.name} relatedPersonName={other.name} />
          </Form>
        ) : (
          <PersonStep numberOf={person} onPicked={handlePicked} />
        )}
      </Modal>
    </div>
  );
};

export default PersonRelationships;
