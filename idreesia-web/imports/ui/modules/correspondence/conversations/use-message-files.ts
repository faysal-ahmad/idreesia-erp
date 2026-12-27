import { useState } from 'react';
import { useMutation } from '@apollo/client/react';

import { MAX_FILES_PER_MESSAGE } from 'meteor/idreesia-common/constants/correspondence';
import { message } from '/imports/ui/antd-feedback';

import {
  COMPLETE_CORRESPONDENCE_FILE_UPLOAD,
  CREATE_CORRESPONDENCE_FILE_UPLOAD,
  DISCARD_CORRESPONDENCE_FILE_UPLOAD,
} from './gql';

export interface MessageFile {
  key: string;
  name: string;
  /** Set once the file is stored and can be sent. */
  uploadId?: string;
}

/**
 * The files being added to a message that isn't saved yet. Each is uploaded
 * as soon as it is picked; saving the message then attaches them.
 */
const useMessageFiles = (inboxId: string) => {
  const [files, setFiles] = useState<MessageFile[]>([]);
  const [createUpload] = useMutation(CREATE_CORRESPONDENCE_FILE_UPLOAD);
  const [completeUpload] = useMutation(COMPLETE_CORRESPONDENCE_FILE_UPLOAD);
  const [discardUpload] = useMutation(DISCARD_CORRESPONDENCE_FILE_UPLOAD);

  // A file that couldn't be discarded is cleaned up by the server later.
  const discard = (uploadId: string) =>
    discardUpload({ variables: { uploadId } }).catch(() => undefined);

  // Three steps: get a URL, PUT the file straight to storage, then complete.
  const add = async (file: File, key: string) => {
    if (files.length >= MAX_FILES_PER_MESSAGE) {
      message.error(`A message can have at most ${MAX_FILES_PER_MESSAGE} files.`, 5);
      return;
    }
    setFiles(prev => [...prev, { key, name: file.name }]);
    let uploadId: string | undefined;
    try {
      const created = await createUpload({
        variables: {
          inboxId,
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
        },
      });
      const ticket = created.data?.createCorrespondenceFileUpload;
      if (!ticket) throw new Error('Could not start the upload.');
      uploadId = ticket.uploadId;

      const response = await fetch(ticket.url, {
        method: 'PUT',
        headers: { 'Content-Type': ticket.contentType },
        body: file,
      });
      if (!response.ok) throw new Error(`${file.name} could not be uploaded.`);
      await completeUpload({ variables: { uploadId } });
      setFiles(prev => prev.map(item => (item.key === key ? { ...item, uploadId } : item)));
    } catch (error) {
      if (uploadId) discard(uploadId);
      setFiles(prev => prev.filter(item => item.key !== key));
      message.error((error as Error).message, 5);
    }
  };

  const remove = (key: string) => {
    const file = files.find(item => item.key === key);
    setFiles(prev => prev.filter(item => item.key !== key));
    if (file?.uploadId) discard(file.uploadId);
  };

  return {
    files,
    fileIds: files.flatMap(file => (file.uploadId ? [file.uploadId] : [])),
    uploading: files.some(file => !file.uploadId),
    add,
    remove,
    /** Forgets the files after the message with them was saved. */
    reset: () => setFiles([]),
    /** Removes the files because the message won't be saved. */
    discardAll: () => {
      files.forEach(file => file.uploadId && discard(file.uploadId));
      setFiles([]);
    },
  };
};

export type MessageFiles = ReturnType<typeof useMessageFiles>;

export default useMessageFiles;
