import { Random } from 'meteor/random';

import { MAX_DISCUSSION_FILE_SIZE } from 'meteor/idreesia-common/constants/discussions';
import {
  DiscussionMessages,
  type DiscussionFile,
} from 'meteor/idreesia-common/server/collections/discussions';
import {
  deleteFiles,
  getFile,
  getFileExtension,
  putFile,
  StorageFolders,
} from 'meteor/idreesia-common/server/file-storage';

import { discussionsError } from './errors';
import { liveMessages, requireMessage, requireWorkspace, type DiscussionActor } from './internal';
import { addMessage } from './messages';

/*
 * Files sent in messages: private objects in storage, served by the caller's
 * own route after its access checks.
 */

const MIME_TYPE = /^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/;
const BINARY = 'application/octet-stream';

const normalizeMimeType = (mimeType: string) => {
  const type = (mimeType ?? '').split(';')[0].trim().toLowerCase();
  return MIME_TYPE.test(type) ? type : BINARY;
};

// The last part of a path some clients send, without control characters.
const normalizeFileName = (fileName: string) => {
  const name = (fileName ?? '')
    .split(/[/\\]/)
    .pop()!
    .replace(/\p{Cc}/gu, '')
    .trim();
  return [...name].slice(0, 200).join('') || 'file';
};

/**
 * Posts a file as the user: a message with just the file, or with `threadId`
 * a reply. Returns the message id.
 */
export const uploadDiscussionFile = async (
  workspaceId: string,
  actor: DiscussionActor,
  file: { buffer: Buffer; fileName: string; mimeType: string },
  threadId?: string | null
): Promise<string> => {
  if (file.buffer.length > MAX_DISCUSSION_FILE_SIZE) {
    throw discussionsError('PAYLOAD_TOO_LARGE', 'Files can be at most 25 MB.');
  }
  // Checked before storing anything; addMessage checks again.
  await requireWorkspace(workspaceId);
  if (threadId) await requireMessage(workspaceId, threadId);

  const fileId = Random.id();
  const fileName = normalizeFileName(file.fileName);
  const mimeType = normalizeMimeType(file.mimeType);
  const fileKey = `${StorageFolders.DiscussionFiles}/${workspaceId}/${fileId}.${getFileExtension(fileName, mimeType)}`;
  await putFile(fileKey, file.buffer, mimeType);
  try {
    return await addMessage(workspaceId, actor, {
      files: [{ _id: fileId, fileName, mimeType, size: file.buffer.length, fileKey }],
      threadId,
    });
  } catch (error) {
    await deleteFiles([fileKey]).catch(() => undefined);
    throw error;
  }
};

// Types a browser can show without running anything in them.
const canShowInBrowser = (mimeType: string) =>
  (/^(image|audio|video)\//.test(mimeType) && !mimeType.includes('xml')) ||
  mimeType === 'application/pdf' ||
  mimeType === 'text/plain';

// Types that can run scripts when a browser opens them.
const canRunScripts = (mimeType: string) =>
  /html|xml|javascript|ecmascript/.test(mimeType);

export interface DiscussionFileContent {
  body: Buffer;
  fileName: string;
  /** What to serve it as. Not its own type when that could run scripts. */
  contentType: string;
  /** Whether it may open in the browser rather than be downloaded. */
  inline: boolean;
}

/** A file sent in a message of this workspace that hasn't been deleted. */
export const getDiscussionFile = async (
  workspaceId: string,
  fileId: string
): Promise<DiscussionFileContent> => {
  await requireWorkspace(workspaceId);
  const message = await DiscussionMessages.findOneAsync({
    ...liveMessages(workspaceId),
    'attachments._id': fileId,
  });
  const file: DiscussionFile | undefined = message?.attachments?.find(
    ({ _id }) => _id === fileId
  );
  if (!file) throw discussionsError('NOT_FOUND', 'File not found.');

  const { body } = await getFile(file.fileKey);
  return {
    body,
    fileName: file.fileName,
    contentType: canRunScripts(file.mimeType) ? BINARY : file.mimeType,
    inline: canShowInBrowser(file.mimeType),
  };
};
