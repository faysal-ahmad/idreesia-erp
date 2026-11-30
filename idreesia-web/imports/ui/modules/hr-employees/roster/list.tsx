import React from 'react';
import { type History } from 'history';

import RosterPage from './roster-page';

interface Props {
  history: History;
  location: { pathname: string; search: string };
}

const RosterList = (props: Props) => <RosterPage {...props} />;

export default RosterList;
