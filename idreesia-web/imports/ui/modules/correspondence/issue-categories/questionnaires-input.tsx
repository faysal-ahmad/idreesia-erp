import React from 'react';
import { useQuery } from '@apollo/client/react';
import { ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button, Select, Space, Tag } from 'antd';

import {
  MAX_CATEGORY_QUESTIONNAIRES,
  QuestionnaireType,
} from 'meteor/idreesia-common/constants/correspondence';

import { CORRESPONDENCE_QUESTIONNAIRES } from '../questionnaires/gql';

interface Props {
  /** Given by Form.Item: the questionnaire ids, in the order they are asked. */
  value?: string[];
  onChange?: (value: string[]) => void;
}

/** Picks issue questionnaires and puts them in order. */
const QuestionnairesInput = ({ value = [], onChange }: Props) => {
  const { data, loading } = useQuery(CORRESPONDENCE_QUESTIONNAIRES, {
    fetchPolicy: 'cache-and-network',
  });
  const questionnaires = data?.correspondenceQuestionnaires ?? [];

  const swap = (index: number, other: number) => {
    const next = [...value];
    [next[index], next[other]] = [next[other], next[index]];
    onChange?.(next);
  };

  return (
    <Space orientation="vertical" size={8} style={{ width: '100%' }}>
      {value.map((_id, index) => {
        const questionnaire = questionnaires.find(item => item._id === _id);
        const name = questionnaire?.name ?? '';
        return (
          <div key={_id} className="correspondence-questionnaire-row">
            <span className="correspondence-questionnaire-name">
              {index + 1}. <bdi>{name}</bdi>{' '}
              {questionnaire && !questionnaire.isActive ? <Tag>Inactive</Tag> : null}
            </span>
            <Space.Compact>
              <Button
                icon={<ArrowUpOutlined />}
                title={`Move ${name} up`}
                disabled={index === 0 || undefined}
                onClick={() => swap(index, index - 1)}
              />
              <Button
                icon={<ArrowDownOutlined />}
                title={`Move ${name} down`}
                disabled={index === value.length - 1 || undefined}
                onClick={() => swap(index, index + 1)}
              />
              <Button
                icon={<DeleteOutlined />}
                title={`Remove ${name}`}
                onClick={() => onChange?.(value.filter(item => item !== _id))}
              />
            </Space.Compact>
          </div>
        );
      })}
      {value.length < MAX_CATEGORY_QUESTIONNAIRES ? (
        <Select
          aria-label="Add a questionnaire"
          placeholder="Add a questionnaire"
          showSearch
          optionFilterProp="label"
          loading={loading}
          style={{ width: '100%' }}
          // Always empty: what is picked goes in the list above.
          value={null}
          onChange={(_id: string | null) => {
            if (_id) onChange?.([...value, _id]);
          }}
          options={questionnaires
            .filter(item => item.type === QuestionnaireType.ISSUE && !value.includes(item._id))
            .map(item => ({
              value: item._id,
              label: item.isActive ? item.name : `${item.name} (inactive)`,
            }))}
        />
      ) : null}
    </Space>
  );
};

export default QuestionnairesInput;
