import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Alert } from 'antd';

import { SecurityRestrictionType } from 'meteor/idreesia-common/constants/security';

import { default as paths } from '../submodule-paths';
import { CHECK_SECURITY_RESTRICTIONS } from './gql';
import {
  formatRestrictionDate,
  restrictionMatchName,
  restrictionPersonName,
  restrictionScopeName,
  useSecurityRestrictionAccess,
} from './restriction-display';

interface Props {
  /** The person on record being registered or issued a card. */
  personId?: string | null;
  cnicNumber?: string | null;
  phoneNumbers?: Array<string | null | undefined>;
  className?: string;
  style?: React.CSSProperties;
}

// A CNIC or phone that is still being typed is not worth checking yet.
const usable = (value: string | null | undefined, digits: number) =>
  (value ?? '').replace(/\D/g, '').length >= digits ? (value as string) : null;

/**
 * Warns when the person is on the ban / watch list: red when banned, amber
 * when watched. It only warns; whoever is at the booth decides, and a card
 * issued anyway is recorded against the entry.
 */
const SecurityRestrictionAlerts = ({
  personId,
  cnicNumber,
  phoneNumbers = [],
  className,
  style,
}: Props) => {
  const { canView } = useSecurityRestrictionAccess();
  const cnic = usable(cnicNumber, 13);
  const phones = phoneNumbers
    .map(phone => usable(phone, 10))
    .filter((phone): phone is string => !!phone);
  const { data } = useQuery(CHECK_SECURITY_RESTRICTIONS, {
    variables: { personId: personId || null, cnicNumber: cnic, phoneNumbers: phones },
    skip: !personId && !cnic && phones.length === 0,
    fetchPolicy: 'cache-and-network',
  });
  const matches = (data?.checkSecurityRestrictions ?? []).filter(match => match?._id);
  if (!matches.length) return null;

  return (
    <>
      {matches.map(match => {
        const isBanned = match?.type === SecurityRestrictionType.BANNED;
        const name = restrictionPersonName(match ?? {});
        const details = [
          restrictionScopeName(match?.scope),
          match?.effectiveTo ? `until ${formatRestrictionDate(match.effectiveTo)}` : 'until lifted',
          restrictionMatchName(match?.matchedBy),
        ].join(' · ');
        return (
          <Alert
            key={match?._id as string}
            type={isBanned ? 'error' : 'warning'}
            showIcon
            className={className}
            style={style}
            message={`${isBanned ? 'Banned' : 'On the watch list'}${name ? `: ${name}` : ''}`}
            description={
              <>
                <div style={{ whiteSpace: 'pre-wrap' }}>{match?.reason}</div>
                <div style={{ fontSize: 12, opacity: 0.75 }}>
                  {details}
                  {canView ? (
                    <>
                      {' · '}
                      <Link to={paths.restrictionPath(match?._id as string)}>View entry</Link>
                    </>
                  ) : null}
                </div>
                {isBanned ? (
                  <div style={{ fontSize: 12, marginTop: 4 }}>
                    Any card issued to this person is recorded against the entry.
                  </div>
                ) : null}
              </>
            }
          />
        );
      })}
    </>
  );
};

export default SecurityRestrictionAlerts;
