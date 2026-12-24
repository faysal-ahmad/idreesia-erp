import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Configuration → Chat Groups. */
const ChatGroupsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Every private group on the chat server, the committee in this ERP that uses it, and
        how much data it holds. The chat server is shared by the production and staging ERPs,
        so the list also shows groups this ERP doesn&apos;t use.
      </p>
      <p>
        A committee gets a chat group when Discussions is turned on for it. Discussions is the
        only part of the ERP that creates chat groups.
      </p>
      <p>Figures come from the chat server when the page opens. This page changes nothing.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <p>
        The ERP&apos;s chat connection must be configured. If it isn&apos;t, the page shows an
        error instead of the list.
      </p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Status</strong>:
          <ul>
            <li>
              <strong>Active</strong>: a committee here has Discussions on and uses this group.
            </li>
            <li>
              <strong>Discussions off</strong>: a committee here used this group, and its
              Discussions is now off. The group is archived and keeps its history. Turning
              Discussions back on reuses it.
            </li>
            <li>
              <strong>Not in this environment</strong>: nothing in this ERP uses the group. It
              usually belongs to the other environment (production or staging). It may also be
              left over or made by hand in the chat server.
            </li>
            <li>
              <strong>Missing in chat</strong>: a committee here points at a group the chat server
              no longer has.
            </li>
          </ul>
        </li>
        <li>
          <strong>Members</strong> and <strong>Created</strong> are shown for every group.
        </li>
        <li>
          <strong>File Size</strong> is the total size of the files posted in the group. It can
          only be read for groups this ERP&apos;s chat account belongs to. Other groups show
          &quot;n/a&quot;, which is usual for the other environment&apos;s groups.
        </li>
        <li>
          The line above the table counts the groups shown and adds up their file sizes. Use the status list to narrow it,
          and click a column heading to sort. The list starts sorted by file size, largest
          first.
        </li>
        <li>Refresh reads the chat server again.</li>
        <li>Needs the Admin permission View Chat Groups.</li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>The chat server&apos;s list of private groups and each group&apos;s files.</li>
        <li>
          Committees and their Discussions setting, set under{' '}
          <strong>Organization Management › Organization Locations</strong> (a location&apos;s
          committees).
        </li>
      </ul>
    </HelpSection>
  </>
);

export default ChatGroupsHelp;
