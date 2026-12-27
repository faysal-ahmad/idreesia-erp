import React, { useState } from 'react';
import { Button, Modal } from 'antd';

import type {
  FlowQuestion,
  QuestionAnswers,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import QuestionForm from '../../common/question-form';

interface Props {
  questions: FlowQuestion[];
  onClose: () => void;
}

/** The questions as an agent gets them, to try the flow. Nothing is saved. Mount it only while it is open. */
const PreviewModal = ({ questions, onClose }: Props) => {
  const [answers, setAnswers] = useState<QuestionAnswers>({});

  return (
    <Modal
      title="Preview"
      open
      width={720}
      onCancel={onClose}
      footer={
        <>
          <Button onClick={() => setAnswers({})}>Start Over</Button>
          <Button type="primary" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <QuestionForm questions={questions} answers={answers} onChange={setAnswers} showMissing={false} />
    </Modal>
  );
};

export default PreviewModal;
