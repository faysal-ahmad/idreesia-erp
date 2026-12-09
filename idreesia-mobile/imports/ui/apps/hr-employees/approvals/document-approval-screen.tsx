import React from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { List, Tag } from 'antd-mobile';
import { FileOutline } from 'antd-mobile-icons';

import { useParams } from '../../../router';
import { useFilePreview } from '../../my-employment-info/use-file-preview';
import { DetailFields, DetailSummary } from '../../purchasing/components/detail-fields';
import { approvalStatusColor, approvalStatusLabel, documentCategoryLabel, formatDate, formatSize } from '../format';
import {
  MOBILE_HR_APPROVE_DOCUMENT_REVISION,
  MOBILE_HR_DOCUMENT_REVISION,
  MOBILE_HR_FILE_DOWNLOAD,
  MOBILE_HR_RETURN_DOCUMENT_REVISION,
  MOBILE_HR_REVISION_FILES,
} from '../gql';
import { useHrAccess } from '../use-hr-access';
import { APPROVAL_REFRESH, ApprovalPage } from './approval-page';

/** The revision's files, to read before deciding. Read-only. */
const RevisionFiles = ({ revisionId }: { revisionId: string }) => {
  const client = useApolloClient();
  const { openFile, preview } = useFilePreview();
  const { data } = useQuery(MOBILE_HR_REVISION_FILES, {
    variables: { ownerId: revisionId },
    fetchPolicy: 'cache-and-network',
  });
  const files = (data?.hrFiles ?? []).filter(file => file != null);

  const open = (file: (typeof files)[number]) =>
    openFile(file, async () => {
      const { data: link } = await client.query({
        query: MOBILE_HR_FILE_DOWNLOAD,
        variables: { _id: file._id ?? '' },
        fetchPolicy: 'network-only',
      });
      return link?.hrFileDownload?.url;
    });

  if (files.length === 0) return null;
  return (
    <section className="purchasing-section">
      <h3 className="purchasing-section-title">Files</h3>
      <List mode="card">
        {files.map(file => (
          <List.Item
            key={file._id}
            arrowIcon
            description={[formatSize(file.size), formatDate(file.createdAt)].filter(Boolean).join(' · ')}
            prefix={
              <span className="list-icon">
                <FileOutline />
              </span>
            }
            onClick={() => open(file)}
          >
            {file.name ?? file.fileName}
          </List.Item>
        ))}
      </List>
      {preview}
    </section>
  );
};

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
          <RevisionFiles revisionId={id} />
        </>
      )}
    </ApprovalPage>
  );
};
