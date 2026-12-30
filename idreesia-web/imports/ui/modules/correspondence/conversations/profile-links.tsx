import React, { useState } from 'react';
import { Button, Modal } from 'antd';

import { formatDateTime, MessageText } from './display';
import type { TimelineEntry } from './timeline';

/** Links to the profile questionnaires about one person. Each opens the answers. */
const ProfileLinks = ({ profiles }: { profiles: TimelineEntry[] }) => {
  const [shown, setShown] = useState<TimelineEntry | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  // If one was filled in again, only the latest. Its name is unique.
  const latest = [...new Map(profiles.map(entry => [entry.questionnaireName, entry])).values()];

  return (
    <>
      {latest.map(entry => (
        <div key={entry._id}>
          <Button
            type="link"
            size="small"
            className="correspondence-profile-link"
            onClick={() => {
              setShown(entry);
              setIsOpen(true);
            }}
          >
            <bdi>{entry.questionnaireName}</bdi>
          </Button>
        </div>
      ))}
      <Modal
        title={<bdi>{shown?.questionnaireName}</bdi>}
        open={isOpen}
        footer={null}
        onCancel={() => setIsOpen(false)}
      >
        {shown ? (
          <>
            <p className="correspondence-meta">
              Answered on {formatDateTime(shown.answeredAt ?? shown.createdAt)}
            </p>
            <MessageText text={shown.text ?? ''} />
          </>
        ) : null}
      </Modal>
    </>
  );
};

export default ProfileLinks;
