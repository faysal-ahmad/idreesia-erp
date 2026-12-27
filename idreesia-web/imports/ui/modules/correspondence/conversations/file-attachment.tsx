import React, { useEffect, useState } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { DownloadOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { Button, Image, Space, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { CORRESPONDENCE_FILE_DOWNLOAD } from './gql';

interface Props {
  file: { _id: string; fileName: string; mimeType: string; size: number };
}

const formatSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * A file of a message: images are shown, audio and video play in place, and
 * anything can be downloaded. Links to files are short-lived, so one is asked
 * for when it is needed.
 */
const FileAttachment = ({ file }: Props) => {
  const client = useApolloClient();
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const isImage = file.mimeType.startsWith('image/');
  const isAudio = file.mimeType.startsWith('audio/');
  const isVideo = file.mimeType.startsWith('video/');

  const getUrl = async (inline: boolean) => {
    const { data } = await client.query({
      query: CORRESPONDENCE_FILE_DOWNLOAD,
      variables: { _id: file._id, inline },
      fetchPolicy: 'no-cache',
    });
    const link = data?.correspondenceFileDownload?.url;
    if (!link) throw new Error('File not found.');
    return link;
  };

  useEffect(() => {
    if (!isImage) return undefined;
    let current = true;
    getUrl(true)
      .then(link => current && setUrl(link))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [file._id]);

  const handlePlay = async () => {
    setLoading(true);
    try {
      setUrl(await getUrl(true));
    } catch (error) {
      message.error((error as Error).message, 5);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      window.open(await getUrl(false), '_blank', 'noopener');
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  let preview: React.ReactNode = null;
  if (isImage && !failed) {
    preview = url ? (
      <Image
        className="correspondence-file-image"
        src={url}
        alt={file.fileName}
        onError={() => setFailed(true)}
      />
    ) : (
      <Spin size="small" />
    );
  } else if (url && isAudio) {
    // eslint-disable-next-line jsx-a11y/media-has-caption
    preview = <audio className="correspondence-file-audio" controls autoPlay src={url} />;
  } else if (url && isVideo) {
    // eslint-disable-next-line jsx-a11y/media-has-caption
    preview = <video className="correspondence-file-video" controls autoPlay src={url} />;
  }

  return (
    <div className="correspondence-file">
      {preview}
      <Space size={8}>
        {(isAudio || isVideo) && !url ? (
          <Button
            size="small"
            icon={<PlayCircleOutlined />}
            loading={loading}
            onClick={handlePlay}
          >
            Play
          </Button>
        ) : null}
        <Button size="small" type="link" icon={<DownloadOutlined />} onClick={handleDownload}>
          {file.fileName} ({formatSize(file.size)})
        </Button>
      </Space>
    </div>
  );
};

export default FileAttachment;
