import React, { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { type History } from 'history';
import {
  CommentOutlined,
  FormOutlined,
  InboxOutlined,
  LaptopOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  TagsOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { Menu } from 'antd';

import { useActiveModule } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from './common/use-correspondence-access';
import useInboxes, { type Inbox } from './common/use-inboxes';
import SubModuleNames from './submodule-names';
import { default as paths } from './submodule-paths';

const IconStyle: CSSProperties = {
  fontSize: '20px',
};

interface SidebarProps {
  history: History;
}

interface MenuEntry {
  key: string;
  openKeys: string[];
  subModuleName: string;
  path: string;
}

const isPath = (pathname: string, basePath: string) =>
  pathname === basePath || pathname.startsWith(`${basePath}/`);

const conversationsMenuItem = {
  key: 'conversations',
  icon: <CommentOutlined style={IconStyle} />,
  label: SubModuleNames.conversations,
};

const setupMenuItem = {
  key: 'setup',
  icon: <LaptopOutlined style={IconStyle} />,
  label: 'Setup',
  children: [
    {
      key: 'issue-categories',
      icon: <TagsOutlined style={IconStyle} />,
      label: SubModuleNames.issueCategories,
    },
    {
      key: 'questionnaires',
      icon: <FormOutlined style={IconStyle} />,
      label: SubModuleNames.questionnaires,
    },
  ],
};

const manageInboxesMenuItem = {
  key: 'manage-inboxes',
  icon: <InboxOutlined style={IconStyle} />,
  label: SubModuleNames.manageInboxes,
};

const permissionsMenuItem = {
  key: 'permissions',
  icon: <SafetyCertificateOutlined style={IconStyle} />,
  label: SubModuleNames.permissions,
};

const fixedEntries: MenuEntry[] = [
  {
    key: 'conversations',
    openKeys: [],
    subModuleName: SubModuleNames.conversations,
    path: paths.conversationsPath,
  },
  {
    key: 'manage-inboxes',
    openKeys: ['administration'],
    subModuleName: SubModuleNames.manageInboxes,
    path: paths.manageInboxesPath,
  },
  {
    key: 'permissions',
    openKeys: ['administration'],
    subModuleName: SubModuleNames.permissions,
    path: paths.permissionsPath,
  },
  {
    key: 'issue-categories',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.issueCategories,
    path: paths.issueCategoriesPath,
  },
  {
    key: 'questionnaires',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.questionnaires,
    path: paths.questionnairesPath,
  },
];

const inboxEntries = (inboxes: Inbox[]): MenuEntry[] =>
  inboxes.map(inbox => ({
    key: `inbox:${inbox._id}`,
    openKeys: ['inboxes'],
    subModuleName: SubModuleNames.inboxes,
    path: paths.inboxPath(inbox._id),
  }));

const sameKeySet = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every(key => setB.has(key));
};

/** Message Conversations, the inboxes under Inbox, then Setup and Administration. */
const Sidebar = ({ history }: SidebarProps) => {
  const { activeSubModuleName, setActiveSubModuleName } = useActiveModule();
  const { inboxes } = useInboxes();
  const { canViewConversations, canManageInboxes, canViewSetupData, canViewPermissions } =
    useCorrespondenceAccess();
  const [pathname, setPathname] = useState(history.location.pathname);
  const [openKeys, setOpenKeys] = useState<string[]>(['inboxes']);

  useEffect(() => {
    const unlisten = history.listen(location => {
      setPathname(location.pathname);
    });
    return unlisten;
  }, [history]);

  const entries = useMemo(() => [...inboxEntries(inboxes), ...fixedEntries], [inboxes]);
  const activeMenu = useMemo(
    () => entries.find(entry => isPath(pathname, entry.path)) ?? null,
    [entries, pathname]
  );

  useEffect(() => {
    if (!activeMenu) return;

    if (activeSubModuleName !== activeMenu.subModuleName) {
      setActiveSubModuleName(activeMenu.subModuleName);
    }

    setOpenKeys(prev => {
      const merged = Array.from(new Set([...prev, ...activeMenu.openKeys]));
      return sameKeySet(prev, merged) ? prev : merged;
    });
  }, [activeMenu, activeSubModuleName, setActiveSubModuleName]);

  const administrationItems = [
    ...(canManageInboxes ? [manageInboxesMenuItem] : []),
    ...(canViewPermissions ? [permissionsMenuItem] : []),
  ];
  const menuItems = [
    ...(canViewConversations ? [conversationsMenuItem] : []),
    ...(inboxes.length > 0
      ? [
          {
            key: 'inboxes',
            icon: <MailOutlined style={IconStyle} />,
            label: 'Inbox',
            children: inboxes.map(inbox => ({
              key: `inbox:${inbox._id}`,
              icon: <InboxOutlined style={IconStyle} />,
              label: inbox.name,
            })),
          },
        ]
      : []),
    ...(canViewSetupData ? [setupMenuItem] : []),
    ...(administrationItems.length > 0
      ? [
          {
            key: 'administration',
            icon: <ToolOutlined style={IconStyle} />,
            label: 'Administration',
            children: administrationItems,
          },
        ]
      : []),
  ];

  const handleOpenChange = (keys: string[]) => {
    setOpenKeys(prev => (sameKeySet(prev, keys) ? prev : keys));
  };

  return (
    <Menu
      mode="inline"
      style={{ height: '100%', borderRight: 0 }}
      selectedKeys={activeMenu ? [activeMenu.key] : []}
      openKeys={openKeys}
      onOpenChange={handleOpenChange}
      onClick={({ key }) => {
        const entry = entries.find(item => item.key === key);
        if (entry) history.push(entry.path);
      }}
      items={menuItems}
    />
  );
};

export default Sidebar;
