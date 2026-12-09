import React from 'react';
import { useQuery } from '@apollo/client/react';
import { List, PullToRefresh } from 'antd-mobile';
import { FileOutline } from 'antd-mobile-icons';
import { ModulePaths } from 'meteor/idreesia-common/constants';

import { Page, PageEmpty, PageError, PageLoading } from '../../../layout';
import { useHistory } from '../../../router';
import { formatDate } from '../../../workspaces/meetings/format';
import { documentCategoryLabel } from '../format';
import { MOBILE_MY_HR_DOCUMENTS } from '../gql';
import { MyEmploymentInfoPaths } from '../paths';

/**
 * My Employment Info → My documents: the policies, SOPs and other controlled
 * documents that apply to the employee, those still to acknowledge first.
 */
export const DocumentsScreen = () => {
  const history = useHistory();
  const { data, loading, error, refetch } = useQuery(MOBILE_MY_HR_DOCUMENTS, {
    fetchPolicy: 'cache-and-network',
  });
  const documents = (data?.myHrDocuments ?? []).filter(document => document != null);
  const pending = documents.filter(document => !document.acknowledgedAt);
  const acknowledged = documents.filter(document => document.acknowledgedAt);

  const item = (document: (typeof documents)[number]) => (
    <List.Item
      key={document.documentId}
      arrowIcon
      description={[document.documentNo, documentCategoryLabel(document.category), `Revision ${document.revisionNo ?? ''}`]
        .filter(Boolean)
        .join(' · ')}
      extra={document.acknowledgedAt ? formatDate(document.acknowledgedAt) : undefined}
      onClick={() => document.documentId && history.push(MyEmploymentInfoPaths.document(document.documentId))}
    >
      {document.title}
    </List.Item>
  );

  let content;
  if (!data && loading) {
    content = <PageLoading />;
  } else if (!data && error) {
    content = <PageError error={error} onRetry={() => refetch()} />;
  } else if (documents.length === 0) {
    content = (
      <PageEmpty
        description="Policies and other documents that apply to your job appear here."
        icon={<FileOutline />}
        title="No documents"
      />
    );
  } else {
    content = (
      <PullToRefresh onRefresh={() => refetch().then(() => undefined, () => undefined)}>
        {pending.length > 0 && (
          <List className="mei-list" header="To read and acknowledge" mode="card">
            {pending.map(item)}
          </List>
        )}
        {acknowledged.length > 0 && (
          <List className="mei-list" header="Acknowledged" mode="card">
            {acknowledged.map(item)}
          </List>
        )}
      </PullToRefresh>
    );
  }

  return (
    <Page backTo={ModulePaths.myEmploymentInfo} title="My documents">
      {content}
    </Page>
  );
};
