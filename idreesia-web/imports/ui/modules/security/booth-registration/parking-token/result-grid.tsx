import React from 'react';
import { Spin } from 'antd';
import { ExclamationCircleTwoTone } from '@ant-design/icons';

import VisitorCard, { type CardPerson } from './visitor-card';

const NoRecordFoundColor = 'orange';

interface Props {
  people: CardPerson[];
  loading?: boolean;
  // Wording differs by search - a CNIC that matched nothing is a different message from a photo
  // that matched nobody - so the containers supply it.
  emptyMessage: string;
}

// Shared by both searches on this page: the CNIC lookup renders zero or one card here, face
// search renders up to five already ordered best-first.
const ResultGrid = ({ people, loading = false, emptyMessage }: Props) => {
  if (loading) return <Spin size="large" />;

  if (people.length === 0) {
    return (
      <div className="visitor-result-empty">
        <ExclamationCircleTwoTone
          className="visitor-result-empty-icon"
          twoToneColor={NoRecordFoundColor}
        />
        <div className="visitor-result-empty-text">{emptyMessage}</div>
      </div>
    );
  }

  return (
    // Fixed-width tiles that wrap into as many columns as the results area has room for.
    <div className="visitor-result-tiles">
      {people.map(person => (
        <div key={person._id} className="visitor-result-tile">
          <VisitorCard person={person} />
        </div>
      ))}
    </div>
  );
};

export default ResultGrid;
