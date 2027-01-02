import React, { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { type History } from 'history';
import {
  CommentOutlined,
  FormOutlined,
  LaptopOutlined,
  MailOutlined,
  NumberOutlined,
  PhoneOutlined,
  ReadOutlined,
  RobotOutlined,
  SafetyCertificateOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { Menu } from 'antd';

import {
  CONVERSATION_STATES,
  ConversationStateNames,
} from 'meteor/idreesia-common/constants/correspondence';
import { useActiveModule } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from './common/use-correspondence-access';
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

const logCallMenuItem = {
  key: 'log-call',
  icon: <PhoneOutlined style={IconStyle} />,
  label: SubModuleNames.logCall,
};

const logLetterMenuItem = {
  key: 'log-letter',
  icon: <MailOutlined style={IconStyle} />,
  label: SubModuleNames.logLetter,
};

const conversationsMenuItem = {
  key: 'conversations',
  icon: <CommentOutlined style={IconStyle} />,
  label: SubModuleNames.conversations,
  // Without icons, for which the names are too long.
  children: [
    { key: 'all-conversations', label: 'All Conversations' },
    ...CONVERSATION_STATES.map(state => ({
      key: `state:${state}`,
      label: ConversationStateNames[state],
    })),
  ],
};

const peopleMenuItem = {
  key: 'people',
  icon: <TeamOutlined style={IconStyle} />,
  label: SubModuleNames.people,
};

const peghamTokensMenuItem = {
  key: 'pegham-tokens',
  icon: <NumberOutlined style={IconStyle} />,
  label: SubModuleNames.peghamTokens,
};

const aiAssistantMenuItem = {
  key: 'ai-assistant',
  icon: <RobotOutlined style={IconStyle} />,
  label: SubModuleNames.aiAssistant,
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
    {
      key: 'response-library',
      icon: <ReadOutlined style={IconStyle} />,
      label: SubModuleNames.responseLibrary,
    },
  ],
};

const permissionsMenuItem = {
  key: 'permissions',
  icon: <SafetyCertificateOutlined style={IconStyle} />,
  label: SubModuleNames.permissions,
};

const entries: MenuEntry[] = [
  {
    key: 'log-call',
    openKeys: [],
    subModuleName: SubModuleNames.logCall,
    path: paths.logCallPath,
  },
  {
    key: 'log-letter',
    openKeys: [],
    subModuleName: SubModuleNames.logLetter,
    path: paths.logLetterPath,
  },
  ...CONVERSATION_STATES.map(state => ({
    key: `state:${state}`,
    openKeys: ['conversations'],
    subModuleName: SubModuleNames.conversations,
    path: paths.statePath(state),
  })),
  // After the states, whose paths are under it. Also for a conversation opened by itself.
  {
    key: 'all-conversations',
    openKeys: ['conversations'],
    subModuleName: SubModuleNames.conversations,
    path: paths.conversationsPath,
  },
  {
    key: 'people',
    openKeys: [],
    subModuleName: SubModuleNames.people,
    path: paths.peoplePath,
  },
  {
    key: 'pegham-tokens',
    openKeys: [],
    subModuleName: SubModuleNames.peghamTokens,
    path: paths.peghamTokensPath,
  },
  {
    key: 'ai-assistant',
    openKeys: [],
    subModuleName: SubModuleNames.aiAssistant,
    path: paths.aiAssistantPath,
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
  {
    key: 'response-library',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.responseLibrary,
    path: paths.responseLibraryPath,
  },
];

const sameKeySet = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every(key => setB.has(key));
};

/** Log a Call, Log a Letter, Find People, the conversations by state, the Pegham Tokens, the AI Assistant, then Setup and Administration. */
const Sidebar = ({ history }: SidebarProps) => {
  const { activeSubModuleName, setActiveSubModuleName } = useActiveModule();
  const {
    canCorrespond,
    canLogLetters,
    canViewConversations,
    canViewPeghamTokens,
    canUseAiAssistant,
    canViewSetupData,
    canViewPermissions,
  } = useCorrespondenceAccess();
  const [pathname, setPathname] = useState(history.location.pathname);
  const [openKeys, setOpenKeys] = useState<string[]>(['conversations']);

  useEffect(() => {
    const unlisten = history.listen(location => {
      setPathname(location.pathname);
    });
    return unlisten;
  }, [history]);

  const activeMenu = useMemo(
    () => entries.find(entry => isPath(pathname, entry.path)) ?? null,
    [pathname]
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

  const menuItems = [
    ...(canCorrespond ? [logCallMenuItem] : []),
    ...(canLogLetters ? [logLetterMenuItem] : []),
    ...(canViewConversations ? [peopleMenuItem, conversationsMenuItem] : []),
    ...(canViewPeghamTokens ? [peghamTokensMenuItem] : []),
    ...(canUseAiAssistant ? [aiAssistantMenuItem] : []),
    ...(canViewSetupData ? [setupMenuItem] : []),
    ...(canViewPermissions
      ? [
          {
            key: 'administration',
            icon: <ToolOutlined style={IconStyle} />,
            label: 'Administration',
            children: [permissionsMenuItem],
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
