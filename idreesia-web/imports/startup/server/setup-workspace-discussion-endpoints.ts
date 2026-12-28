import cors from 'cors';
import express from 'express';
import multer from 'multer';
import type { NextFunction, Request, Response } from 'express';

import { MAX_DISCUSSION_FILE_SIZE } from 'meteor/idreesia-common/constants/discussions';
import {
  getDiscussionFile,
  uploadDiscussionFile,
} from 'meteor/idreesia-common/server/business-logic/discussions';

import { sendError } from './rest-errors';
import {
  requireCommitteeDiscussion,
  requireLogin,
  type RequestWithDiscussion,
} from './rest-guards';

/**
 * File routes for committee discussions in the Workspaces module. Files are
 * private; clients send and fetch them here with the Meteor login token in the
 * Authorization header.
 *
 * Like the GraphQL resolvers, these routes only check access (the
 * committee role + Discussions enabled); the discussions business logic does
 * the rest.
 */

// File ids are alphanumeric.
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

const SOURCE = 'workspace-discussion-files';

const sendFile = Meteor.bindEnvironment(
  async (req: Request, res: Response) => {
    const fileId = String(req.params.fileId ?? '');
    if (!ID_PATTERN.test(fileId)) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }

    try {
      const file = await getDiscussionFile(
        (req as RequestWithDiscussion).discussionsWorkspaceId,
        fileId
      );
      res.setHeader('Content-Type', file.contentType);
      // The type above is final: a browser must not guess another one.
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, max-age=86400');
      // Never reuse a cached copy for someone else on the same browser.
      res.vary('Authorization');
      res.setHeader(
        'Content-Disposition',
        `${file.inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.fileName)}`
      );
      res.end(file.body);
    } catch (error) {
      sendError(req, res, error, SOURCE);
    }
  }
);

const upload = multer({
  storage: multer.memoryStorage(),
  // File names can be in Urdu.
  defParamCharset: 'utf8',
  limits: { fileSize: MAX_DISCUSSION_FILE_SIZE, files: 1 },
});

const receiveFile = (req: Request, res: Response, next: NextFunction) => {
  upload.single('file')(req, res, error => {
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: 'Files can be at most 25 MB.' });
      return;
    }
    if (error) {
      res.status(400).json({ error: 'Could not read the uploaded file.' });
      return;
    }
    next();
  });
};

const uploadFile = Meteor.bindEnvironment(
  async (req: Request, res: Response) => {
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) {
      res.status(400).json({ error: 'No file was uploaded.' });
      return;
    }

    try {
      // Optional: posts the file as a reply in that thread.
      const threadId =
        typeof req.body?.threadId === 'string' && req.body.threadId
          ? req.body.threadId
          : null;
      await uploadDiscussionFile(
        (req as RequestWithDiscussion).discussionsWorkspaceId,
        (req as RequestWithDiscussion).user,
        {
          buffer: file.buffer,
          fileName: file.originalname,
          mimeType: file.mimetype || 'application/octet-stream',
        },
        threadId
      );
      res.json({ success: true });
    } catch (error) {
      sendError(req, res, error, SOURCE);
    }
  }
);

export const createWorkspaceDiscussionRouter = () => {
  const router = express.Router();
  // The mobile app calls these from its own origin (like /graphql). Before
  // authenticate, so CORS preflights (which carry no token) get through.
  router.use(cors());
  router.use(requireLogin);
  // fileName is only there for people reading the URL; the id finds the file.
  router.get(
    '/committees/:committeeId/discussions/files/:fileId/:fileName',
    requireCommitteeDiscussion('read'),
    sendFile
  );
  router.post(
    '/committees/:committeeId/discussions/files',
    requireCommitteeDiscussion('write'),
    receiveFile,
    uploadFile
  );
  return router;
};
