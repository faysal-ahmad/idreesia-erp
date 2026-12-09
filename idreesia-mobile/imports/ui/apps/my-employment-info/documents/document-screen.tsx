import React, { type ReactNode, useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { Button, Dialog, List, Tag } from 'antd-mobile';
import { FileOutline } from 'antd-mobile-icons';

import { useOnlineStatus } from '../../../hooks';
import { Page, PageEmpty, PageError, PageLoading, showError, showSuccess } from '../../../layout';
import { useParams } from '../../../router';
import { formatDate, formatSize } from '../../../workspaces/meetings/format';
import { DetailFields } from '../detail-fields';
import { acknowledgementMethodLabel, documentCategoryLabel, formatCalendarDate } from '../format';
import {
  MOBILE_MY_ACKNOWLEDGE_HR_DOCUMENT,
  MOBILE_MY_HR_DOCUMENT,
  MOBILE_MY_HR_DOCUMENT_FILE_DOWNLOAD,
} from '../gql';
import { MyEmploymentInfoPaths } from '../paths';
import { useFilePreview } from '../use-file-preview';

/**
 * My Employment Info → My documents → one document: its current revision and
 * files. The employee acknowledges it once they have read it.
 */
export const DocumentScreen = () => {
  const { documentId } = useParams<{ documentId: string }>();
  const client = useApolloClient();
  const online = useOnlineStatus();
  const { openFile, preview } = useFilePreview();
  const [acknowledging, setAcknowledging] = useState(false);
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_HR_DOCUMENT, {
    variables: { documentId },
    fetchPolicy: 'cache-and-network',
  });
  const [acknowledge] = useMutation(MOBILE_MY_ACKNOWLEDGE_HR_DOCUMENT, {
    refetchQueries: ['mobileMyHrDocuments', 'mobileMyHrDocument'],
  });
  const hrDocument = data?.myHrDocument;
  const files = (hrDocument?.files ?? []).filter(file => file != null);

  const open = (file: (typeof files)[number]) =>
    openFile(file, async () => {
      const { data: link } = await client.query({
        query: MOBILE_MY_HR_DOCUMENT_FILE_DOWNLOAD,
        variables: { documentId, fileId: file._id ?? '' },
        fetchPolicy: 'network-only',
      });
      return link?.myHrDocumentFileDownload?.url;
    });

  const confirmAcknowledge = async () => {
    const confirmed = await Dialog.confirm({
      content: 'Confirm that you have read and understood this document.',
      confirmText: 'I have read it',
      cancelText: 'Not yet',
    });
    if (!confirmed) return;
    setAcknowledging(true);
    try {
      await acknowledge({ variables: { documentId } });
      showSuccess('Document acknowledged.');
    } catch (acknowledgeError) {
      showError(acknowledgeError, 'Could not acknowledge the document.');
    } finally {
      setAcknowledging(false);
    }
  };

  const footer =
    hrDocument && !hrDocument.acknowledgedAt ? (
      <Button block color="primary" disabled={!online} loading={acknowledging} onClick={confirmAcknowledge}>
        Acknowledge
      </Button>
    ) : undefined;

  const page = (title: string, children: ReactNode) => (
    <Page backTo={MyEmploymentInfoPaths.documents} footer={footer} title={title}>
      {children}
    </Page>
  );

  if (!data && loading) return page('Document', <PageLoading />);
  if (!data && error) return page('Document', <PageError error={error} onRetry={() => refetch()} />);
  if (!hrDocument) return page('Document', <PageEmpty icon={<FileOutline />} title="Document not found" />);

  return page(
    hrDocument.documentNo || 'Document',
    <>
      <section className="mei-summary mei-summary-compact">
        <Tag color={hrDocument.acknowledgedAt ? 'success' : 'primary'} fill="outline">
          {hrDocument.acknowledgedAt ? 'Acknowledged' : 'To acknowledge'}
        </Tag>
        <h2 className="mei-name">{hrDocument.title}</h2>
        <p className="mei-subtitle">{documentCategoryLabel(hrDocument.category)}</p>
      </section>

      <DetailFields
        fields={[
          { label: 'Document no.', value: hrDocument.documentNo },
          { label: 'Revision', value: hrDocument.revisionNo != null ? String(hrDocument.revisionNo) : null },
          { label: 'Effective from', value: formatCalendarDate(hrDocument.effectiveDate) },
          { label: 'Description', value: hrDocument.description },
          { label: 'Changes', value: hrDocument.changeSummary },
          {
            label: 'Acknowledged',
            value: hrDocument.acknowledgedAt
              ? `${formatDate(hrDocument.acknowledgedAt)}, ${acknowledgementMethodLabel(hrDocument.acknowledgedMethod)}`
              : null,
          },
        ]}
      />

      <List className="mei-list" header="Files" mode="card">
        {files.length === 0 ? (
          <List.Item className="workspaces-empty-item">No files</List.Item>
        ) : (
          files.map(file => (
            <List.Item
              key={file._id}
              arrowIcon
              description={formatSize(file.size)}
              prefix={
                <span className="list-icon">
                  <FileOutline />
                </span>
              }
              onClick={() => open(file)}
            >
              {file.name ?? file.fileName}
            </List.Item>
          ))
        )}
      </List>
      {preview}
    </>
  );
};
