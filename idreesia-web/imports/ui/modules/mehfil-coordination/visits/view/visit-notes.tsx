import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { Button, Input, Space, Typography } from 'antd';
import { SaveOutlined } from '@ant-design/icons';

import { Formats } from 'meteor/idreesia-common/constants';
import { VISIT_MAX_NOTES_LENGTH } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';

import { SET_VISIT_LOCATION_NOTES, VISIT_REFETCH_QUERIES } from '../gql';
import { runVisitAction, type VisitLocation } from '../visit-display';

interface Props {
  visitLocation: VisitLocation;
  canEdit: boolean;
  updatedByName?: string;
}

/** What was discussed at a location: editable by managers, read-only for others. */
const VisitNotes = ({ visitLocation, canEdit, updatedByName }: Props) => {
  const savedNotes = visitLocation.notes ?? '';
  const savedAt = visitLocation.notesUpdatedAt ?? null;
  const [text, setText] = useState(savedNotes);
  // The saved notes the text started from, to notice someone else's save.
  const [base, setBase] = useState({ notes: savedNotes, savedAt });
  const [saveNotes, { loading }] = useMutation(SET_VISIT_LOCATION_NOTES, {
    refetchQueries: VISIT_REFETCH_QUERIES,
  });
  const changed = text.trim() !== base.notes;

  // Show notes saved elsewhere, unless there is unsaved text here.
  useEffect(() => {
    if (savedAt !== base.savedAt && !changed) {
      setText(savedNotes);
      setBase({ notes: savedNotes, savedAt });
    }
  }, [savedAt, savedNotes, base.savedAt, changed]);

  const updated = savedAt ? (
    <Typography.Text type="secondary">
      Last updated {dayjs(Number(savedAt)).format(Formats.DATE_TIME_FORMAT)}
      {updatedByName ? ` by ${updatedByName}` : ''}
    </Typography.Text>
  ) : null;

  if (!canEdit) {
    return savedNotes ? (
      <>
        <div className="visit-notes-text">{savedNotes}</div>
        {updated}
      </>
    ) : (
      <Typography.Text type="secondary">No notes have been recorded.</Typography.Text>
    );
  }

  const handleSave = () =>
    runVisitAction(
      saveNotes({
        variables: {
          _id: visitLocation._id,
          notes: text.trim() || null,
          previousUpdatedAt: base.savedAt,
        },
      }).then(result => {
        const saved = result.data?.setMehfilCoordinationVisitLocationNotes;
        setText(saved?.notes ?? '');
        setBase({ notes: saved?.notes ?? '', savedAt: saved?.notesUpdatedAt ?? null });
      }),
      'Notes saved'
    );

  return (
    <>
      <Input.TextArea
        value={text}
        onChange={event => setText(event.target.value)}
        autoSize={{ minRows: 4, maxRows: 24 }}
        maxLength={VISIT_MAX_NOTES_LENGTH}
        placeholder="Record what was discussed and decided"
      />
      <div className="visit-notes-footer">
        {updated ?? <span />}
        <Space size={8}>
          <Button
            disabled={!changed}
            onClick={() => {
              setText(savedNotes);
              setBase({ notes: savedNotes, savedAt });
            }}
          >
            Discard Changes
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            disabled={!changed}
            loading={loading}
            onClick={handleSave}
          >
            Save Notes
          </Button>
        </Space>
      </div>
    </>
  );
};

export default VisitNotes;
