import React from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { UserOutlined } from '@ant-design/icons';
import { Avatar, Spin, Tag } from 'antd';

import type {
  HrKarkunAiKarkunCardQuery,
  HrKarkunAiKarkunCardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

import { HrKarkunsSubModulePaths as paths } from '/imports/ui/modules/hr-karkuns';

const HR_KARKUN_AI_KARKUN_CARD: TypedDocumentNode<HrKarkunAiKarkunCardQuery, HrKarkunAiKarkunCardQueryVariables> = gql`
  query hrKarkunAiKarkunCard($_id: String!) {
    hrKarkunById(_id: $_id) {
      _id
      sharedData {
        name
        parentName
        ehadDate
        imageUrl
      }
      karkunData {
        mehfilLocation {
          _id
          name
        }
        teams {
          _id
          name
        }
      }
    }
  }
`;

/** Dates come as epoch milliseconds or ISO text. */
const formatDate = (value: string | null | undefined) => {
  if (!value) return null;
  const date = /^\d+$/.test(value) ? dayjs(Number(value)) : dayjs(value);
  return date.isValid() ? date.format('DD MMM YYYY') : null;
};

/**
 * One karkun, loaded through the normal karkun query under the user's own
 * permissions: photo, name, father's name, mehfil, teams and ehad date, with a
 * link to their page.
 */
const KarkunCard = ({ personId }: { personId: string }) => {
  const { data, loading } = useQuery(HR_KARKUN_AI_KARKUN_CARD, { variables: { _id: personId } });
  const karkun = data?.hrKarkunById;

  if (loading) {
    return (
      <div className="karkun-ai-card">
        <Spin size="small" />
      </div>
    );
  }
  if (!karkun) {
    return <div className="karkun-ai-card karkun-ai-chat-muted">This karkun could not be loaded.</div>;
  }

  const { sharedData, karkunData } = karkun;
  const ehadDate = formatDate(sharedData?.ehadDate);
  const teams = (karkunData?.teams ?? []).filter(Boolean);
  return (
    <div className="karkun-ai-card">
      <Avatar
        shape="square"
        size={96}
        src={sharedData?.imageUrl || undefined}
        icon={sharedData?.imageUrl ? undefined : <UserOutlined />}
      />
      <div className="karkun-ai-card-body">
        <Link className="karkun-ai-card-name" to={paths.karkunsEditFormPath(karkun._id!)}>
          {sharedData?.name}
        </Link>
        {sharedData?.parentName ? <div className="karkun-ai-chat-muted">{sharedData.parentName}</div> : null}
        {karkunData?.mehfilLocation?.name ? <div>{karkunData.mehfilLocation.name}</div> : null}
        <div className="karkun-ai-card-meta">
          {teams.length ? teams.map(team => <Tag key={team!._id!}>{team!.name}</Tag>) : <span className="karkun-ai-chat-muted">No team</span>}
        </div>
        {ehadDate ? <div className="karkun-ai-chat-muted">Ehad {ehadDate}</div> : null}
        {sharedData?.imageUrl ? null : <div className="karkun-ai-chat-muted">No photo</div>}
      </div>
    </div>
  );
};

/** Karkun cards the assistant chose to show below its answer. */
const KarkunCards = ({ personIds, title }: { personIds: string[]; title?: string | null }) => (
  <div className="karkun-ai-result">
    {title ? (
      <div className="karkun-ai-result-head">
        <span className="karkun-ai-result-title">{title}</span>
      </div>
    ) : null}
    <div className="karkun-ai-cards">
      {personIds.map(personId => (
        <KarkunCard key={personId} personId={personId} />
      ))}
    </div>
  </div>
);

export default KarkunCards;
