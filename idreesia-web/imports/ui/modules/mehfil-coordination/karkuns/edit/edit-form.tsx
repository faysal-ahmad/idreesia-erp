import React from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { Empty, Spin } from 'antd';

import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import GeneralInfo from './general-info';
import { KARKUN_BY_ID } from '../gql';

type Props = RouteComponentProps<{ karkunId: string }>;

const EditForm = ({ match, history }: Props) => {
  const karkunId = match.params.karkunId;

  const { data, loading } = useQuery(KARKUN_BY_ID, {
    variables: { _id: karkunId },
  });

  const karkun = data?.mehfilCoordinationKarkunById;
  const karkunName = karkun?.sharedData?.name?.trim();

  useDynamicBreadcrumbs(['Mehfil Coordination', 'Karkuns', karkunName || 'Edit']);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!karkun) {
    return (
      <Empty description="Karkun not found" style={{ padding: '80px 0' }} />
    );
  }

  return <GeneralInfo history={history} karkunId={karkunId} karkun={karkun} />;
};

export default EditForm;
