import { useMutation } from '@apollo/client/react';

import {
  ALLOWED_CORRESPONDENCE_FILE_TYPES,
  correspondenceFileProblem,
} from 'meteor/idreesia-common/constants/correspondence';

import {
  ABORT_CORRESPONDENCE_FILE_UPLOAD,
  COMPLETE_CORRESPONDENCE_FILE_UPLOAD,
  CREATE_CORRESPONDENCE_FILE_UPLOAD,
} from './gql';

/** For the browser's file dialog. */
export const FILE_ACCEPT = ALLOWED_CORRESPONDENCE_FILE_TYPES.join(',');

/** Why a picked file can't be added, if it can't. */
export const fileProblem = (file: File) => {
  const problem = correspondenceFileProblem(file.type, file.size);
  return problem ? `${file.name}: ${problem}` : null;
};

/** Adds a file to a conversation. It goes from the browser straight to file storage. */
const useFileUpload = () => {
  const [createUpload] = useMutation(CREATE_CORRESPONDENCE_FILE_UPLOAD);
  const [completeUpload] = useMutation(COMPLETE_CORRESPONDENCE_FILE_UPLOAD);
  const [abortUpload] = useMutation(ABORT_CORRESPONDENCE_FILE_UPLOAD);

  return async (conversationId: string, file: File) => {
    const { data } = await createUpload({
      variables: {
        conversationId,
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
      },
    });
    const ticket = data?.createCorrespondenceFileUpload;
    if (!ticket) throw new Error('The upload could not be started.');
    try {
      const response = await fetch(ticket.url, {
        method: 'PUT',
        headers: { 'Content-Type': ticket.contentType },
        body: file,
      });
      if (!response.ok) throw new Error('The file could not be uploaded.');
      await completeUpload({ variables: { uploadId: ticket.uploadId } });
    } catch (error) {
      await abortUpload({ variables: { uploadId: ticket.uploadId } }).catch(() => undefined);
      throw error;
    }
  };
};

export default useFileUpload;
