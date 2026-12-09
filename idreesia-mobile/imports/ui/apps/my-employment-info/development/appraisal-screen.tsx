import React, { type ReactNode, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Button, List, Popup, Tag, TextArea } from 'antd-mobile';
import { FileOutline } from 'antd-mobile-icons';

import { useOnlineStatus } from '../../../hooks';
import { Page, PageEmpty, PageError, PageLoading, showError, showSuccess } from '../../../layout';
import { useParams } from '../../../router';
import { formatDate } from '../../../workspaces/meetings/format';
import { DetailFields } from '../detail-fields';
import {
  acknowledgementMethodLabel,
  appraisalStatusColor,
  appraisalStatusLabel,
  appraisalTypeLabel,
  formatDateRange,
  formatRating,
} from '../format';
import { MOBILE_MY_ACKNOWLEDGE_APPRAISAL, MOBILE_MY_APPRAISAL } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

/** Asks for the employee's optional comments, then acknowledges. */
const AcknowledgePopup = ({
  visible,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: (comments: string) => Promise<void>;
}) => {
  const [comments, setComments] = useState('');
  const [saving, setSaving] = useState(false);

  const confirm = async () => {
    setSaving(true);
    try {
      await onConfirm(comments.trim());
      setComments('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Popup destroyOnClose position="bottom" visible={visible} onClose={onClose} onMaskClick={onClose}>
      <div className="purchasing-filter-popup">
        <h3 className="purchasing-section-title">Acknowledge appraisal</h3>
        <TextArea
          autoSize={{ minRows: 3, maxRows: 6 }}
          maxLength={1000}
          placeholder="Your comments (optional)"
          value={comments}
          onChange={setComments}
        />
        <Button block color="primary" loading={saving} onClick={confirm}>
          Acknowledge
        </Button>
        <Button block fill="none" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </Popup>
  );
};

/**
 * My Employment Info → My development → one reviewed appraisal: the ratings
 * and comments. The employee acknowledges it, with comments if they like.
 */
export const AppraisalScreen = () => {
  const { appraisalId } = useParams<{ appraisalId: string }>();
  const online = useOnlineStatus();
  const [acknowledging, setAcknowledging] = useState(false);
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_APPRAISAL, {
    variables: { _id: appraisalId },
    fetchPolicy: 'cache-and-network',
  });
  const [acknowledge] = useMutation(MOBILE_MY_ACKNOWLEDGE_APPRAISAL, { refetchQueries: ['mobileMyAppraisals'] });
  const appraisal = data?.myAppraisal;
  const ratings = (appraisal?.ratings ?? []).filter(rating => rating != null);

  const submit = async (employeeComments: string) => {
    try {
      await acknowledge({ variables: { _id: appraisalId, employeeComments: employeeComments || null } });
      setAcknowledging(false);
      showSuccess('Appraisal acknowledged.');
    } catch (acknowledgeError) {
      showError(acknowledgeError, 'Could not acknowledge the appraisal.');
    }
  };

  const footer =
    appraisal?.status === 'reviewed' ? (
      <Button block color="primary" disabled={!online} onClick={() => setAcknowledging(true)}>
        Acknowledge
      </Button>
    ) : undefined;

  const page = (title: string, children: ReactNode) => (
    <Page backTo={MyEmploymentInfoPaths.development} footer={footer} title={title}>
      {children}
    </Page>
  );

  if (!data && loading) return page('Appraisal', <PageLoading />);
  if (!data && error) return page('Appraisal', <PageError error={error} onRetry={() => refetch()} />);
  if (!appraisal) return page('Appraisal', <PageEmpty icon={<FileOutline />} title="Appraisal not found" />);

  return page(
    appraisal.templateName || 'Appraisal',
    <>
      <section className="mei-summary mei-summary-compact">
        <Tag color={appraisalStatusColor(appraisal.status)} fill="outline">
          {appraisal.status === 'reviewed' ? 'To acknowledge' : appraisalStatusLabel(appraisal.status)}
        </Tag>
        <h2 className="mei-name">
          {appraisal.overallRating != null ? `Overall ${formatRating(appraisal.overallRating)}` : appraisal.templateName}
        </h2>
        <p className="mei-subtitle">{formatDateRange(appraisal.periodFrom, appraisal.periodTo)}</p>
      </section>

      <DetailFields
        fields={[
          { label: 'Type', value: appraisalTypeLabel(appraisal.type) },
          { label: 'Reviewer', value: appraisal.reviewerName },
          { label: 'Strengths', value: appraisal.strengths },
          { label: 'To improve', value: appraisal.improvements },
          { label: 'Review comments', value: appraisal.reviewerComments },
          { label: 'Reviewed on', value: formatDate(appraisal.reviewedAt) },
          {
            label: 'Acknowledged',
            value: appraisal.acknowledgedAt
              ? `${formatDate(appraisal.acknowledgedAt)}, ${acknowledgementMethodLabel(appraisal.ackMethod)}`
              : null,
          },
          { label: 'Your comments', value: appraisal.employeeComments },
        ]}
      />

      {ratings.length > 0 && (
        <List className="mei-list" header="Ratings" mode="card">
          {ratings.map(rating => (
            <List.Item
              key={rating.title}
              description={[rating.ratingLabel, rating.comments].filter(Boolean).join(' · ')}
              extra={rating.rating ?? '-'}
            >
              {rating.title}
            </List.Item>
          ))}
        </List>
      )}

      <AcknowledgePopup visible={acknowledging} onClose={() => setAcknowledging(false)} onConfirm={submit} />
    </>
  );
};
