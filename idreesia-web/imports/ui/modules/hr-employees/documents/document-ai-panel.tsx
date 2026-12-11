import React from 'react';
import { Tabs } from 'antd';

import DocumentAiChat from './document-ai-chat';
import DocumentAiReview from './document-ai-review';

interface Props {
  documentId: string;
  /** The text in the editor (or the revision's text when it can't be edited). */
  content: string;
  /** Offer Draft with AI: the revision is a draft the user can edit. */
  canDraft: boolean;
  onApply: (content: string, changeSummary: string | null) => void;
  onBusyChange: (busy: boolean) => void;
}

/**
 * The AI sidebar beside a revision's text: Draft with AI (on a draft the user
 * can edit) and Review with AI. Both tabs stay mounted, so switching between
 * them keeps the conversation and the review.
 */
const DocumentAiPanel = ({ documentId, content, canDraft, onApply, onBusyChange }: Props) => (
  <div className="document-ai-panel">
    <Tabs
      className="document-ai-tabs"
      size="small"
      items={[
        ...(canDraft
          ? [
              {
                key: 'draft',
                label: 'Draft with AI',
                children: (
                  <DocumentAiChat
                    documentId={documentId}
                    content={content}
                    onApply={onApply}
                    onBusyChange={onBusyChange}
                  />
                ),
              },
            ]
          : []),
        {
          key: 'review',
          label: 'Review with AI',
          children: <DocumentAiReview documentId={documentId} content={content} />,
        },
      ]}
    />
  </div>
);

export default DocumentAiPanel;
