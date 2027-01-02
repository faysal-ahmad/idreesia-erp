import React from 'react';
import { type RouteComponentProps } from 'react-router';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { ArrowLeftOutlined, SyncOutlined } from '@ant-design/icons';
import { parse } from 'query-string';
import { Button, Descriptions, Empty, Space, Spin, Tabs } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';

import EditPersonButton from '../common/edit-person-button';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import type { ListState } from '../conversations/list-path';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import { CORRESPONDENCE_PERSON_BY_ID } from './gql';
import PersonConversations from './person-conversations';
import PersonQuestionnaires from './person-questionnaires';
import PersonRelationships from './person-relationships';
import PersonTokens from './person-tokens';

const TABS = ['conversations', 'questionnaires', 'related', 'tokens'];

/** One person: their details, conversations, filled questionnaires, related people and Pegham tokens. */
const PersonPage = ({ match, history, location }: RouteComponentProps<{ personId: string }>) => {
  const { personId } = match.params;
  const listSearch = (location.state as ListState | undefined)?.listSearch ?? '';
  const { canEditPeople } = useCorrespondenceAccess();
  const client = useApolloClient();
  const requestedTab = parse(location.search)['default-active-tab'];
  const tab = TABS.find(key => key === requestedTab) ?? TABS[0];
  const { data, loading, error } = useQuery(CORRESPONDENCE_PERSON_BY_ID, {
    variables: { _id: personId },
    fetchPolicy: 'cache-and-network',
  });
  const person = data?.correspondencePersonById;
  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    SubModuleNames.people,
    person?.name ?? 'Person',
  ]);

  const goToList = () => history.push(`${paths.peoplePath}${listSearch}`);

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!person) {
    return (
      <Empty description={error?.message ?? 'Person not found'}>
        <Button onClick={goToList}>Back to the List</Button>
      </Empty>
    );
  }

  const handleReload = () =>
    client
      .refetchQueries({ include: 'active' })
      .then(() => message.success('Data Reloaded', 2))
      .catch(() => undefined);

  const auto = (text?: string | null) => <span dir="auto">{text}</span>;

  return (
    <>
      <Descriptions
        bordered
        size="small"
        column={{ xs: 1, md: 2 }}
        styles={{ label: { width: '18%' }, content: { width: '32%' } }}
        style={{ marginBottom: 16 }}
        title={
          <Space size={8}>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              title="Back to the list"
              onClick={goToList}
            />
            {auto(person.name)}
          </Space>
        }
        extra={
          <Space size={8}>
            {canEditPeople ? <EditPersonButton person={person}>Edit</EditPersonButton> : null}
            <Button icon={<SyncOutlined />} title="Reload Data" onClick={handleReload} />
          </Space>
        }
        items={[
          {
            key: 'mobileNumber',
            label: 'Mobile Number',
            children: formatMobileNumber(person.mobileNumber),
          },
          { key: 'landlineNumber', label: 'Landline Number', children: person.landlineNumber },
          { key: 'cnicNumber', label: 'CNIC Number', children: person.cnicNumber },
          { key: 'city', label: 'City', children: auto(person.city) },
          { key: 'country', label: 'Country', children: auto(person.country) },
        ]}
      />
      <Tabs
        activeKey={tab}
        onChange={key =>
          history.replace({
            pathname: location.pathname,
            search: `?default-active-tab=${key}`,
            state: location.state,
          })
        }
        destroyOnHidden
        items={[
          {
            key: 'conversations',
            label: 'Conversations',
            children: <PersonConversations personId={personId} listSearch={listSearch} />,
          },
          {
            key: 'questionnaires',
            label: 'Filled Questionnaires',
            children: <PersonQuestionnaires personId={personId} />,
          },
          {
            key: 'related',
            label: 'Related People',
            children: <PersonRelationships person={person} canEdit={canEditPeople} />,
          },
          {
            key: 'tokens',
            label: 'Token History',
            children: <PersonTokens personId={personId} listSearch={listSearch} />,
          },
        ]}
      />
    </>
  );
};

export default PersonPage;
