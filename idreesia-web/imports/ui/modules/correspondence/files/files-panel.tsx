import React, { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { Alert, Button, Popconfirm, Spin, Upload } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { formatDate } from '../conversations/display';
import { CORRESPONDENCE_FILE_LINK, CORRESPONDENCE_FILES, DELETE_CORRESPONDENCE_FILE } from './gql';
import useFileUpload, { FILE_ACCEPT, fileProblem } from './use-file-upload';

interface Props {
  conversationId: string;
  /** Whether files can be added and deleted. */
  canChange: boolean;
  /** Adding and deleting a file are on the timeline. */
  onChanged: () => void;
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(Math.round(bytes / 1024), 1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

/** The files kept with a letter, such as a scan of it. */
const FilesPanel = ({ conversationId, canChange, onChanged }: Props) => {
  const client = useApolloClient();
  const [busy, setBusy] = useState(false);
  const { data, loading, error, refetch } = useQuery(CORRESPONDENCE_FILES, {
    variables: { conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const uploadFile = useFileUpload();
  const [deleteFile] = useMutation(DELETE_CORRESPONDENCE_FILE);
  const files = data?.correspondenceFiles ?? [];

  const change = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await action();
      message.success(done, 2);
      onChanged();
      await refetch();
    } catch (problem) {
      message.error((problem as Error).message, 5);
    } finally {
      setBusy(false);
    }
  };

  const add = (file: File) => {
    const problem = fileProblem(file);
    if (problem) message.error(problem, 5);
    else change(() => uploadFile(conversationId, file), 'File added');
  };

  const open = async (_id: string, inline: boolean) => {
    try {
      const { data: result } = await client.query({
        query: CORRESPONDENCE_FILE_LINK,
        variables: { _id, inline },
        fetchPolicy: 'network-only',
      });
      const url = result?.correspondenceFileLink;
      if (url) window.open(url, '_blank', 'noopener');
    } catch (problem) {
      message.error((problem as Error).message, 5);
    }
  };

  return (
    <section className="correspondence-panel">
      <h4>
        Files
        {canChange ? (
          <Upload
            accept={FILE_ACCEPT}
            showUploadList={false}
            disabled={busy}
            beforeUpload={file => {
              add(file);
              return false;
            }}
          >
            <Button
              type="text"
              size="small"
              icon={<UploadOutlined />}
              title="Add a File"
              aria-label="Add a File"
              loading={busy}
            />
          </Upload>
        ) : null}
      </h4>
      {loading && !data ? <Spin /> : null}
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      {data && !files.length ? <div className="correspondence-meta">No files</div> : null}
      <div className="correspondence-files">
        {files.map(file => (
          <div className="correspondence-file" key={file._id}>
            <div className="correspondence-file-name">
              <Button type="link" title="Open" onClick={() => open(file._id, true)}>
                <span dir="auto">{file.fileName}</span>
              </Button>
              <div className="correspondence-meta">
                {formatSize(file.size)} · {formatDate(file.createdAt)}
              </div>
            </div>
            <Button
              type="text"
              size="small"
              icon={<DownloadOutlined />}
              title="Download"
              aria-label={`Download ${file.fileName}`}
              onClick={() => open(file._id, false)}
            />
            {canChange ? (
              <Popconfirm
                title="Delete this file?"
                okText="Yes"
                cancelText="No"
                onConfirm={() =>
                  change(() => deleteFile({ variables: { _id: file._id } }), 'File deleted')
                }
              >
                <Button
                  type="text"
                  size="small"
                  disabled={busy}
                  icon={<DeleteOutlined />}
                  title="Delete"
                  aria-label={`Delete ${file.fileName}`}
                />
              </Popconfirm>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
};

export default FilesPanel;
