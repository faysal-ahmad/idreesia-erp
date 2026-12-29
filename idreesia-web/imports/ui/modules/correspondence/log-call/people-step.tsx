import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, Form, Radio, Space, Spin, Table } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';
import type { CorrespondenceRelationshipsQuery } from 'meteor/idreesia-common/types/client-operations';

import { CORRESPONDENCE_RELATIONSHIPS, SET_CORRESPONDENCE_RELATIONSHIP } from '../common/gql';
import PersonStep from '../common/person-step';
import RelationshipFields, { type RelationshipFormValues } from '../common/relationship-fields';
import { relationshipName } from '../conversations/display';
import PersonPanel, { type Person } from '../conversations/person-panel';

/** Whose issue a call is about, and who called. The same person, or two. */
export interface CallPeople {
  personWithIssue: Person;
  personReporting: Person;
  /** What the caller is to the person with the issue. */
  relationship?: string;
}

type Related = NonNullable<CorrespondenceRelationshipsQuery['correspondenceRelationships']>[number];

interface SomeoneElseProps {
  caller: Person;
  onBack: () => void;
  onForCaller: () => void;
  onDone: (people: CallPeople) => void;
}

/** Finds or adds the person the caller is calling about, and how the two are related. */
const SomeoneElse = ({ caller, onBack, onForCaller, onDone }: SomeoneElseProps) => {
  const [form] = Form.useForm<RelationshipFormValues>();
  const [person, setPerson] = useState<Person | null>(null);
  const [isCaller, setIsCaller] = useState(false);
  const { data, loading, error } = useQuery(CORRESPONDENCE_RELATIONSHIPS, {
    variables: { personId: caller._id },
    fetchPolicy: 'no-cache',
  });
  const [setRelationship, { loading: saving }] = useMutation(SET_CORRESPONDENCE_RELATIONSHIP);
  const related = data?.correspondenceRelationships ?? [];

  // How the two are related, if that was recorded before.
  const known = related.find(item => item.relatedPersonId === person?._id);

  const pick = (picked: Person) => {
    setIsCaller(picked._id === caller._id);
    if (picked._id === caller._id) return;
    setPerson(picked);
  };

  const handleNext = async (values: RelationshipFormValues) => {
    if (!person || !values.relationship) return;
    const relationship = {
      relationship: values.relationship,
      description: values.description?.trim() || null,
    };
    try {
      if (
        known?.relationship !== relationship.relationship ||
        (known.description ?? null) !== relationship.description
      ) {
        await setRelationship({
          variables: { personId: caller._id, relatedPersonId: person._id, ...relationship },
        });
      }
      onDone({
        personWithIssue: person,
        personReporting: caller,
        relationship: relationshipName(relationship),
      });
    } catch (saveError) {
      message.error((saveError as Error).message, 5);
    }
  };

  // Known relationships have to be there first, not to be asked again.
  if (loading) return <Spin />;
  if (error) return <Alert type="error" showIcon title={error.message} />;

  if (person) {
    return (
      <>
        <div className="correspondence-new-people">
          <PersonPanel person={person} canEdit={false} title="Person with the Issue" />
        </div>
        <Form
          form={form}
          preserve={false}
          initialValues={{
            relationship: known?.relationship,
            description: known?.description ?? undefined,
          }}
          layout="vertical"
          className="correspondence-person-form"
          onFinish={handleNext}
        >
          <RelationshipFields personName={caller.name} relatedPersonName={person.name} />
          <div className="correspondence-step-actions">
            <Space>
              <Button disabled={saving} onClick={() => setPerson(null)}>
                Back
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                Next
              </Button>
            </Space>
          </div>
        </Form>
      </>
    );
  }

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (_t: unknown, { relatedPerson }: Related) => (
        <span dir="auto">{relatedPerson?.name}</span>
      ),
    },
    {
      title: 'The Caller Is Their',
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
    {
      key: 'action',
      width: 90,
      render: (_t: unknown, { relatedPerson }: Related) =>
        relatedPerson ? (
          <Button size="small" onClick={() => pick(relatedPerson)}>
            Select
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <h3 className="correspondence-people-heading">Who has the issue?</h3>
      {related.length ? (
        <>
          <p>People the caller is related to:</p>
          <Table
            rowKey="_id"
            dataSource={related}
            columns={columns}
            bordered
            size="middle"
            tableLayout="fixed"
            pagination={false}
            style={{ marginBottom: 24 }}
          />
          <p>Or find someone else:</p>
        </>
      ) : null}
      {isCaller ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title="This is the caller."
          action={
            <Button size="small" onClick={onForCaller}>
              The Issue Is for the Caller
            </Button>
          }
        />
      ) : null}
      <PersonStep numberOf={caller} onSearch={() => setIsCaller(false)} onPicked={pick} />
      <div style={{ marginTop: 16 }}>
        <Button onClick={onBack}>Pick Another Caller</Button>
      </div>
    </>
  );
};

/** Who the issue is for, who called, and for someone else, also who that is. */
const PeopleStep = ({ onDone }: { onDone: (people: CallPeople) => void }) => {
  const [isForCaller, setIsForCaller] = useState<boolean | null>(null);
  const [caller, setCaller] = useState<Person | null>(null);

  const finishForCaller = (person: Person) =>
    onDone({ personWithIssue: person, personReporting: person });

  return (
    <>
      <h3 className="correspondence-people-heading">Who is the issue for?</h3>
      <Radio.Group
        aria-label="Who is the issue for?"
        value={isForCaller}
        onChange={event => {
          setIsForCaller(event.target.value as boolean);
          if (event.target.value && caller) finishForCaller(caller);
        }}
        options={[
          { value: true, label: 'The caller' },
          { value: false, label: 'Someone else' },
        ]}
      />
      {isForCaller === null ? null : (
        <div style={{ marginTop: 24 }}>
          {caller ? (
            <>
              <div className="correspondence-new-people">
                <PersonPanel person={caller} canEdit={false} title="Caller" />
              </div>
              <SomeoneElse
                caller={caller}
                onBack={() => setCaller(null)}
                onForCaller={() => finishForCaller(caller)}
                onDone={onDone}
              />
            </>
          ) : (
            <>
              <h3 className="correspondence-people-heading">Who is calling?</h3>
              <PersonStep
                onPicked={person => (isForCaller ? finishForCaller(person) : setCaller(person))}
              />
            </>
          )}
        </div>
      )}
    </>
  );
};

export default PeopleStep;
