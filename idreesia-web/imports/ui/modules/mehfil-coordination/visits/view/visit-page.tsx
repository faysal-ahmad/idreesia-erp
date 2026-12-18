import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  Button,
  Collapse,
  Descriptions,
  Empty,
  Popconfirm,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd';
import { PlusCircleOutlined } from '@ant-design/icons';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { Formats } from 'meteor/idreesia-common/constants';
import { VisitPhase, VisitStatus } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import AuditInfo from '/imports/ui/modules/common/audit-info/audit-info';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks/use-user-name-map';

import { useMehfilCoordinationAccess } from '../../common/use-mehfil-coordination-access';
import { default as paths } from '../../submodule-paths';
import ActionItemModal, { type ActionItemTarget } from '../action-item-modal';
import {
  CANCEL_VISIT,
  COMPLETE_VISIT,
  DELETE_VISIT,
  REOPEN_VISIT,
  VISIT_BY_ID,
  VISIT_REFETCH_QUERIES,
} from '../gql';
import ReasonModal from '../reason-modal';
import { useActionItemColumns } from '../use-action-item-columns';
import {
  formatVisitDates,
  formatVisitTime,
  personLabel,
  placeName,
  runVisitAction,
  VisitLocationStatusTag,
  VisitPhaseTag,
  type VisitActionItem,
  type VisitLocation,
} from '../visit-display';
import VisitLocationModal from '../visit-location-modal';
import VisitModal from '../visit-modal';
import VisitLocationDetails from './visit-location-details';

type Props = RouteComponentProps<{ visitId: string }>;

const TAB_PARAM = 'default-active-tab';
const TAB_KEYS = ['overview', 'locations', 'action-items'];

/** One visit: its details, the locations visited and the action items. */
const VisitPage = ({ match, history, location }: Props) => {
  const { visitId } = match.params;
  const { canManageVisits: canManage } = useMehfilCoordinationAccess();
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [editedLocation, setEditedLocation] = useState<VisitLocation | 'new' | null>(null);
  const [actionItem, setActionItem] = useState<ActionItemTarget | null>(null);

  const { data, loading } = useQuery(VISIT_BY_ID, {
    variables: { _id: visitId },
    fetchPolicy: 'cache-and-network',
  });
  const [completeVisit] = useMutation(COMPLETE_VISIT);
  const [cancelVisit] = useMutation(CANCEL_VISIT);
  const [reopenVisit] = useMutation(REOPEN_VISIT);
  const [deleteVisit] = useMutation(DELETE_VISIT);

  const visit = data?.mehfilCoordinationVisitById;
  const userNames = useUserNameMap([
    visit?.completedBy,
    visit?.cancelledBy,
    ...(visit?.locations ?? []).map(stop => stop.notesUpdatedBy),
  ]);
  useDynamicBreadcrumbs(['Mehfil Coordination', 'Visits', visit?.title ?? 'Visit']);

  const canRecord = canManage && !!visit && visit.status !== VisitStatus.CANCELLED;
  const canPlan = canManage && visit?.status === VisitStatus.PLANNED;
  const columns = useActionItemColumns<VisitActionItem>({
    refetchQueries: VISIT_REFETCH_QUERIES,
    canEdit: () => canRecord,
    showActions: canRecord,
    showLocation: true,
    onEdit: item => setActionItem({ ...item, item }),
  });

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!visit) {
    return <Empty description="Visit not found" style={{ padding: '80px 0' }} />;
  }

  const tabParam = new URLSearchParams(location.search).get(TAB_PARAM) ?? '';
  const activeTab = TAB_KEYS.includes(tabParam) ? tabParam : 'overview';
  const variables = { _id: visitId };
  const stamp = (at?: string | null, by?: string | null) =>
    [at ? dayjs(Number(at)).format(Formats.DATE_TIME_FORMAT) : '', by ? userNames[by] : '']
      .filter(Boolean)
      .join(' · ');

  const handleDelete = async () => {
    if (await runVisitAction(deleteVisit({ variables }), 'Visit deleted')) {
      history.push(paths.visitsPath);
    }
  };

  const text = (value?: string | null) =>
    value ? <span className="visit-pre-wrap">{value}</span> : '-';

  const overview = (
    <Descriptions
      bordered
      column={1}
      size="small"
      styles={{ label: { width: 180 } }}
      items={[
        { key: 'dates', label: 'Dates', children: formatVisitDates(visit.startDate, visit.endDate) },
        { key: 'purpose', label: 'Purpose', children: text(visit.purpose) },
        {
          key: 'travel',
          label: 'Travel Arrangements',
          children: text(visit.travelArrangements),
        },
        {
          key: 'travellers',
          label: 'Travellers',
          children: visit.travellers.length
            ? visit.travellers.map(({ personId, isLead, person }) => (
                <div key={personId}>
                  {personLabel(person)} {isLead ? <Tag color="blue">Lead</Tag> : null}
                </div>
              ))
            : '-',
        },
        ...(visit.status === VisitStatus.COMPLETED
          ? [
              {
                key: 'completed',
                label: 'Completed',
                children: stamp(visit.completedAt, visit.completedBy),
              },
            ]
          : []),
        ...(visit.status === VisitStatus.CANCELLED
          ? [
              {
                key: 'cancelled',
                label: 'Cancelled',
                children: stamp(visit.cancelledAt, visit.cancelledBy),
              },
              { key: 'reason', label: 'Reason', children: text(visit.cancellationReason) },
            ]
          : []),
      ]}
    />
  );

  const dates = [...new Set(visit.locations.map(stop => stop.visitDate))];
  const locations = (
    <>
      {canPlan ? (
        <Button
          type="primary"
          icon={<PlusCircleOutlined />}
          onClick={() => setEditedLocation('new')}
        >
          Add Location
        </Button>
      ) : null}
      {visit.locations.length === 0 ? (
        <Empty description="No locations have been added" style={{ padding: '40px 0' }} />
      ) : null}
      {dates.map(date => {
        const stops = visit.locations.filter(stop => stop.visitDate === date);
        return (
          <React.Fragment key={date}>
            <div className="visit-page-date">{dayjs(date).format('dddd, DD MMM YYYY')}</div>
            <Collapse
              className="visitor-form-sections"
              defaultActiveKey={stops.map(stop => stop._id)}
              items={stops.map(stop => ({
                key: stop._id,
                // Keeps notes being written when a panel is closed.
                forceRender: true,
                label: [formatVisitTime(stop.visitTime), placeName(stop.location)]
                  .filter(Boolean)
                  .join(' · '),
                extra: (
                  <VisitLocationStatusTag status={stop.status} skipReason={stop.skipReason} />
                ),
                children: (
                  <VisitLocationDetails
                    visit={visit}
                    visitLocation={stop}
                    canManage={canManage}
                    notesUpdatedByName={
                      stop.notesUpdatedBy ? userNames[stop.notesUpdatedBy] : undefined
                    }
                    onEdit={() => setEditedLocation(stop)}
                    onActionItem={setActionItem}
                  />
                ),
              }))}
            />
          </React.Fragment>
        );
      })}
    </>
  );

  const actionItems = (
    <Table
      rowKey="_id"
      size="middle"
      bordered
      tableLayout="fixed"
      pagination={false}
      dataSource={visit.actionItems}
      columns={columns}
      locale={{ emptyText: 'Action items are added on the Locations tab' }}
    />
  );

  return (
    <div className="visit-page">
      <div className="visit-page-header">
        <Space size={12}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            {visit.title}
          </Typography.Title>
          <VisitPhaseTag phase={visit.phase} />
        </Space>
        <Space wrap size={8}>
          <Button onClick={() => history.push(paths.visitsPath)}>Back</Button>
          {canPlan ? (
            <>
              <Button onClick={() => setEditing(true)}>Edit</Button>
              <Button onClick={() => setCancelling(true)}>Cancel Visit</Button>
            </>
          ) : null}
          {canManage && visit.status !== VisitStatus.COMPLETED ? (
            <Popconfirm
              title="Delete this visit and its locations?"
              okText="Yes"
              cancelText="No"
              onConfirm={handleDelete}
            >
              <Button danger>Delete</Button>
            </Popconfirm>
          ) : null}
          {canManage && visit.status !== VisitStatus.PLANNED ? (
            <Button onClick={() => runVisitAction(reopenVisit({ variables }), 'Visit reopened')}>
              Reopen
            </Button>
          ) : null}
          {canPlan && visit.phase !== VisitPhase.UPCOMING ? (
            <Button
              type="primary"
              onClick={() => runVisitAction(completeVisit({ variables }), 'Visit completed')}
            >
              Complete
            </Button>
          ) : null}
        </Space>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={key => {
          const params = new URLSearchParams(location.search);
          params.set(TAB_PARAM, key);
          history.replace(`${location.pathname}?${params.toString()}`);
        }}
        items={[
          { key: 'overview', label: 'Overview', children: overview },
          {
            key: 'locations',
            label: `Locations (${visit.locations.length})`,
            children: locations,
          },
          {
            key: 'action-items',
            label: `Action Items (${visit.actionItems.length})`,
            children: actionItems,
          },
        ]}
      />
      <AuditInfo record={visit} />

      <VisitModal open={editing} visit={visit} onClose={() => setEditing(false)} />
      <VisitLocationModal
        open={!!editedLocation}
        visit={visit}
        visitLocation={editedLocation === 'new' ? null : editedLocation}
        onClose={() => setEditedLocation(null)}
      />
      <ActionItemModal
        target={actionItem}
        refetchQueries={VISIT_REFETCH_QUERIES}
        onClose={() => setActionItem(null)}
      />
      <ReasonModal
        open={cancelling}
        title="Cancel Visit"
        label="Why is it cancelled?"
        okText="Cancel Visit"
        onSubmit={reason =>
          runVisitAction(cancelVisit({ variables: { ...variables, reason } }), 'Visit cancelled')
        }
        onClose={() => setCancelling(false)}
      />
    </div>
  );
};

export default VisitPage;
