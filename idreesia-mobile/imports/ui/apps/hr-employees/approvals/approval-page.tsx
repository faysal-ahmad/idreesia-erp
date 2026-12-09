import React, { type ReactNode, useState } from 'react';
import { Button, Dialog } from 'antd-mobile';

import { useOnlineStatus } from '../../../hooks';
import { showError, showSuccess, useNavigateBack } from '../../../layout';
import { DocumentPage } from '../../purchasing/components/document-page';
import { ReasonPopup } from '../../purchasing/components/reason-popup';
import { HrEmployeesPaths } from '../paths';

/** Every approval list and the Home counts, refreshed after a decision. */
export const APPROVAL_REFRESH = [
  'mobileHrPagedLeaveRequests',
  'mobileHrPagedLoans',
  'mobileHrPagedWriteOffs',
  'mobileHrPagedBonusRuns',
  'mobileHrPagedPendingDocumentRevisions',
  'mobileHrPendingDocumentCounts',
];

interface Props {
  title: string;
  notFoundTitle: string;
  found: boolean;
  loading: boolean;
  error?: unknown;
  refetch: () => Promise<unknown>;
  /** Waiting for a decision that this user may make: shows the actions. */
  canDecide: boolean;
  /** e.g. "Approve this leave request?" */
  approveQuestion: string;
  onApprove: () => Promise<unknown>;
  approvedMessage: string;
  /** "Reject" or "Return". */
  declineLabel: string;
  declinePlaceholder: string;
  onDecline: (reason: string) => Promise<unknown>;
  declinedMessage: string;
  children: ReactNode;
}

/**
 * An HR record waiting for approval: its details, with Approve and Reject (or
 * Return, with a reason) pinned below. After a decision it goes back to the
 * approvals list. Decisions need a connection.
 */
export const ApprovalPage = ({
  title,
  notFoundTitle,
  found,
  loading,
  error,
  refetch,
  canDecide,
  approveQuestion,
  onApprove,
  approvedMessage,
  declineLabel,
  declinePlaceholder,
  onDecline,
  declinedMessage,
  children,
}: Props) => {
  const online = useOnlineStatus();
  const goBack = useNavigateBack(HrEmployeesPaths.approvals);
  const [declining, setDeclining] = useState(false);
  const [busy, setBusy] = useState(false);

  const approve = async () => {
    const confirmed = await Dialog.confirm({ content: approveQuestion, confirmText: 'Approve', cancelText: 'Not yet' });
    if (!confirmed) return;
    setBusy(true);
    try {
      await onApprove();
      showSuccess(approvedMessage);
      goBack();
    } catch (failure) {
      showError(failure, 'Could not approve it.');
    } finally {
      setBusy(false);
    }
  };

  const decline = async (reason: string) => {
    try {
      await onDecline(reason);
      setDeclining(false);
      showSuccess(declinedMessage);
      goBack();
    } catch (failure) {
      showError(failure, `Could not ${declineLabel.toLowerCase()} it.`);
    }
  };

  const footer = canDecide ? (
    <div className="purchasing-footer-buttons">
      <Button block color="danger" disabled={!online} fill="outline" onClick={() => setDeclining(true)}>
        {declineLabel}
      </Button>
      <Button block color="primary" disabled={!online} loading={busy} onClick={approve}>
        Approve
      </Button>
    </div>
  ) : undefined;

  return (
    <DocumentPage
      backTo={HrEmployeesPaths.approvals}
      error={error}
      footer={footer}
      found={found}
      loading={loading}
      notFoundTitle={notFoundTitle}
      refetch={refetch}
      title={title}
    >
      {children}
      <ReasonPopup
        confirmText={declineLabel}
        placeholder={declinePlaceholder}
        title={declineLabel}
        visible={declining}
        onClose={() => setDeclining(false)}
        onConfirm={decline}
      />
    </DocumentPage>
  );
};
