import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Skills Matrix. */
const KarkunSkillsMatrixHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        A grid of karkuns against the competencies their duties require. Each row is a karkun
        on a team of a duty; each column is a competency some duty in view requires.
      </p>
      <p>
        A karkun on teams of several duties must meet what each of them requires, at the
        highest level any of them asks for. Each cell shows the level the karkun holds (L1, L2,
        …, or a dash when not held) and is coloured by its status: <em>Met</em>,{' '}
        <em>Expiring</em> (still met but expiring soon), <em>Below Level</em>,{' '}
        <em>Expired</em> or <em>Missing</em>. A cell none of their duties require only shows
        when they hold it. Only each karkun&apos;s latest record of a competency counts. Hover a
        cell for the required level, whether it is mandatory, which duties require it, and the
        expiry date.
      </p>
      <p>This is kept separate from the HR - Employees skills matrix.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: the skills karkuns can hold and how long each
          stays valid. Its <em>Quality Settings</em> button sets the expiry warning, how many
          days before expiry a competence shows as Expiring.
        </li>
        <li>
          <strong>Setup › Duties &amp; Shifts → Requirements</strong>: which competencies each
          duty needs, at what level, and whether each is mandatory. Only duties with
          requirements appear here.
        </li>
        <li>
          <strong>Setup › Teams</strong>: karkuns appear here through the teams they are on.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          Pick one or more duties to narrow the matrix; leave it empty for every duty with
          requirements. Pick a team to see only its karkuns; the team list follows the duties
          chosen.
        </li>
        <li>
          Click a karkun&apos;s name to open their Quality tab, where competences are recorded,
          renewed and verified.
        </li>
        <li>
          <strong>Excel</strong> downloads the matrix for the duties and team chosen. The
          reload button refreshes it.
        </li>
        <li>
          <em>View Quality Records</em> or <em>Manage Quality Records</em> lets you see this
          page. It only reads; competences are changed on the karkun&apos;s Quality tab.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Duties &amp; Shifts (requirements), Setup › Teams and Setup › Competencies.</li>
        <li>
          The competence records on each karkun&apos;s Quality tab, including those given by
          completed Quality › Training sessions.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <p>
        Nothing reads this page itself. The same statuses drive the competence figures and
        alerts on Quality › <strong>Dashboard</strong>.
      </p>
    </HelpSection>
  </>
);

export default KarkunSkillsMatrixHelp;
