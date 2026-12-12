import React from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Tag } from 'antd-mobile';

import { useParams } from '../../../router';
import { DocumentText } from '../../my-employment-info/documents/document-text';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import { approvalStatusColor, approvalStatusLabel, documentCategoryLabel, formatDate } from '../format';
import {
  MOBILE_HR_APPROVE_DOCUMENT_REVISION,
  MOBILE_HR_DOCUMENT_REVISION,
  MOBILE_HR_RETURN_DOCUMENT_REVISION,
} from '../gql';
import { useHrAccess } from '../use-hr-access';
import { APPROVAL_REFRESH, ApprovalPage } from './approval-page';

/** HR - Employees → Approvals → a document revision sent for approval. */
export const DocumentApprovalScreen = () => {
  const { id } = useParams<{ id: string }>();
  const { canApproveDocuments } = useHrAccess();
  const { data, loading, error, refetch } = useQuery(MOBILE_HR_DOCUMENT_REVISION, {
    variables: { _id: id },
    fetchPolicy: 'cache-and-network',
  });
  const options = { refetchQueries: [...APPROVAL_REFRESH, 'mobileHrDocumentRevision'] };
  const [approve] = useMutation(MOBILE_HR_APPROVE_DOCUMENT_REVISION, options);
  const [returnRevision] = useMutation(MOBILE_HR_RETURN_DOCUMENT_REVISION, options);
  const revision = data?.hrDocumentRevisionById;
  const hrDocument = revision?.document;

  return (
    <ApprovalPage
      approveQuestion="Approve this revision? It takes effect from today."
      approvedMessage="Revision approved."
      canDecide={canApproveDocuments && revision?.status === 'submitted' && hrDocument?.status === 'active'}
      declineLabel="Return"
      declinePlaceholder="What needs changing?"
      declinedMessage="Revision returned to draft."
      error={error}
      found={Boolean(revision)}
      loading={loading}
      notFoundTitle="Revision not found"
      refetch={() => refetch()}
      title="Document revision"
      onApprove={() => approve({ variables: { _id: id } })}
      onDecline={returnReason => returnRevision({ variables: { _id: id, returnReason } })}
    >
      {revision && (
        <>
          <DetailSummary
            eyebrow={`${hrDocument?.documentNo ?? ''} · Revision ${revision.revisionNo ?? ''}`}
            tag={
              <Tag color={approvalStatusColor(revision.status)} fill="outline">
                {approvalStatusLabel(revision.status)}
              </Tag>
            }
            title={hrDocument?.title}
          />
          <DetailFields
            fields={[
              { label: 'Category', value: documentCategoryLabel(hrDocument?.category) },
              { label: 'What changed', value: revision.changeSummary },
              { label: 'Description', value: hrDocument?.description },
              { label: 'Submitted on', value: formatDate(revision.submittedAt) },
            ]}
          />
          <DocumentText englishContent={revision.englishContent} urduContent={revision.urduContent} />
        </>
      )}
    </ApprovalPage>
  );
};
