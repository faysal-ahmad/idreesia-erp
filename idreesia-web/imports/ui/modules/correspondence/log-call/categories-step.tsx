import React from 'react';
import { useQuery } from '@apollo/client/react';
import { Alert, Button, Form, Select, Space } from 'antd';

import { MAX_CONVERSATION_CATEGORIES } from 'meteor/idreesia-common/constants/correspondence';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';

interface Props {
  categoryIds: string[];
  onChange: (categoryIds: string[]) => void;
  onBack?: () => void;
  onNext: () => void;
}

/** What the call is about: one or more issue categories, for one conversation. */
const CategoriesStep = ({ categoryIds, onChange, onBack, onNext }: Props) => {
  const { data, loading, error } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Form layout="vertical" style={{ width: '100%' }}>
        <Form.Item label="What the call is about" style={{ marginBottom: 0 }}>
          <Select
            aria-label="Issue Categories"
            mode="multiple"
            optionFilterProp="label"
            placeholder="Issue categories"
            loading={loading && !data}
            maxCount={MAX_CONVERSATION_CATEGORIES}
            value={categoryIds}
            onChange={onChange}
            options={(data?.correspondenceIssueCategories ?? [])
              .filter(category => category.isActive)
              .map(category => ({ value: category._id, label: category.name }))}
          />
        </Form.Item>
      </Form>
      <div className="correspondence-step-actions">
        <Space>
          {onBack ? <Button onClick={onBack}>Back</Button> : null}
          <Button type="primary" disabled={!categoryIds.length} onClick={onNext}>
            Next
          </Button>
        </Space>
      </div>
    </Space>
  );
};

export default CategoriesStep;
