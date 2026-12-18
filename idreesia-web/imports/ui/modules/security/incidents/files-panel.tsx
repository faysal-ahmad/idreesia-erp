import React, { useState } from 'react';
import dayjs from 'dayjs';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { DeleteOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Empty, Popconfirm, Space, Table, Upload, type UploadProps } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  ABORT_SECURITY_FILE_UPLOAD,
  COMPLETE_SECURITY_FILE_UPLOAD,
  CREATE_SECURITY_FILE_UPLOAD,
  DELETE_SECURITY_FILE,
  SECURITY_FILE_DOWNLOAD,
  SECURITY_FILES,
} from './files-gql';

type UploadRequest = Parameters<NonNullable<UploadProps['customRequest']>>[0];

interface Props {
  // incident
  ownerType: string;
  ownerId: string;
  // May the user add files, and delete them?
  canAdd: boolean;
  canDelete: boolean;
  // Queries to refetch after a file is added or removed (e.g. counts).
  refetchQueries?: string[];
}

const formatSize = (bytes?: number | null) => {
  if (bytes == null) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * The files kept against a security record: an incident's photos, clips and statements.
 * They are uploaded straight to the security files folder in object storage.
 */
const SecurityFilesPanel = ({
  ownerType,
  ownerId,
  canAdd,
  canDelete,
  refetchQueries = [],
}: Props) => {
  const client = useApolloClient();
  const [busy, setBusy] = useState(false);
  const { data, loading } = useQuery(SECURITY_FILES, {
    variables: { ownerType, ownerId },
    fetchPolicy: 'cache-and-network',
  });
  const refetch = ['securityFiles', ...refetchQueries];
  const [createUpload] = useMutation(CREATE_SECURITY_FILE_UPLOAD);
  const [completeUpload] = useMutation(COMPLETE_SECURITY_FILE_UPLOAD, { refetchQueries: refetch });
  const [abortUpload] = useMutation(ABORT_SECURITY_FILE_UPLOAD);
  const [deleteFile] = useMutation(DELETE_SECURITY_FILE, { refetchQueries: refetch });

  const files = (data?.securityFiles ?? []).filter(file => file?._id);

  // Three steps: get a URL, PUT the file straight to storage, then complete.
  const handleUpload = async ({ file, onSuccess, onError }: UploadRequest) => {
    const upload = file as File;
    setBusy(true);
    let uploadId: string | undefined;
    try {
      const created = await createUpload({
        variables: {
          ownerType,
          ownerId,
          fileName: upload.name,
          mimeType: upload.type || 'application/octet-stream',
          size: upload.size,
        },
      });
      const ticket = created.data?.createSecurityFileUpload;
      if (!ticket?.uploadId || !ticket.url) throw new Error('Could not start the upload.');
      uploadId = ticket.uploadId;

      const response = await fetch(ticket.url, {
        method: 'PUT',
        headers: { 'Content-Type': ticket.contentType ?? upload.type },
        body: upload,
      });
      if (!response.ok) throw new Error('The file could not be uploaded.');

      await completeUpload({ variables: { uploadId } });
      message.success(`${upload.name} added`, 2);
      onSuccess?.({});
    } catch (error) {
      if (uploadId) await abortUpload({ variables: { uploadId } }).catch(() => undefined);
      message.error((error as Error).message, 5);
      onError?.(error as Error);
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async (id: string) => {
    try {
      const result = await client.query({
        query: SECURITY_FILE_DOWNLOAD,
        variables: { _id: id, inline: false },
        fetchPolicy: 'network-only',
      });
      const url = result.data?.securityFileDownload?.url;
      if (url) window.open(url, '_blank', 'noopener');
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  const handleDelete = (id: string) => {
    deleteFile({ variables: { _id: id } })
      .then(() => message.success('File deleted', 2))
      .catch((error: Error) => message.error(error.message, 5));
  };

  return (
    <>
      {canAdd ? (
        <div style={{ marginBottom: 12 }}>
          <Upload customRequest={handleUpload} showUploadList={false} disabled={busy}>
            <Button icon={<UploadOutlined />} loading={busy}>
              Add a File
            </Button>
          </Upload>
        </div>
      ) : null}
      <Table
        className="list-table"
        rowKey="_id"
        size="small"
        bordered
        tableLayout="fixed"
        loading={loading && !data}
        pagination={false}
        dataSource={files}
        locale={{ emptyText: <Empty description="No files" /> }}
        columns={[
          { title: 'Name', dataIndex: 'name', key: 'name' },
          {
            title: 'Size',
            dataIndex: 'size',
            key: 'size',
            width: 90,
            align: 'right' as const,
            render: formatSize,
          },
          {
            title: 'Added',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: 120,
            render: (value: string) => (value ? dayjs(Number(value)).format('DD MMM YYYY') : ''),
          },
          {
            key: 'action',
            width: 80,
            render: (_t: unknown, record) => (
              <Space size={12} className="list-actions-column">
                <DownloadOutlined
                  className="list-actions-icon"
                  title="Download"
                  onClick={() => handleDownload(record?._id as string)}
                />
                {canDelete ? (
                  <Popconfirm
                    title="Delete this file?"
                    okText="Yes"
                    cancelText="No"
                    onConfirm={() => handleDelete(record?._id as string)}
                  >
                    <DeleteOutlined className="list-actions-icon" title="Delete" />
                  </Popconfirm>
                ) : null}
              </Space>
            ),
          },
        ]}
      />
    </>
  );
};

export default SecurityFilesPanel;
