import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  PaperClipOutlined,
  PlusOutlined,
  RedoOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Collapse,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
  Tooltip,
  type CollapseProps,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  KarkunCompetenceSourceNames,
  KarkunCompetencyLevelNames,
  KarkunFileOwnerType,
  type KarkunCompetenceSourceValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import type {
  HrKarkunCompetenceGapsQuery,
  HrKarkunCompetencesByPersonIdQuery,
} from 'meteor/idreesia-common/types/client-operations';

import KarkunFilesPanel from '../common/qms/files-panel';
import KarkunCompetenceStatusTag from '../common/qms/status-tag';
import { formatQmsDate, useKarkunQmsAccess } from '../common/qms/qms-display';
import KarkunTraining from '../training/karkun-training';
import KarkunDocuments from '../documents/karkun-documents';
import KarkunInduction from '../induction/karkun-induction';
import KarkunServiceRecord from '../service-record/karkun-service-record';
import KarkunCompetenceModal, { type KarkunCompetenceModalTarget } from './competence-modal';
import {
  HR_KARKUN_COMPETENCE_GAPS,
  HR_KARKUN_COMPETENCES_BY_PERSON_ID,
  KARKUN_COMPETENCE_REFETCH_QUERIES,
  REMOVE_HR_KARKUN_COMPETENCE,
  VERIFY_HR_KARKUN_COMPETENCE,
} from './gql';

type GapRow = NonNullable<NonNullable<HrKarkunCompetenceGapsQuery['hrKarkunCompetenceGaps']>[number]>;
type RecordRow = NonNullable<
  NonNullable<HrKarkunCompetencesByPersonIdQuery['hrKarkunCompetencesByPersonId']>[number]
> & { _id: string };

interface Props {
  karkunId: string;
}

const levelName = (level?: number | null) =>
  level ? (KarkunCompetencyLevelNames[level] ?? level) : '';

/**
 * The karkun page's Quality tab: where they stand against their duties'
 * requirements, every competence record they hold, their training and
 * induction, the controlled documents that apply to them, and their service
 * record.
 */
const KarkunCompetence = ({ karkunId }: Props) => {
  const {
    canView,
    canViewCompetence,
    canViewDocuments,
    canViewServiceRecord,
    canManageCompetence,
  } = useKarkunQmsAccess();
  const [modalTarget, setModalTarget] = useState<KarkunCompetenceModalTarget | null>(null);
  const [filesRecord, setFilesRecord] = useState<RecordRow | null>(null);
  const { data: gapsData, loading: gapsLoading } = useQuery(HR_KARKUN_COMPETENCE_GAPS, {
    variables: { personId: karkunId },
    skip: !canViewCompetence,
  });
  const { data: recordsData, loading: recordsLoading } = useQuery(
    HR_KARKUN_COMPETENCES_BY_PERSON_ID,
    { variables: { personId: karkunId }, skip: !canViewCompetence }
  );
  const options = { refetchQueries: KARKUN_COMPETENCE_REFETCH_QUERIES };
  const [verifyCompetence] = useMutation(VERIFY_HR_KARKUN_COMPETENCE, options);
  const [removeCompetence] = useMutation(REMOVE_HR_KARKUN_COMPETENCE, options);

  if (!canView && !canViewServiceRecord) return null;

  const gaps = (gapsData?.hrKarkunCompetenceGaps ?? []).filter((gap): gap is GapRow => !!gap);
  const records = (recordsData?.hrKarkunCompetencesByPersonId ?? []).filter(
    (record): record is RecordRow => !!record?._id
  );
  const openGaps = gaps.filter(gap => gap.status !== 'met').length;

  const run = (promise: Promise<unknown>, success: string) =>
    promise
      .then(() => message.success(success, 2))
      .catch((error: Error) => message.error(error.message, 5));

  const recordFor = (gap: GapRow) =>
    setModalTarget({
      mode: 'new',
      competencyId: gap.competencyId,
      level: Math.max(gap.level ?? 0, gap.requiredLevel ?? 1),
    });

  const competenceSections: CollapseProps['items'] = [
    {
      key: 'requirements',
      label: (
        <Space size={8}>
          Duty Requirements
          {openGaps ? <Badge count={openGaps} title="Requirements not met" /> : null}
        </Space>
      ),
      children: (
        <Table
          className="list-table"
          rowKey="competencyId"
          loading={gapsLoading && !gapsData}
          dataSource={gaps}
          bordered
          size="small"
          tableLayout="fixed"
          pagination={false}
          locale={{ emptyText: "The karkun's duties don't require any competencies." }}
          columns={[
            {
              title: 'Competency',
              key: 'competency',
              render: (_t: unknown, gap: GapRow) => (
                <Space size={6}>
                  {gap.competency?.name}
                  {gap.isMandatory ? <Tag>Mandatory</Tag> : null}
                </Space>
              ),
            },
            {
              title: 'Required By',
              key: 'duties',
              width: 200,
              render: (_t: unknown, gap: GapRow) =>
                (gap.duties ?? [])
                  .map(duty => duty?.name)
                  .filter(Boolean)
                  .join(', '),
            },
            {
              title: 'Required',
              key: 'requiredLevel',
              width: 140,
              render: (_t: unknown, gap: GapRow) => levelName(gap.requiredLevel),
            },
            {
              title: 'Held',
              key: 'level',
              width: 140,
              render: (_t: unknown, gap: GapRow) => levelName(gap.level),
            },
            {
              title: 'Expires',
              key: 'expiresOn',
              width: 120,
              render: (_t: unknown, gap: GapRow) => formatQmsDate(gap.expiresOn),
            },
            {
              title: 'Status',
              key: 'status',
              width: 120,
              render: (_t: unknown, gap: GapRow) => (
                <KarkunCompetenceStatusTag status={gap.status} />
              ),
            },
            ...(canManageCompetence
              ? [
                  {
                    key: 'action',
                    width: 60,
                    render: (_t: unknown, gap: GapRow) =>
                      gap.status === 'met' ? null : (
                        <div className="list-actions-column">
                          <Tooltip title="Record">
                            <PlusOutlined
                              className="list-actions-icon"
                              onClick={() => recordFor(gap)}
                            />
                          </Tooltip>
                        </div>
                      ),
                  },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'records',
      label: 'Competence Records',
      extra: canManageCompetence ? (
        <Button
          size="small"
          icon={<PlusOutlined />}
          onClick={event => {
            event.stopPropagation();
            setModalTarget({ mode: 'new' });
          }}
        >
          Record Competence
        </Button>
      ) : null,
      children: (
        <Table
          className="list-table"
          rowKey="_id"
          loading={recordsLoading && !recordsData}
          dataSource={records}
          bordered
          size="small"
          tableLayout="fixed"
          pagination={false}
          locale={{ emptyText: 'No competences recorded' }}
          columns={[
            {
              title: 'Competency',
              key: 'competency',
              render: (_t: unknown, record: RecordRow) => (
                <Space size={6} wrap>
                  {record.competency?.name}
                  {record.isCurrent ? null : <Tag>Superseded</Tag>}
                  {record.verifiedAt ? (
                    <Tooltip title={`Verified on ${formatQmsDate(record.verifiedAt)}`}>
                      <CheckCircleOutlined style={{ color: '#16a34a' }} />
                    </Tooltip>
                  ) : null}
                </Space>
              ),
            },
            {
              title: 'Level',
              key: 'level',
              width: 130,
              render: (_t: unknown, record: RecordRow) => levelName(record.level),
            },
            {
              title: 'Achieved',
              key: 'achievedOn',
              width: 115,
              render: (_t: unknown, record: RecordRow) => formatQmsDate(record.achievedOn),
            },
            {
              title: 'Expires',
              key: 'expiresOn',
              width: 115,
              render: (_t: unknown, record: RecordRow) => formatQmsDate(record.expiresOn),
            },
            {
              title: 'Source',
              key: 'source',
              width: 95,
              render: (_t: unknown, record: RecordRow) =>
                KarkunCompetenceSourceNames[record.source as KarkunCompetenceSourceValue] ??
                record.source,
            },
            {
              title: 'Status',
              key: 'status',
              width: 110,
              render: (_t: unknown, record: RecordRow) => (
                <KarkunCompetenceStatusTag status={record.status} />
              ),
            },
            {
              key: 'action',
              width: canManageCompetence ? 150 : 60,
              render: (_t: unknown, record: RecordRow) => (
                <Space size={12} className="list-actions-column">
                  <Tooltip title="Files">
                    <Badge count={record.fileCount ?? 0} size="small" offset={[4, -2]}>
                      <PaperClipOutlined
                        className="list-actions-icon"
                        onClick={() => setFilesRecord(record)}
                      />
                    </Badge>
                  </Tooltip>
                  {canManageCompetence && record.isCurrent ? (
                    <Tooltip title="Renew">
                      <RedoOutlined
                        className="list-actions-icon"
                        onClick={() =>
                          setModalTarget({
                            mode: 'new',
                            competencyId: record.competencyId,
                            level: record.level,
                          })
                        }
                      />
                    </Tooltip>
                  ) : null}
                  {canManageCompetence ? (
                    <Tooltip title="Edit">
                      <EditOutlined
                        className="list-actions-icon"
                        onClick={() =>
                          setModalTarget({
                            mode: 'edit',
                            recordId: record._id,
                            competencyId: record.competencyId,
                            level: record.level,
                            achievedOn: record.achievedOn,
                            expiresOn: record.expiresOn,
                            remarks: record.remarks,
                          })
                        }
                      />
                    </Tooltip>
                  ) : null}
                  {canManageCompetence && !record.verifiedAt ? (
                    <Popconfirm
                      title="Mark this record as verified (evidence checked)?"
                      okText="Verify"
                      cancelText="No"
                      onConfirm={() =>
                        run(verifyCompetence({ variables: { _id: record._id } }), 'Record verified')
                      }
                    >
                      <Tooltip title="Verify">
                        <CheckCircleOutlined className="list-actions-icon" />
                      </Tooltip>
                    </Popconfirm>
                  ) : null}
                  {canManageCompetence ? (
                    <Popconfirm
                      title="Delete this record and its files?"
                      okText="Yes"
                      cancelText="No"
                      onConfirm={() =>
                        run(removeCompetence({ variables: { _id: record._id } }), 'Record deleted')
                      }
                    >
                      <Tooltip title="Delete">
                        <DeleteOutlined className="list-actions-icon" />
                      </Tooltip>
                    </Popconfirm>
                  ) : null}
                </Space>
              ),
            },
          ]}
        />
      ),
    },
    {
      key: 'training',
      label: 'Training',
      children: <KarkunTraining karkunId={karkunId} />,
    },
    {
      key: 'induction',
      label: 'Induction',
      children: <KarkunInduction karkunId={karkunId} />,
    },
  ];
  const sections: CollapseProps['items'] = [
    ...(canViewCompetence ? competenceSections : []),
    ...(canViewDocuments
      ? [
          {
            key: 'documents',
            label: 'Documents',
            children: <KarkunDocuments karkunId={karkunId} />,
          },
        ]
      : []),
    ...(canViewServiceRecord
      ? [
          {
            key: 'service-record',
            label: 'Service Record',
            children: <KarkunServiceRecord karkunId={karkunId} />,
          },
        ]
      : []),
  ];

  return (
    <div style={{ maxWidth: 1100 }}>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={[
          'requirements',
          'records',
          'training',
          'induction',
          'documents',
          'service-record',
        ]}
        items={sections}
      />
      <KarkunCompetenceModal
        personId={karkunId}
        target={modalTarget}
        onClose={() => setModalTarget(null)}
      />
      <Modal
        title={filesRecord ? `Files: ${filesRecord.competency?.name ?? ''}` : 'Files'}
        open={!!filesRecord}
        width={720}
        footer={null}
        onCancel={() => setFilesRecord(null)}
        destroyOnHidden
      >
        {filesRecord ? (
          <KarkunFilesPanel
            ownerType={KarkunFileOwnerType.COMPETENCE}
            ownerId={filesRecord._id}
            canManage={canManageCompetence}
            refetchQueries={['hrKarkunCompetencesByPersonId']}
          />
        ) : null}
      </Modal>
    </div>
  );
};

export default KarkunCompetence;
