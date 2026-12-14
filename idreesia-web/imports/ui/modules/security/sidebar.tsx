import React, { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { type History } from 'history';
import { useQuery } from '@apollo/client/react';
import {
  AlertOutlined,
  AuditOutlined,
  BarcodeOutlined,
  BarsOutlined,
  BookOutlined,
  CarOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  FlagOutlined,
  HomeOutlined,
  IdcardOutlined,
  LaptopOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
  SafetyCertificateOutlined,
  ShopOutlined,
  ShoppingOutlined,
  UnorderedListOutlined,
  UserOutlined,
  VideoCameraOutlined,
  WarningOutlined,
} from '@ant-design/icons';

import { useActiveModule } from 'meteor/idreesia-common/hooks/common';
import { SecurityBoothTypes } from 'meteor/idreesia-common/constants/security';
import { Menu } from 'antd';
import SubModuleNames from './submodule-names';
import { default as paths } from './submodule-paths';
import { ALL_SECURITY_BOOTHS } from './setup/security-booths/gql';

const IconStyle: CSSProperties = {
  fontSize: '20px',
};

interface Booth {
  _id: string;
  name: string;
  boothType: string;
}

const BOOTH_KEY_PREFIX = 'booth:';

const boothIcon = (boothType: string) => {
  if (boothType === SecurityBoothTypes.BAGGAGE_TOKEN) {
    return <ShoppingOutlined style={IconStyle} />;
  }
  if (boothType === SecurityBoothTypes.PARKING_TOKEN) {
    return <CarOutlined style={IconStyle} />;
  }
  return <IdcardOutlined style={IconStyle} />;
};

// Each booth gets its own registration link under Security Booths, which is left out
// while there are no booths (or the user can't see them).
const buildMenuItems = (booths: Booth[]) => [
  {
    key: 'visitors',
    icon: <TeamOutlined style={IconStyle} />,
    label: 'Visitors',
    children: [
      {
        key: 'visitor-list',
        icon: <UnorderedListOutlined style={IconStyle} />,
        label: 'Visitor List',
      },
      {
        key: 'visitor-card-verification',
        icon: <BarcodeOutlined style={IconStyle} />,
        label: 'Card Verification',
      },
      {
        key: 'visitor-report',
        icon: <BookOutlined style={IconStyle} />,
        label: 'Visitor Report',
      },
      {
        key: 'baggage-report',
        icon: <ShoppingOutlined style={IconStyle} />,
        label: 'Baggage Report',
      },
      {
        key: 'parking-report',
        icon: <CarOutlined style={IconStyle} />,
        label: 'Parking Report',
      },
    ],
  },
  ...(booths.length > 0
    ? [
        {
          key: 'booths',
          icon: <ShopOutlined style={IconStyle} />,
          label: 'Security Booths',
          children: booths.map(booth => ({
            key: `${BOOTH_KEY_PREFIX}${booth._id}`,
            icon: boothIcon(booth.boothType),
            label: booth.name,
          })),
        },
      ]
    : []),
  {
    key: 'security-cards',
    icon: <CreditCardOutlined style={IconStyle} />,
    label: 'Security Cards',
    children: [
      {
        key: 'security-cards-karkuns',
        icon: <TeamOutlined style={IconStyle} />,
        label: 'Karkuns',
      },
      {
        key: 'security-cards-employees',
        icon: <UserOutlined style={IconStyle} />,
        label: 'Employees',
      },
    ],
  },
  {
    key: 'event-management',
    icon: <FlagOutlined style={IconStyle} />,
    label: 'Event Management',
    children: [
      {
        key: 'events',
        icon: <BarsOutlined style={IconStyle} />,
        label: 'Events',
      },
      {
        key: 'event-card-verification',
        icon: <BarcodeOutlined style={IconStyle} />,
        label: 'Scan Karkun Card',
      },
      {
        key: 'setup',
        icon: <LaptopOutlined style={IconStyle} />,
        label: 'Setup',
        children: [
          {
            key: 'event-duties',
            icon: <TagsOutlined style={IconStyle} />,
            label: 'Event Duties',
          },
          {
            key: 'event-langar-dishes',
            icon: <TagsOutlined style={IconStyle} />,
            label: 'Langar Dishes',
          },
          {
            key: 'event-langar-locations',
            icon: <TagsOutlined style={IconStyle} />,
            label: 'Langar Locations',
          },
        ],
      },
    ],
  },
  {
    key: 'security-server',
    icon: <AlertOutlined style={IconStyle} />,
    label: 'Security Server',
    children: [
      {
        key: 'security-server-alerts',
        icon: <WarningOutlined style={IconStyle} />,
        label: 'Alerts',
      },
      {
        key: 'security-server-profiles',
        icon: <UserOutlined style={IconStyle} />,
        label: 'Profiles',
      },
      {
        key: 'security-server-channels',
        icon: <VideoCameraOutlined style={IconStyle} />,
        label: 'Channels',
      },
      {
        key: 'security-server-usage',
        icon: <DashboardOutlined style={IconStyle} />,
        label: 'Usage',
      },
    ],
  },
  {
    key: 'administration',
    icon: <ToolOutlined style={IconStyle} />,
    label: 'Administration',
    children: [
      {
        key: 'security-booths',
        icon: <HomeOutlined style={IconStyle} />,
        label: 'Security Booths',
      },
      {
        key: 'permissions',
        icon: <SafetyCertificateOutlined style={IconStyle} />,
        label: 'Permissions',
      },
      {
        key: 'audit-logs',
        icon: <AuditOutlined style={IconStyle} />,
        label: 'Audit Logs',
      },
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
    key: 'events',
    openKeys: ['event-management'],
    subModuleName: SubModuleNames.events,
    matches: (pathname) => isPath(pathname, paths.eventsPath),
  },
  {
    key: 'event-card-verification',
    openKeys: ['event-management'],
    subModuleName: SubModuleNames.eventCardVerification,
    matches: (pathname) => isPath(pathname, paths.eventCardVerificationPath),
  },
  {
    key: 'visitor-list',
    openKeys: ['visitors'],
    subModuleName: SubModuleNames.visitorList,
    matches: (pathname) =>
      isPath(pathname, paths.visitorRegistrationListPath) ||
      pathname === paths.visitorRegistrationNewFormPath ||
      (pathname.startsWith(`${paths.visitorRegistrationPath}/`) &&
        !isPath(pathname, paths.visitorRegistrationListPath)),
  },
  {
    key: 'visitor-card-verification',
    openKeys: ['visitors'],
    subModuleName: SubModuleNames.visitorCardVerification,
    matches: (pathname) => isPath(pathname, paths.visitorCardVerificationPath),
  },
  {
    key: 'visitor-report',
    openKeys: ['visitors'],
    subModuleName: SubModuleNames.visitorReport,
    matches: (pathname) => isPath(pathname, paths.visitorReportPath),
  },
  {
    key: 'baggage-report',
    openKeys: ['visitors'],
    subModuleName: SubModuleNames.baggageReport,
    matches: (pathname) => isPath(pathname, paths.baggageReportPath),
  },
  {
    key: 'parking-report',
    openKeys: ['visitors'],
    subModuleName: SubModuleNames.parkingReport,
    matches: (pathname) => isPath(pathname, paths.parkingReportPath),
  },
  {
    key: 'event-duties',
    openKeys: ['event-management', 'setup'],
    subModuleName: SubModuleNames.eventDuties,
    matches: (pathname) => isPath(pathname, paths.eventDutiesPath),
  },
  {
    key: 'event-langar-dishes',
    openKeys: ['event-management', 'setup'],
    subModuleName: SubModuleNames.eventLangarDishes,
    matches: (pathname) => isPath(pathname, paths.eventLangarDishesPath),
  },
  {
    key: 'event-langar-locations',
    openKeys: ['event-management', 'setup'],
    subModuleName: SubModuleNames.eventLangarLocations,
    matches: (pathname) => isPath(pathname, paths.eventLangarLocationsPath),
  },
  {
    key: 'security-cards-karkuns',
    openKeys: ['security-cards'],
    subModuleName: SubModuleNames.securityCardsKarkuns,
    matches: (pathname) => isPath(pathname, paths.securityCardsKarkunsPath),
  },
  {
    key: 'security-cards-employees',
    openKeys: ['security-cards'],
    subModuleName: SubModuleNames.securityCardsEmployees,
    matches: (pathname) => isPath(pathname, paths.securityCardsEmployeesPath),
  },
  {
    key: 'security-server-alerts',
    openKeys: ['security-server'],
    subModuleName: SubModuleNames.securityServerAlerts,
    matches: (pathname) => isPath(pathname, paths.securityServerAlertsPath),
  },
  {
    key: 'security-server-profiles',
    openKeys: ['security-server'],
    subModuleName: SubModuleNames.securityServerProfiles,
    matches: (pathname) => isPath(pathname, paths.securityServerProfilesPath),
  },
  {
    key: 'security-server-channels',
    openKeys: ['security-server'],
    subModuleName: SubModuleNames.securityServerChannels,
    matches: (pathname) => isPath(pathname, paths.securityServerChannelsPath),
  },
  {
    key: 'security-server-usage',
    openKeys: ['security-server'],
    subModuleName: SubModuleNames.securityServerUsage,
    matches: (pathname) => isPath(pathname, paths.securityServerUsagePath),
  },
  {
    key: 'permissions',
    openKeys: ['administration'],
    subModuleName: SubModuleNames.permissions,
    matches: (pathname) => isPath(pathname, paths.permissionsPath),
  },
  {
    key: 'audit-logs',
    openKeys: ['administration'],
    subModuleName: SubModuleNames.auditLogs,
    matches: (pathname) => isPath(pathname, paths.auditLogsPath),
  },
  {
    key: 'security-booths',
    openKeys: ['administration'],
    subModuleName: SubModuleNames.securityBooths,
    matches: (pathname) => isPath(pathname, paths.securityBoothsPath),
  },
];

const boothRouteMatches = (booths: Booth[]): MenuRouteMatch[] =>
  booths.map(booth => ({
    key: `${BOOTH_KEY_PREFIX}${booth._id}`,
    openKeys: ['booths'],
    subModuleName: SubModuleNames.boothRegistration,
    matches: (pathname) => pathname === paths.boothRegistrationPath(booth),
  }));

const resolveMenuFromPath = (
  pathname: string,
  routeMatches: MenuRouteMatch[]
): MenuRouteMatch | null => routeMatches.find((entry) => entry.matches(pathname)) ?? null;

const sameKeySet = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((key) => setB.has(key));
};

const Sidebar = ({ history }: SidebarProps) => {
  const { activeSubModuleName, setActiveSubModuleName } = useActiveModule();
  const [pathname, setPathname] = useState(history.location.pathname);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  const { data: boothsData } = useQuery(ALL_SECURITY_BOOTHS);
  const booths = useMemo(
    () =>
      (boothsData?.allSecurityBooths ?? []).flatMap(booth =>
        booth?._id && booth.name && booth.boothType
          ? [{ _id: booth._id, name: booth.name, boothType: booth.boothType }]
          : []
      ),
    [boothsData]
  );
  const menuItems = useMemo(() => buildMenuItems(booths), [booths]);
  const routeMatches = useMemo(
    () => [...boothRouteMatches(booths), ...menuRouteMatches],
    [booths]
  );

  useEffect(() => {
    const unlisten = history.listen((location) => {
      setPathname(location.pathname);
    });
    return unlisten;
  }, [history]);

  const activeMenu = useMemo(
    () => resolveMenuFromPath(pathname, routeMatches),
    [pathname, routeMatches]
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
    if (key.startsWith(BOOTH_KEY_PREFIX)) {
      const booth = booths.find(b => `${BOOTH_KEY_PREFIX}${b._id}` === key);
      if (booth) history.push(paths.boothRegistrationPath(booth));
      return;
    }

    switch (key) {
      case 'events':
        history.push(paths.eventsPath);
        break;

      case 'event-duties':
        history.push(paths.eventDutiesPath);
        break;

      case 'event-langar-dishes':
        history.push(paths.eventLangarDishesPath);
        break;

      case 'event-langar-locations':
        history.push(paths.eventLangarLocationsPath);
        break;

      case 'event-card-verification':
        history.push(paths.eventCardVerificationPath);
        break;

      case 'visitor-list':
        history.push(paths.visitorRegistrationListPath);
        break;

      case 'visitor-card-verification':
        history.push(paths.visitorCardVerificationPath);
        break;

      case 'security-cards-karkuns':
        history.push(paths.securityCardsKarkunsPath);
        break;

      case 'security-cards-employees':
        history.push(paths.securityCardsEmployeesPath);
        break;

      case 'security-server-alerts':
        history.push(paths.securityServerAlertsPath);
        break;

      case 'security-server-profiles':
        history.push(paths.securityServerProfilesPath);
        break;

      case 'security-server-channels':
        history.push(paths.securityServerChannelsPath);
        break;

      case 'security-server-usage':
        history.push(paths.securityServerUsagePath);
        break;

      case 'permissions':
        history.push(paths.permissionsPath);
        break;

      case 'audit-logs':
        history.push(paths.auditLogsPath);
        break;

      case 'security-booths':
        history.push(paths.securityBoothsPath);
        break;

      case 'visitor-report':
        history.push(paths.visitorReportPath);
        break;

      case 'baggage-report':
        history.push(paths.baggageReportPath);
        break;

      case 'parking-report':
        history.push(paths.parkingReportPath);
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
