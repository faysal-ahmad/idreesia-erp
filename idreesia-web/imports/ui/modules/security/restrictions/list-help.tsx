import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Ban / Watch List. */
const RestrictionsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        The list of people who may not come in (<em>Banned</em>) or who are let in but watched
        (<em>Watch</em>). Each entry gives the reason, where it applies (All premises or Events
        only) and the dates it is in force.
      </p>
      <p>
        An entry names a person on record (a visitor, karkun or employee), or anyone else by
        name with their CNIC or phone number. People are recognised by their record, their CNIC
        or a phone number.
      </p>
      <p>
        The list only warns. Nobody is blocked by it; the person at the booth decides, and a card
        issued anyway is recorded against the entry.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          Nothing has to be set up. To pick a person on record, they must already be a visitor,
          karkun or employee. Anyone else needs a name and a CNIC or phone number.
        </li>
        <li>
          <strong>Incidents &amp; Quality › Incidents</strong> (optional): incidents can be
          linked to an entry as the reason for it.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Add to List</strong>: choose the person (on record, or someone else), Banned
          or Watch, where it applies, the reason, the start date and an optional end date, and
          any incidents. Leave the end date empty to keep the entry until it is lifted. Saving
          opens the entry.
        </li>
        <li>
          Each entry&apos;s <strong>State</strong> follows from its dates: <em>Upcoming</em>{' '}
          before the start date, <em>Active</em> while in force, <em>Expired</em> after the end
          date, and <em>Lifted</em> once someone lifts it. Only active entries produce warnings.
        </li>
        <li>
          <strong>Filter</strong> by name, CNIC or phone number, by state or by type. The list
          shows active entries unless you change the state. Click a person&apos;s name to open
          the entry.
        </li>
        <li>
          <em>View Ban / Watch List</em> lets you see this page. <em>Manage Ban / Watch List</em>{' '}
          is needed to add, edit or lift entries.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Visitors, karkuns and employees: the people on record who can be listed.</li>
        <li>Incidents &amp; Quality › Incidents: the incidents linked to an entry.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          <strong>Visitors</strong> (open a visitor) and the night stay, baggage and parking
          card screens at <strong>Security Booths</strong>: show a red warning for a banned
          person and an amber one for a watched person, with the reason, while the entry is
          active.
        </li>
        <li>
          A night stay, baggage or parking card issued to someone with an active entry is
          recorded on that entry under <strong>Cards Issued Anyway</strong>.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: <strong>Ban / Watch</strong> on
          a person involved in an incident opens the same form as Add to List, filled in with
          that person and linked to the incident.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: how many active entries end
          within the number of days set in its Dashboard Settings.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default RestrictionsHelp;
