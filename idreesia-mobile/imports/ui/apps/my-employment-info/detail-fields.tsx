import React, { type ReactNode } from 'react';

export interface Field {
  label: string;
  value?: ReactNode;
}

/** Compact label / value rows in one card. Empty values are left out. */
export const DetailFields = ({ fields }: { fields: Field[] }) => {
  const shown = fields.filter(field => field.value != null && field.value !== '' && field.value !== false);
  if (shown.length === 0) return null;

  return (
    <dl className="mei-fields">
      {shown.map(field => (
        <div key={field.label} className="mei-field">
          <dt>{field.label}</dt>
          <dd>{field.value}</dd>
        </div>
      ))}
    </dl>
  );
};
