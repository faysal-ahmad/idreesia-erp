import React, { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { RobotOutlined } from '@ant-design/icons';
import { Alert, Button } from 'antd';

import type { KarkunDocumentLanguageValue } from 'meteor/idreesia-common/constants/hr/karkun-qms';

import MarkdownText from '../common/markdown/markdown-text';
import { REVIEW_HR_KARKUN_DOCUMENT_CONTENT } from './gql';

interface Props {
  documentId: string;
  /** The language of the text. Suggestions are in English either way. */
  language: KarkunDocumentLanguageValue;
  /** The text to review: the editor's text on a draft, the revision's text otherwise. */
  content: string;
}

/**
 * Review with AI: suggestions for improving the text (unclear steps, missing
 * responsibilities or records, placeholders left...). It changes nothing. Like
 * the drafting chat, the review is not stored.
 */
const KarkunDocumentAiReview = ({ documentId, language, content }: Props) => {
  const [reviewContent, { loading }] = useMutation(REVIEW_HR_KARKUN_DOCUMENT_CONTENT);
  const [review, setReview] = useState<string | null>(null);
  const [reviewedText, setReviewedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const hasText = !!content.trim();

  const handleReview = async () => {
    setError(null);
    const text = content;
    try {
      const result = await reviewContent({ variables: { documentId, content: text, language } });
      const reply = result.data?.reviewHrKarkunDocumentContent;
      if (!reply?.review) return;
      setReview(reply.review);
      setReviewedText(text);
      setWarning(reply.warning ?? null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="karkun-document-ai-review">
      <div className="karkun-document-ai-review-body">
        {review ? (
          <>
            {reviewedText !== content ? (
              <Alert
                type="info"
                showIcon
                className="karkun-document-ai-review-alert"
                message="The text has changed since this review."
              />
            ) : null}
            <MarkdownText text={review} />
          </>
        ) : (
          <div className="karkun-document-ai-chat-welcome">
            <p>
              The AI reads the text and suggests improvements: unclear steps, missing responsibilities or
              records, contradictions, and placeholders still to fill in. It changes nothing.
            </p>
            {!hasText ? <p>There is no text to review yet.</p> : null}
          </div>
        )}
      </div>

      {error ? (
        <Alert type="error" showIcon closable message={error} onClose={() => setError(null)} className="karkun-document-ai-chat-alert" />
      ) : null}
      {warning ? (
        <Alert type="warning" showIcon closable message={warning} onClose={() => setWarning(null)} className="karkun-document-ai-chat-alert" />
      ) : null}

      <div className="karkun-document-ai-chat-input karkun-document-ai-review-footer">
        <span className="karkun-document-ai-chat-muted">{review ? 'Suggestions only. Nothing has been changed.' : ''}</span>
        <Button icon={<RobotOutlined />} type="primary" loading={loading} disabled={!hasText} onClick={handleReview}>
          {review ? 'Review Again' : 'Review'}
        </Button>
      </div>
    </div>
  );
};

export default KarkunDocumentAiReview;
