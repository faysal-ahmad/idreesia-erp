import React, { useEffect, useMemo, useState } from 'react';
import { type History } from 'history';

import { useActiveModule } from 'meteor/idreesia-common/hooks/common';
import { Menu } from 'antd';
import SubModuleNames from './submodule-names';
import { default as paths } from './submodule-paths';

const menuItems = [
  {
    key: 'access',
    label: 'Access Management',
    children: [
      { key: 'users', label: 'Users' },
      { key: 'service-accounts', label: 'Service Accounts' },
      { key: 'user-groups', label: 'User Groups' },
      { key: 'security-logs', label: 'Security Logs' },
    ],
  },
  {
    key: 'organization',
    label: 'Organization Management',
    children: [
      { key: 'org-locations', label: 'Organization Locations' },
      { key: 'mehfil-templates', label: 'Mehfil Templates' },
    ],
  },
  {
    key: 'locations',
    label: 'Reference Data',
    children: [
      { key: 'people-tags', label: 'People Tags' },
      { key: 'free-form-data', label: 'Free Form Data' },
    ],
  },
  {
    key: 'configuration',
    label: 'Configuration',
    children: [
      { key: 'facial-recognition', label: 'Facial Recognition' },
      { key: 'ai-settings', label: 'AI Settings' },
      { key: 'chat-groups', label: 'Chat Groups' },
    ],
  },
  {
    key: 'deleted-data',
    label: 'Data Management',
    children: [
      { key: 'deleted-people', label: 'Deleted People' },
      { key: 'duplicate-people', label: 'Duplicate People' },
    ],
  },
  {
    key: 'monitoring',
    label: 'Scheduled Jobs',
    children: [
      { key: 'job-definitions', label: 'Job Definitions' },
      { key: 'jobs', label: 'Jobs Dashboard' },
      { key: 'job-logs', label: 'Job Logs' },
    ],
  },
];

interface SidebarProps {
  history: History;
}

interface MenuClickInfo {
  key: string;
}

interface MenuRouteMatch {
  key: string;
  openKeys: string[];
  subModuleName: string;
  matches: (pathname: string) => boolean;
}

const isPath = (pathname: string, basePath: string) =>
  pathname === basePath || pathname.startsWith(`${basePath}/`);

const menuRouteMatches: MenuRouteMatch[] = [
  {
    key: 'users',
    openKeys: ['access'],
    subModuleName: SubModuleNames.users,
    matches: (pathname) => isPath(pathname, paths.usersPath),
  },
  {
    key: 'service-accounts',
    openKeys: ['access'],
    subModuleName: SubModuleNames.serviceAccounts,
    matches: (pathname) => isPath(pathname, paths.serviceAccountsPath),
  },
  {
    key: 'user-groups',
    openKeys: ['access'],
    subModuleName: SubModuleNames.userGroups,
    matches: (pathname) => isPath(pathname, paths.userGroupsPath),
  },
  {
    key: 'security-logs',
    openKeys: ['access'],
    subModuleName: SubModuleNames.securityLogs,
    matches: (pathname) => isPath(pathname, paths.securityLogsPath),
  },
  {
    key: 'org-locations',
    openKeys: ['organization'],
    subModuleName: SubModuleNames.orgLocations,
    matches: (pathname) => isPath(pathname, paths.orgLocationsPath),
  },
  {
    key: 'mehfil-templates',
    openKeys: ['organization'],
    subModuleName: SubModuleNames.mehfilTemplates,
    matches: (pathname) => isPath(pathname, paths.mehfilTemplatesPath),
  },
  {
    key: 'cities',
    openKeys: ['locations'],
    subModuleName: SubModuleNames.cities,
    matches: (pathname) => isPath(pathname, paths.citiesPath),
  },
  {
    key: 'people-tags',
    openKeys: ['locations'],
    subModuleName: SubModuleNames.peopleTags,
    matches: (pathname) => isPath(pathname, paths.peopleTagsPath),
  },
  {
    key: 'free-form-data',
    openKeys: ['locations'],
    subModuleName: SubModuleNames.freeFormData,
    matches: (pathname) => isPath(pathname, paths.freeFormDataPath),
  },
  {
    key: 'facial-recognition',
    openKeys: ['configuration'],
    subModuleName: SubModuleNames.facialRecognition,
    matches: (pathname) => isPath(pathname, paths.facialRecognitionPath),
  },
  {
    key: 'ai-settings',
    openKeys: ['configuration'],
    subModuleName: SubModuleNames.aiSettings,
    matches: (pathname) => isPath(pathname, paths.aiSettingsPath),
  },
  {
    key: 'chat-groups',
    openKeys: ['configuration'],
    subModuleName: SubModuleNames.chatGroups,
    matches: (pathname) => isPath(pathname, paths.chatGroupsPath),
  },
  {
    key: 'deleted-people',
    openKeys: ['deleted-data'],
    subModuleName: SubModuleNames.deletedPeople,
    matches: (pathname) => isPath(pathname, paths.deletedPeoplePath),
  },
  {
    key: 'duplicate-people',
    openKeys: ['deleted-data'],
    subModuleName: SubModuleNames.duplicatePeople,
    matches: (pathname) => isPath(pathname, paths.duplicatePeoplePath),
  },
  {
    key: 'jobs',
    openKeys: ['monitoring'],
    subModuleName: SubModuleNames.jobs,
    matches: (pathname) => isPath(pathname, paths.jobsPath),
  },
  {
    key: 'job-logs',
    openKeys: ['monitoring'],
    subModuleName: SubModuleNames.jobLogs,
    matches: (pathname) => isPath(pathname, paths.jobLogsPath),
  },
  {
    key: 'job-definitions',
    openKeys: ['monitoring'],
    subModuleName: SubModuleNames.jobDefinitions,
    matches: (pathname) => isPath(pathname, paths.jobDefinitionsPath),
  },
];

const resolveMenuFromPath = (pathname: string): MenuRouteMatch | null =>
  menuRouteMatches.find((entry) => entry.matches(pathname)) ?? null;

const sameKeySet = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((key) => setB.has(key));
};

const Sidebar = ({ history }: SidebarProps) => {
  const { activeSubModuleName, setActiveSubModuleName } = useActiveModule();
  const [pathname, setPathname] = useState(history.location.pathname);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  useEffect(() => {
    const unlisten = history.listen((location) => {
      setPathname(location.pathname);
    });
    return unlisten;
  }, [history]);

  const activeMenu = useMemo(
    () => resolveMenuFromPath(pathname),
    [pathname]
  );

  useEffect(() => {
    if (!activeMenu) return;

    if (activeSubModuleName !== activeMenu.subModuleName) {
      setActiveSubModuleName(activeMenu.subModuleName);
    }

    setOpenKeys((prev) => {
      const merged = Array.from(new Set([...prev, ...activeMenu.openKeys]));
      return sameKeySet(prev, merged) ? prev : merged;
    });
  }, [activeMenu, activeSubModuleName, setActiveSubModuleName]);

  const handleOpenChange = (keys: string[]) => {
    setOpenKeys((prev) => (sameKeySet(prev, keys) ? prev : keys));
  };

  const handleMenuItemSelected = ({ key }: MenuClickInfo) => {
    switch (key) {
      case 'users':
        history.push(paths.usersPath);
        break;

      case 'service-accounts':
        history.push(paths.serviceAccountsPath);
        break;

      case 'user-groups':
        history.push(paths.userGroupsPath);
        break;

      case 'security-logs':
        history.push(paths.securityLogsPath);
        break;

      case 'org-locations':
        history.push(paths.orgLocationsPath);
        break;

      case 'mehfil-templates':
        history.push(paths.mehfilTemplatesPath);
        break;

      case 'cities':
        history.push(paths.citiesPath);
        break;

      case 'people-tags':
        history.push(paths.peopleTagsPath);
        break;

      case 'free-form-data':
        history.push(paths.freeFormDataPath);
        break;

      case 'deleted-people':
        history.push(paths.deletedPeoplePath);
        break;

      case 'duplicate-people':
        history.push(paths.duplicatePeoplePath);
        break;

      case 'jobs':
        history.push(paths.jobsPath);
        break;

      case 'job-logs':
        history.push(paths.jobLogsPath);
        break;

      case 'facial-recognition':
        history.push(paths.facialRecognitionPath);
        break;

      case 'ai-settings':
        history.push(paths.aiSettingsPath);
        break;

      case 'chat-groups':
        history.push(paths.chatGroupsPath);
        break;

      case 'job-definitions':
        history.push(paths.jobDefinitionsPath);
        break;

      default:
        break;
    }
  };

  return (
    <Menu
      mode="inline"
      style={{ height: '100%', borderRight: 0 }}
      selectedKeys={activeMenu ? [activeMenu.key] : []}
      openKeys={openKeys}
      onOpenChange={handleOpenChange}
      onClick={handleMenuItemSelected}
      items={menuItems}
    />
  );
};

export default Sidebar;
