import React from 'react';
import { Tabs } from 'antd';

import type { KarkunDocumentLanguageValue } from 'meteor/idreesia-common/constants/hr/karkun-qms';

import DocumentAiChat from './document-ai-chat';
import DocumentAiReview from './document-ai-review';

interface Props {
  documentId: string;
  /** The language of the text this panel works on. */
  language: KarkunDocumentLanguageValue;
  /** The text in the editor (or the revision's text when it can't be edited). */
  content: string;
  /** Offer Draft with AI: the revision is a draft the user can edit. */
  canDraft: boolean;
  /** Hidden while the other language is shown; it stays mounted to keep its chat. */
  hidden?: boolean;
  onApply: (content: string, changeSummary: string | null) => void;
  onBusyChange: (busy: boolean) => void;
}

/**
 * The AI sidebar beside a revision's text in one language: Draft with AI (on
 * a draft the user can edit) and Review with AI. Both tabs stay mounted, so
 * switching between them keeps the conversation and the review.
 */
const KarkunDocumentAiPanel = ({
  documentId,
  language,
  content,
  canDraft,
  hidden,
  onApply,
  onBusyChange,
}: Props) => (
  <div className="karkun-document-ai-panel" style={hidden ? { display: 'none' } : undefined}>
    <Tabs
      className="karkun-document-ai-tabs"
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
                    language={language}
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
          children: <DocumentAiReview documentId={documentId} language={language} content={content} />,
        },
      ]}
    />
  </div>
);

export default KarkunDocumentAiPanel;
