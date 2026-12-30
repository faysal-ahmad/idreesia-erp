import React, { type ReactNode } from 'react';

import { formatMobileNumber } from 'meteor/idreesia-common/utilities/mobile-number';

import EditPersonButton from '../common/edit-person-button';
import type { PersonFormValues } from '../common/person-form';

export type Person = PersonFormValues & { _id: string };

interface Props {
  person: Person;
  canEdit: boolean;
  title?: string;
  /** Below the name, e.g. how they are related to the other person. */
  note?: string;
  onSaved?: (person: Person) => void;
  /** Below the details. */
  children?: ReactNode;
}

/** Who the conversation is with, or about. */
const PersonPanel = ({ person, canEdit, title = 'Person', note, onSaved, children }: Props) => {
  const place = [person.city, person.country].filter(Boolean).join(', ');

  return (
    <section className="correspondence-panel">
      <h4>
        {title}
        {canEdit ? (
          <EditPersonButton type="text" size="small" person={person} onSaved={onSaved} />
        ) : null}
      </h4>
      <div dir="auto">{person.name}</div>
      {note ? <div className="correspondence-meta">{note}</div> : null}
      {person.mobileNumber ? (
        <div className="correspondence-meta">{formatMobileNumber(person.mobileNumber)}</div>
      ) : null}
      {person.landlineNumber ? (
        <div className="correspondence-meta">Landline {person.landlineNumber}</div>
      ) : null}
      {person.cnicNumber ? (
        <div className="correspondence-meta">CNIC {person.cnicNumber}</div>
      ) : null}
      {place ? (
        <div dir="auto" className="correspondence-meta">
          {place}
        </div>
      ) : null}
      {children}
    </section>
  );
};

export default PersonPanel;
