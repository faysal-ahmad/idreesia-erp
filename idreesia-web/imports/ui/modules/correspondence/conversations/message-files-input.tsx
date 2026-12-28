import React from 'react';
import { LoadingOutlined, PaperClipOutlined } from '@ant-design/icons';
import { Button, Space, Tag, Upload } from 'antd';

import { ALLOWED_CORRESPONDENCE_FILE_TYPES } from 'meteor/idreesia-common/constants/correspondence';

import type { MessageFiles } from './use-message-files';

/** Picks the files of a new message or response and shows the ones picked. */
const MessageFilesInput = ({ messageFiles }: { messageFiles: MessageFiles }) => (
  <Space size={[8, 8]} wrap>
    <Upload
      multiple
      showUploadList={false}
      accept={ALLOWED_CORRESPONDENCE_FILE_TYPES.join(',')}
      beforeUpload={file => {
        messageFiles.add(file, file.uid);
        return false;
      }}
    >
      <Button icon={<PaperClipOutlined />}>Add Files</Button>
    </Upload>
    {messageFiles.files.map(file => (
      <Tag
        key={file.key}
        icon={file.uploadId ? undefined : <LoadingOutlined />}
        closable={!!file.uploadId}
        onClose={event => {
          event.preventDefault();
          messageFiles.remove(file.key);
        }}
      >
        {file.name}
      </Tag>
    ))}
  </Space>
);

export default MessageFilesInput;
