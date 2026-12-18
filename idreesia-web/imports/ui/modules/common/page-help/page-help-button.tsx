import React, { useState } from 'react';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { Button, Popover } from 'antd';

import { usePageHelpContent } from './page-help-context';

/** The layout's Help button; shown only when the page has registered help. */
const PageHelpButton = () => {
  const content = usePageHelpContent();
  const [open, setOpen] = useState(false);

  if (!content) return null;

  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={setOpen}
      content={<div className="page-help-panel">{content}</div>}
    >
      <Button type="primary" className="page-help-button" icon={<QuestionCircleOutlined />}>
        Help
      </Button>
    </Popover>
  );
};

export default PageHelpButton;
