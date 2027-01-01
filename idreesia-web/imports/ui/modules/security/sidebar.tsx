import React, { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { type History } from 'history';
import { useQuery } from '@apollo/client/react';
import {
  AlertOutlined,
  AuditOutlined,
  BarcodeOutlined,
  EnvironmentOutlined,
  ExceptionOutlined,
  BarsOutlined,
  BookOutlined,
  CarOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  FileTextOutlined,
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
  UserOutlined,
  VideoCameraOutlined,
  WarningOutlined,
  BarChartOutlined,
  InboxOutlined,
  StopOutlined,
  FireOutlined,
  FundOutlined,
  ProfileOutlined,
  RobotOutlined,
  ScheduleOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';

import { useActiveModule, useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';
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
  if (boothType === SecurityBoothTypes.BAGGAGE_CARD) {
    return <ShoppingOutlined style={IconStyle} />;
  }
  if (boothType === SecurityBoothTypes.PARKING_CARD) {
    return <CarOutlined style={IconStyle} />;
  }
  return <IdcardOutlined style={IconStyle} />;
};

// Each booth gets its own registration link under Security Booths, which is left out
// while there are no booths (or the user can't see them).
const buildMenuItems = (booths: Booth[], canUseAiAssistant: boolean) => [
  {
    key: 'visitors',
    icon: <TeamOutlined style={IconStyle} />,
    label: 'Visitors',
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
    key: 'security-reports',
    icon: <FileTextOutlined style={IconStyle} />,
    label: 'Security Reports',
    children: [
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
  {
    key: 'incidents-quality',
    icon: <ExceptionOutlined style={IconStyle} />,
    label: 'Incidents & Quality',
    children: [
      {
        key: 'qms-dashboard',
        icon: <DashboardOutlined style={IconStyle} />,
        label: 'Dashboard',
      },
      {
        key: 'incidents',
        icon: <WarningOutlined style={IconStyle} />,
        label: 'Incidents',
      },
      {
        key: 'event-incident-report',
        icon: <BarChartOutlined style={IconStyle} />,
        label: 'Event Incident Report',
      },
      {
        key: 'restrictions',
        icon: <StopOutlined style={IconStyle} />,
        label: 'Ban / Watch List',
      },
      {
        key: 'lost-found',
        icon: <InboxOutlined style={IconStyle} />,
        label: 'Lost & Found',
      },
      {
        key: 'risks',
        icon: <FundOutlined style={IconStyle} />,
        label: 'Risk Register',
      },
      {
        key: 'risk-assessment',
        icon: <ScheduleOutlined style={IconStyle} />,
        label: 'Pre-event Assessment',
      },
      {
        key: 'inspections',
        icon: <ProfileOutlined style={IconStyle} />,
        label: 'Inspections',
      },
      {
        key: 'drills',
        icon: <FireOutlined style={IconStyle} />,
        label: 'Drills',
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
  ...(canUseAiAssistant
    ? [
        {
          key: 'ai-assistant',
          icon: <RobotOutlined style={IconStyle} />,
          label: SubModuleNames.aiAssistant,
        },
      ]
    : []),
  {
    key: 'security-setup',
    icon: <LaptopOutlined style={IconStyle} />,
    label: 'Setup',
    children: [
      {
        key: 'security-booths',
        icon: <HomeOutlined style={IconStyle} />,
        label: 'Security Booths',
      },
      {
        key: 'incident-categories',
        icon: <TagsOutlined style={IconStyle} />,
        label: 'Incident Categories',
      },
      {
        key: 'security-areas',
        icon: <EnvironmentOutlined style={IconStyle} />,
        label: 'Security Areas',
      },
      {
        key: 'inspection-checklists',
        icon: <UnorderedListOutlined style={IconStyle} />,
        label: 'Inspection Checklists',
      },
    ],
  },
  {
    key: 'administration',
    icon: <ToolOutlined style={IconStyle} />,
    label: 'Administration',
    children: [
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
    key: 'visitors',
    openKeys: [],
    subModuleName: SubModuleNames.visitors,
    matches: (pathname) => isPath(pathname, paths.visitorsPath),
  },
  {
    key: 'visitor-report',
    openKeys: ['security-reports'],
    subModuleName: SubModuleNames.visitorReport,
    matches: (pathname) => isPath(pathname, paths.visitorReportPath),
  },
  {
    key: 'baggage-report',
    openKeys: ['security-reports'],
    subModuleName: SubModuleNames.baggageReport,
    matches: (pathname) => isPath(pathname, paths.baggageReportPath),
  },
  {
    key: 'parking-report',
    openKeys: ['security-reports'],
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
    key: 'ai-assistant',
    openKeys: [],
    subModuleName: SubModuleNames.aiAssistant,
    matches: (pathname) => isPath(pathname, paths.aiAssistantPath),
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
    openKeys: ['security-setup'],
    subModuleName: SubModuleNames.securityBooths,
    matches: (pathname) => isPath(pathname, paths.securityBoothsPath),
  },
  {
    key: 'qms-dashboard',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.qmsDashboard,
    matches: (pathname) => isPath(pathname, paths.qmsDashboardPath),
  },
  {
    key: 'incidents',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.incidents,
    matches: (pathname) => isPath(pathname, paths.incidentsPath),
  },
  {
    key: 'event-incident-report',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.eventIncidentReport,
    matches: (pathname) => isPath(pathname, paths.eventIncidentReportPath),
  },
  {
    key: 'restrictions',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.restrictions,
    matches: (pathname) => isPath(pathname, paths.restrictionsPath),
  },
  {
    key: 'lost-found',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.lostFound,
    matches: (pathname) => isPath(pathname, paths.lostFoundPath),
  },
  {
    key: 'risks',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.risks,
    matches: (pathname) => isPath(pathname, paths.risksPath),
  },
  {
    key: 'risk-assessment',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.riskAssessment,
    matches: (pathname) => isPath(pathname, paths.riskAssessmentPath),
  },
  {
    key: 'inspections',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.inspections,
    matches: (pathname) => isPath(pathname, paths.inspectionsPath),
  },
  {
    key: 'drills',
    openKeys: ['incidents-quality'],
    subModuleName: SubModuleNames.drills,
    matches: (pathname) => isPath(pathname, paths.drillsPath),
  },
  {
    key: 'inspection-checklists',
    openKeys: ['security-setup'],
    subModuleName: SubModuleNames.inspectionChecklists,
    matches: (pathname) => isPath(pathname, paths.inspectionChecklistsPath),
  },
  {
    key: 'incident-categories',
    openKeys: ['security-setup'],
    subModuleName: SubModuleNames.incidentCategories,
    matches: (pathname) => isPath(pathname, paths.incidentCategoriesPath),
  },
  {
    key: 'security-areas',
    openKeys: ['security-setup'],
    subModuleName: SubModuleNames.securityAreas,
    matches: (pathname) => isPath(pathname, paths.securityAreasPath),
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
  const { user } = useLoggedInUser();
  const canUseAiAssistant =
    !!user?.isSuperAdmin ||
    ((user?.permissions ?? []) as string[]).includes(Permissions.SECURITY_USE_AI_ASSISTANT);
  const menuItems = useMemo(
    () => buildMenuItems(booths, canUseAiAssistant),
    [booths, canUseAiAssistant]
  );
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

      case 'visitors':
        history.push(paths.visitorsPath);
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

      case 'ai-assistant':
        history.push(paths.aiAssistantPath);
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

      case 'incidents':
        history.push(paths.incidentsPath);
        break;

      case 'event-incident-report':
        history.push(paths.eventIncidentReportPath);
        break;

      case 'restrictions':
        history.push(paths.restrictionsPath);
        break;

      case 'lost-found':
        history.push(paths.lostFoundPath);
        break;

      case 'qms-dashboard':
        history.push(paths.qmsDashboardPath);
        break;

      case 'risks':
        history.push(paths.risksPath);
        break;

      case 'risk-assessment':
        history.push(paths.riskAssessmentPath);
        break;

      case 'inspections':
        history.push(paths.inspectionsPath);
        break;

      case 'drills':
        history.push(paths.drillsPath);
        break;

      case 'inspection-checklists':
        history.push(paths.inspectionChecklistsPath);
        break;

      case 'incident-categories':
        history.push(paths.incidentCategoriesPath);
        break;

      case 'security-areas':
        history.push(paths.securityAreasPath);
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
