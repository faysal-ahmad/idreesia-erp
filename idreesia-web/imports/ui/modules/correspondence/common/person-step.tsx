import React, { useState } from 'react';
import { useApolloClient, useMutation } from '@apollo/client/react';
import { Alert, Button, Form, Space, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';

import PersonForm, { type PersonFormValues } from './person-form';
import PersonNumberFields from './person-number-fields';
import type { Person } from '../conversations/person-panel';
import { CORRESPONDENCE_PERSON_LOOKUP, CREATE_CORRESPONDENCE_PERSON } from './gql';

interface Props {
  onPicked: (person: Person) => void;
  /** Called when another person is searched for. */
  onSearch?: () => void;
  /** Someone whose phone number a new person without one can be given. */
  numberOf?: Person;
}

type Numbers = Pick<PersonFormValues, 'mobileNumber' | 'cnicNumber' | 'landlineNumber'>;

/** Finds the person by one of their numbers, or adds them. */
const PersonStep = ({ onPicked, onSearch, numberOf }: Props) => {
  const client = useApolloClient();
  const [searchForm] = Form.useForm<Numbers>();
  const [form] = Form.useForm<PersonFormValues>();
  const [searching, setSearching] = useState(false);
  const [isNew, setIsNew] = useState(false);
  // To pick from: phone numbers can be shared.
  const [matches, setMatches] = useState<Person[]>([]);
  // Someone who already has the CNIC typed for a new person.
  const [existing, setExisting] = useState<Person | null>(null);
  const [createPerson, { loading: creating }] = useMutation(CREATE_CORRESPONDENCE_PERSON);

  const lookUp = async (numbers: Numbers): Promise<Person[]> => {
    const { data } = await client.query({
      query: CORRESPONDENCE_PERSON_LOOKUP,
      variables: numbers,
      fetchPolicy: 'network-only',
    });
    return data?.correspondencePersonLookup ?? [];
  };

  const startNew = () => {
    form.setFieldsValue(searchForm.getFieldsValue());
    setMatches([]);
    setExisting(null);
    setIsNew(true);
  };

  const handleFind = async (numbers: Numbers) => {
    if (!Object.values(numbers).some(value => value?.trim())) {
      message.error('Please enter one of the numbers.', 5);
      return;
    }
    onSearch?.();
    setSearching(true);
    try {
      const found = await lookUp(numbers);
      // A CNIC is one person's. With a phone number, the agent has to ask who it is.
      const sameCnic = numbers.cnicNumber
        ? found.find(person => person.cnicNumber === numbers.cnicNumber)
        : undefined;
      if (sameCnic) onPicked(sameCnic);
      else if (found.length) setMatches(found);
      else startNew();
    } catch (error) {
      message.error((error as Error).message, 5);
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async () => {
    let values: PersonFormValues;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }
    setExisting(null);
    try {
      const { data } = await createPerson({ variables: values });
      if (data?.createCorrespondencePerson) {
        message.success('Person added', 2);
        onPicked(data.createCorrespondencePerson);
      }
    } catch (error) {
      message.error((error as Error).message, 5);
      // It may be refused because they are already there: offer them instead.
      const { cnicNumber } = values;
      const found = cnicNumber ? await lookUp({ cnicNumber }).catch(() => []) : [];
      if (found.length) setExisting(found[0]);
    }
  };

  const fillNumber = () =>
    form.setFieldsValue({
      mobileNumber: formatMobileNumber(numberOf?.mobileNumber),
      landlineNumber: numberOf?.landlineNumber ?? '',
    });

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_t: unknown, record: Person) => <span dir="auto">{record.name}</span>,
    },
    {
      title: 'Mobile Number',
      key: 'mobileNumber',
      width: 140,
      render: (_t: unknown, record: Person) => formatMobileNumber(record.mobileNumber),
    },
    { title: 'CNIC Number', dataIndex: 'cnicNumber', key: 'cnicNumber', width: 160 },
    { title: 'Landline Number', dataIndex: 'landlineNumber', key: 'landlineNumber', width: 160 },
    { title: 'City', dataIndex: 'city', key: 'city' },
    {
      key: 'action',
      width: 90,
      render: (_t: unknown, record: Person) => (
        <Button size="small" onClick={() => onPicked(record)}>
          Select
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="correspondence-person-form" style={{ display: isNew ? 'none' : undefined }}>
        <Form
          form={searchForm}
          layout="horizontal"
          style={{ width: '100%' }}
          onFinish={handleFind}
          onValuesChange={() => setMatches([])}
        >
          <PersonNumberFields />
          <div className="correspondence-step-actions">
            <Button type="primary" htmlType="submit" loading={searching}>
              Find
            </Button>
          </div>
        </Form>
      </div>
      {matches.length ? (
        <Space orientation="vertical" size={16} style={{ width: '100%', marginTop: 16 }}>
          <Table
            rowKey="_id"
            dataSource={matches}
            columns={columns}
            bordered
            size="middle"
            tableLayout="fixed"
            pagination={false}
            scroll={{ x: 800 }}
          />
          <div className="correspondence-step-actions">
            <Button onClick={startNew}>Add New Person</Button>
          </div>
        </Space>
      ) : null}
      <div className="correspondence-person-form" style={{ display: isNew ? undefined : 'none' }}>
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          title="Enter the details of the new person. A mobile or landline number is needed."
          description={
            numberOf ? (
              <Button size="small" style={{ marginTop: 8 }} onClick={fillNumber}>
                <span>
                  Use the Number of <bdi>{numberOf.name}</bdi>
                </span>
              </Button>
            ) : undefined
          }
        />
        <PersonForm form={form} />
        {existing ? (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            title={
              <>
                <span dir="auto">{existing.name}</span> already has this CNIC number.
              </>
            }
            action={
              <Button size="small" onClick={() => onPicked(existing)}>
                Use This Person
              </Button>
            }
          />
        ) : null}
        <div className="correspondence-step-actions">
          <Space>
            <Button onClick={() => setIsNew(false)}>Search Again</Button>
            <Button type="primary" loading={creating} onClick={handleAdd}>
              Add Person
            </Button>
          </Space>
        </div>
      </div>
    </>
  );
};

export default PersonStep;
