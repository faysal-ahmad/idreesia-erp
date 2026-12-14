import React, { useContext, useState } from 'react';
import { Card, Tag } from 'antd';
import { UserOutlined } from '@ant-design/icons';

import IssuedTokenList from './issued-token-list';
import SelectVisitorContext from './select-visitor-context';

export interface CardPerson {
  _id?: string | null;
  // Only set for photo-search results - the CNIC lookup has no notion of a match score.
  score?: number | null;
  isKarkun?: boolean | null;
  isEmployee?: boolean | null;
  sharedData?: {
    name?: string | null;
    parentName?: string | null;
    cnicNumber?: string | null;
    contactNumber1?: string | null;
    contactNumber2?: string | null;
    imageUrl?: string | null;
  } | null;
  visitorData?: {
    city?: string | null;
    country?: string | null;
  } | null;
}

interface Props {
  person: CardPerson;
}

const VisitorCard = ({ person }: Props) => {
  const selectVisitor = useContext(SelectVisitorContext);
  const { _id, score, isKarkun, isEmployee, sharedData, visitorData } = person;
  const { name, parentName, cnicNumber, contactNumber1, contactNumber2, imageUrl } =
    sharedData ?? {};
  const { city, country } = visitorData ?? {};

  // Either half can be missing, so join rather than assuming a "City, Country" pair.
  const location = [city, country].filter(Boolean).join(', ');

  // The full image rather than imageThumbnailUrl: thumbnails are a 160x160 centre crop, and this
  // card exists so the operator can match a face against the person standing in front of them.
  const url = imageUrl;
  // A photo that fails to load falls back to the placeholder instead of the browser's
  // broken-image box.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Card
      hoverable
      // Opens this person in the editor, in place of the results.
      onClick={() => selectVisitor(person)}
      className="visitor-result-card"
      cover={
        <div className="visitor-result-card-cover">
          {/* Empty alt: the name is printed right below, so the photo adds no text of its own. */}
          {url && !imageFailed ? (
            <img src={url} alt="" onError={() => setImageFailed(true)} />
          ) : (
            <div className="visitor-result-card-no-image">
              <UserOutlined />
            </div>
          )}
          {score != null ? (
            <div className="visitor-result-card-match-banner">
              {Math.round(score * 100)}% match
            </div>
          ) : null}
        </div>
      }
    >
      <div className="visitor-result-card-body">
        <div className="visitor-result-card-info">
          <div className="visitor-result-card-name">{name}</div>
          <div className="visitor-result-card-field">{cnicNumber}</div>
          {parentName ? (
            <div className="visitor-result-card-field">S/O {parentName}</div>
          ) : null}
          {/* One per line - two numbers side by side overflow the card at narrow widths. */}
          {contactNumber1 ? (
            <div className="visitor-result-card-field">{contactNumber1}</div>
          ) : null}
          {contactNumber2 ? (
            <div className="visitor-result-card-field">{contactNumber2}</div>
          ) : null}
          {location ? <div className="visitor-result-card-field">{location}</div> : null}
          <IssuedTokenList visitorId={_id} />
        </div>
        {isKarkun || isEmployee ? (
          <div className="visitor-result-card-roles">
            {isKarkun ? <Tag color="green">Karkun</Tag> : null}
            {isEmployee ? <Tag color="blue">Employee</Tag> : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
};

export default VisitorCard;
