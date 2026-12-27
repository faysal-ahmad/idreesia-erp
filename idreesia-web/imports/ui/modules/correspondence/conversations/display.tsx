import React from 'react';
import dayjs from 'dayjs';
import { Space, Tag } from 'antd';

import {
  ConversationStatus,
  ConversationStatusNames,
  type ConversationStatusValue,
} from 'meteor/idreesia-common/constants/correspondence';

const toDate = (value?: string | null) => (value ? dayjs(Number(value)) : null);

export const formatDateTime = (value?: string | null) =>
  toDate(value)?.format('DD MMM YYYY h:mm A') ?? '';
export const formatDate = (value?: string | null) => toDate(value)?.format('DD MMM YYYY') ?? '';
export const formatTime = (value?: string | null) => toDate(value)?.format('h:mm A') ?? '';

export const ConversationStatusTag = ({ value }: { value: string }) => (
  <Tag color={value === ConversationStatus.ACTIVE ? 'green' : undefined}>
    {ConversationStatusNames[value as ConversationStatusValue] ?? value}
  </Tag>
);

export const CategoryTags = ({
  categories,
}: {
  categories: Array<{ _id: string; name: string }>;
}) => (
  <Space size={[4, 4]} wrap>
    {categories.map(category => (
      <Tag key={category._id} color="blue">
        {category.name}
      </Tag>
    ))}
  </Space>
);

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** For text that may be Urdu: adds the Nastaliq font when it is. Use with dir="auto". */
export const scriptClass = (text?: string | null) =>
  text && ARABIC_SCRIPT.test(text) ? 'correspondence-urdu' : '';

/** Text as it was typed. Each line gets the direction and font of its own language. */
export const PlainText = ({ text, className = '' }: { text: string; className?: string }) => (
  <div className={`correspondence-text ${className}`}>
    {text.split('\n').map((line, index) => (
      // Lines are never reordered, so the index is a stable key.
      <div key={index} dir="auto" className={scriptClass(line)}>
        {line || <br />}
      </div>
    ))}
  </div>
);
