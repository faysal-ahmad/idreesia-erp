import React from 'react';

import {
  SecurityIncidentSeverityNames,
  SecurityIncidentStatusNames,
} from 'meteor/idreesia-common/constants/security';

const VALUE_NAMES: Record<string, string> = {
  ...SecurityIncidentStatusNames,
  ...SecurityIncidentSeverityNames,
};

/** An incident's status or severity by name; any other value as it is. */
export const statusName = (value: string) =>
  Object.prototype.hasOwnProperty.call(VALUE_NAMES, value) ? VALUE_NAMES[value] : value;

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** For text that may be Urdu: adds the Nastaliq font when it is. Use with dir="auto". */
export const scriptClass = (text?: string | null) =>
  text && ARABIC_SCRIPT.test(text) ? 'security-urdu' : '';

/** Text as it was typed. Each line gets the direction and font of its own language. */
export const PlainText = ({ text }: { text: string }) => (
  <div className="security-text">
    {text.split('\n').map((line, index) => (
      // Lines are never reordered, so the index is a stable key.
      <div key={index} dir="auto" className={scriptClass(line)}>
        {line || <br />}
      </div>
    ))}
  </div>
);
