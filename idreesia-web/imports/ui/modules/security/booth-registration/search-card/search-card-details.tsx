import React, { type ReactNode } from 'react';
import dayjs from 'dayjs';

import { Formats } from 'meteor/idreesia-common/constants';

// The right-hand column of a found card: one labelled row per fact, with a dash for one that
// wasn't recorded.
export interface DetailRow {
  label: string;
  value: ReactNode;
}

interface Props {
  rows: DetailRow[];
}

const SearchCardDetails = ({ rows }: Props) => (
  <dl className="search-card-details">
    {rows.map(({ label, value }) => (
      <div key={label} className="search-card-details-row">
        <dt>{label}</dt>
        <dd>{value || '-'}</dd>
      </div>
    ))}
  </dl>
);

export default SearchCardDetails;

/** A date and time, with who did it under them when known. */
export const when = (date?: string | null, by?: string | null): ReactNode => {
  if (!date) return null;
  const at = dayjs(Number(date));
  return (
    <>
      <div>
        {at.format(Formats.DATE_FORMAT)} {at.format('hh:mm a')}
      </div>
      {by ? <div className="search-card-details-by">by {by}</div> : null}
    </>
  );
};
