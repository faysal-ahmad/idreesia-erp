import React, {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react';
import { type History } from 'history';
import {
  CarOutlined,
  CheckSquareOutlined,
  EnvironmentOutlined,
  LaptopOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  ToolOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import { Menu } from 'antd';

import { useActiveModule } from 'meteor/idreesia-common/hooks/common';
import { useMehfilCoordinationAccess } from './common/use-mehfil-coordination-access';
import SubModuleNames from './submodule-names';
import { default as paths } from './submodule-paths';

const IconStyle: CSSProperties = {
  fontSize: '20px',
};

const karkunsMenuItem = {
  key: 'karkuns',
  icon: <TeamOutlined style={IconStyle} />,
  label: 'Karkuns',
};

const visitMenuItems = [
  {
    key: 'visits',
    icon: <CarOutlined style={IconStyle} />,
    label: 'Visits',
  },
  {
    key: 'visit-action-items',
    icon: <CheckSquareOutlined style={IconStyle} />,
    label: 'Visit Action Items',
  },
];

const setupMenuItem = {
  key: 'setup',
  icon: <LaptopOutlined style={IconStyle} />,
  label: 'Setup',
  children: [
    {
      key: 'locations',
      icon: <EnvironmentOutlined style={IconStyle} />,
      label: 'Organization Locations',
    },
    {
      key: 'team-members',
      icon: <UsergroupAddOutlined style={IconStyle} />,
      label: 'Team Members',
    },
  ],
};

const administrationMenuItem = {
  key: 'administration',
  icon: <ToolOutlined style={IconStyle} />,
  label: 'Administration',
  children: [
    {
      key: 'permissions',
      icon: <SafetyCertificateOutlined style={IconStyle} />,
      label: 'Permissions',
    },
  ],
};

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
    key: 'karkuns',
    openKeys: [],
    subModuleName: SubModuleNames.karkuns,
    matches: pathname => isPath(pathname, paths.karkunsPath),
  },
  {
    key: 'visits',
    openKeys: [],
    subModuleName: SubModuleNames.visits,
    matches: pathname => isPath(pathname, paths.visitsPath),
  },
  {
    key: 'visit-action-items',
    openKeys: [],
    subModuleName: SubModuleNames.visitActionItems,
    matches: pathname => isPath(pathname, paths.visitActionItemsPath),
  },
  {
    key: 'locations',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.locations,
    matches: pathname => isPath(pathname, paths.locationsPath),
  },
  {
    key: 'team-members',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.teamMembers,
    matches: pathname => isPath(pathname, paths.teamMembersPath),
  },
  {
    key: 'permissions',
    openKeys: ['administration'],
    subModuleName: SubModuleNames.permissions,
    matches: pathname => isPath(pathname, paths.permissionsPath),
  },
];

const resolveMenuFromPath = (pathname: string): MenuRouteMatch | null =>
  menuRouteMatches.find(entry => entry.matches(pathname)) ?? null;

const sameKeySet = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every(key => setB.has(key));
};

const Sidebar = ({ history }: SidebarProps) => {
  const { activeSubModuleName, setActiveSubModuleName } = useActiveModule();
  const { canManagePermissions, canViewKarkuns, canViewSetupData, canViewVisits } =
    useMehfilCoordinationAccess();
  const [pathname, setPathname] = useState(history.location.pathname);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  useEffect(() => {
    const unlisten = history.listen(location => {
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

    setOpenKeys(prev => {
      const merged = Array.from(new Set([...prev, ...activeMenu.openKeys]));
      return sameKeySet(prev, merged) ? prev : merged;
    });
  }, [activeMenu, activeSubModuleName, setActiveSubModuleName]);

  const handleOpenChange = (keys: string[]) => {
    setOpenKeys(prev => (sameKeySet(prev, keys) ? prev : keys));
  };

  const handleMenuItemSelected = ({ key }: MenuClickInfo) => {
    switch (key) {
      case 'karkuns':
        history.push(paths.karkunsPath);
        break;

      case 'visits':
        history.push(paths.visitsPath);
        break;

      case 'visit-action-items':
        history.push(paths.visitActionItemsPath);
        break;

      case 'locations':
        history.push(paths.locationsPath);
        break;

      case 'team-members':
        history.push(paths.teamMembersPath);
        break;

      case 'permissions':
        history.push(paths.permissionsPath);
        break;

      default:
        break;
    }
  };

  const menuItems = [
    ...(canViewKarkuns ? [karkunsMenuItem] : []),
    ...(canViewVisits ? visitMenuItems : []),
    ...(canViewSetupData ? [setupMenuItem] : []),
    ...(canManagePermissions ? [administrationMenuItem] : []),
  ];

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
