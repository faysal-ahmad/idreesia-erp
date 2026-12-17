import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Button, Descriptions, Popconfirm, Segmented, Space, Table, Tag, Typography } from 'antd';
import { PlusCircleOutlined } from '@ant-design/icons';

import { VisitLocationStatus } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';

import type { ActionItemTarget } from '../action-item-modal';
import {
  REMOVE_VISIT_LOCATION,
  SET_VISIT_LOCATION_STATUS,
  SET_VISIT_PERSON_MET,
  VISIT_REFETCH_QUERIES,
} from '../gql';
import ReasonModal from '../reason-modal';
import { useActionItemColumns } from '../use-action-item-columns';
import {
  personLabel,
  placeName,
  runVisitAction,
  type Visit,
  type VisitActionItem,
  type VisitLocation,
} from '../visit-display';
import VisitNotes from './visit-notes';

type Met = 'unknown' | 'met' | 'not-met';

const toMet = (met?: boolean | null): Met => {
  if (met === true) return 'met';
  return met === false ? 'not-met' : 'unknown';
};
const fromMet = (value: Met) => (value === 'unknown' ? null : value === 'met');

const MetTag = ({ met }: { met?: boolean | null }) => {
  if (met === true) return <Tag color="green">Met</Tag>;
  return met === false ? <Tag>Not met</Tag> : null;
};

interface Props {
  visit: Visit;
  visitLocation: VisitLocation;
  canManage: boolean;
  notesUpdatedByName?: string;
  onEdit(): void;
  onActionItem(target: ActionItemTarget): void;
}

/** One location of a visit: who is met there, the notes and the action items. */
const VisitLocationDetails = ({
  visit,
  visitLocation,
  canManage,
  notesUpdatedByName,
  onEdit,
  onActionItem,
}: Props) => {
  const [skipping, setSkipping] = useState(false);
  const options = { refetchQueries: VISIT_REFETCH_QUERIES };
  const [setStatus, { loading: settingStatus }] = useMutation(SET_VISIT_LOCATION_STATUS, options);
  const [setMet] = useMutation(SET_VISIT_PERSON_MET, options);
  const [removeLocation] = useMutation(REMOVE_VISIT_LOCATION, options);

  const canRecord = canManage && visit.status !== 'cancelled';
  const canPlan = canManage && visit.status === 'planned';
  const { _id, status } = visitLocation;
  const items = visit.actionItems.filter(item => item.visitLocationId === _id);

  const changeStatus = (next: string, success: string, reason?: string) =>
    runVisitAction(setStatus({ variables: { _id, status: next, reason } }), success);

  const columns = useActionItemColumns<VisitActionItem>({
    refetchQueries: VISIT_REFETCH_QUERIES,
    canEdit: () => canRecord,
    showActions: canRecord,
    showLocation: false,
    onEdit: item => onActionItem({ ...visitLocation, visitLocationId: _id, item }),
  });

  const details = [
    { key: 'skipReason', label: 'Skipped because', children: visitLocation.skipReason },
    { key: 'remarks', label: 'Remarks', children: visitLocation.remarks },
    { key: 'othersMet', label: 'Others Met', children: visitLocation.othersMet },
  ]
    .filter(detail => detail.children)
    .map(detail => ({
      ...detail,
      children: <span className="visit-pre-wrap">{detail.children}</span>,
    }));

  return (
    <>
      {canRecord ? (
        <Space wrap size={8} style={{ marginBottom: 8 }}>
          {canPlan && status !== VisitLocationStatus.VISITED ? (
            <Button
              type="primary"
              loading={settingStatus}
              onClick={() => changeStatus(VisitLocationStatus.VISITED, 'Marked as visited')}
            >
              Mark Visited
            </Button>
          ) : null}
          {canPlan && status === VisitLocationStatus.PLANNED ? (
            <Button onClick={() => setSkipping(true)}>Skip</Button>
          ) : null}
          {canPlan && status !== VisitLocationStatus.PLANNED ? (
            <Button onClick={() => changeStatus(VisitLocationStatus.PLANNED, 'Marked as planned')}>
              Back to Planned
            </Button>
          ) : null}
          <Button onClick={onEdit}>Edit</Button>
          {canPlan ? (
            <Popconfirm
              title={`Remove ${placeName(visitLocation.location)} from the visit?`}
              okText="Yes"
              cancelText="No"
              onConfirm={() =>
                runVisitAction(removeLocation({ variables: { _id } }), 'Location removed')
              }
            >
              <Button>Remove</Button>
            </Popconfirm>
          ) : null}
        </Space>
      ) : null}

      {details.length ? (
        <Descriptions column={1} size="small" styles={{ label: { width: 140 } }} items={details} />
      ) : null}

      <div className="visit-block-title">People to Meet</div>
      {visitLocation.people.length === 0 ? (
        <Typography.Text type="secondary">No one has been added.</Typography.Text>
      ) : null}
      {visitLocation.people.map(({ personId, met, person }) => (
        <div key={personId} className="visit-person-row">
          <span>{personLabel(person)}</span>
          {canRecord ? (
            <Segmented<Met>
              size="small"
              value={toMet(met)}
              options={[
                { value: 'unknown', label: 'Not recorded' },
                { value: 'met', label: 'Met' },
                { value: 'not-met', label: 'Not met' },
              ]}
              onChange={value =>
                runVisitAction(
                  setMet({ variables: { _id, personId, met: fromMet(value) } }),
                  'Saved'
                )
              }
            />
          ) : (
            <MetTag met={met} />
          )}
        </div>
      ))}

      <div className="visit-block-title">Visit Notes</div>
      <VisitNotes
        visitLocation={visitLocation}
        canEdit={canRecord}
        updatedByName={notesUpdatedByName}
      />

      <div className="visit-block-title">Action Items</div>
      {items.length ? (
        <Table
          rowKey="_id"
          size="small"
          bordered
          tableLayout="fixed"
          pagination={false}
          dataSource={items}
          columns={columns}
        />
      ) : null}
      {!items.length && !canRecord ? (
        <Typography.Text type="secondary">No action items.</Typography.Text>
      ) : null}
      {canRecord ? (
        <Button
          icon={<PlusCircleOutlined />}
          style={{ marginTop: items.length ? 8 : 0 }}
          onClick={() =>
            onActionItem({
              visitLocationId: _id,
              locationId: visitLocation.locationId,
              location: visitLocation.location,
            })
          }
        >
          Add Action Item
        </Button>
      ) : null}

      <ReasonModal
        open={skipping}
        title="Skip Location"
        label="Why is it skipped?"
        okText="Skip"
        onSubmit={reason => changeStatus(VisitLocationStatus.SKIPPED, 'Marked as skipped', reason)}
        onClose={() => setSkipping(false)}
      />
    </>
  );
};

export default VisitLocationDetails;
