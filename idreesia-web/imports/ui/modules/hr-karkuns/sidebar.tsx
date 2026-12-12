import React, {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react';
import { type History } from 'history';
import {
  AlertOutlined,
  AppstoreOutlined,
  AuditOutlined,
  BookOutlined,
  CalendarOutlined,
  CheckSquareOutlined,
  DashboardOutlined,
  FileProtectOutlined,
  FileSearchOutlined,
  HourglassOutlined,
  IssuesCloseOutlined,
  LaptopOutlined,
  OrderedListOutlined,
  ReadOutlined,
  RobotOutlined,
  SafetyCertificateOutlined,
  SolutionOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
  TrophyOutlined,
  UnorderedListOutlined,
  UsergroupAddOutlined
} from '@ant-design/icons';

import { useActiveModule } from 'meteor/idreesia-common/hooks/common';
import { Menu } from 'antd';
import SubModuleNames from './submodule-names';
import { default as paths } from './submodule-paths';

const IconStyle: CSSProperties = {
  fontSize: '20px',
};

const menuItems = [
  {
    key: 'karkuns',
    icon: <TeamOutlined style={IconStyle} />,
    label: 'Karkuns',
  },
  {
    key: 'ai-assistant',
    icon: <RobotOutlined style={IconStyle} />,
    label: 'AI Assistant',
  },
  {
    key: 'duty-roster',
    icon: <CalendarOutlined style={IconStyle} />,
    label: 'Duty Roster',
  },
  {
    key: 'attendance-report',
    icon: <SolutionOutlined style={IconStyle} />,
    label: 'Attendance Report',
  },
  {
    key: 'quality',
    icon: <CheckSquareOutlined style={IconStyle} />,
    label: 'Quality',
    children: [
      {
        key: 'quality-dashboard',
        icon: <DashboardOutlined style={IconStyle} />,
        label: 'Dashboard',
      },
      {
        key: 'skills-matrix',
        icon: <AppstoreOutlined style={IconStyle} />,
        label: 'Skills Matrix',
      },
      {
        key: 'expiring-competences',
        icon: <HourglassOutlined style={IconStyle} />,
        label: 'Expiring Competences',
      },
      {
        key: 'training',
        icon: <ReadOutlined style={IconStyle} />,
        label: 'Training',
      },
      {
        key: 'documents',
        icon: <FileProtectOutlined style={IconStyle} />,
        label: 'Documents',
      },
      {
        key: 'corrective-actions',
        icon: <AlertOutlined style={IconStyle} />,
        label: 'Corrective Actions',
      },
      {
        key: 'audits',
        icon: <FileSearchOutlined style={IconStyle} />,
        label: 'Audits',
      },
      {
        key: 'sop-rules',
        icon: <SafetyCertificateOutlined style={IconStyle} />,
        label: 'SOP Rules',
      },
      {
        key: 'sop-findings',
        icon: <IssuesCloseOutlined style={IconStyle} />,
        label: 'SOP Findings',
      },
    ],
  },
  {
    key: 'setup',
    icon: <LaptopOutlined style={IconStyle} />,
    label: 'Setup',
    children: [
      {
        key: 'ms-duties',
        icon: <TagsOutlined style={IconStyle} />,
        label: 'Duties & Shifts',
      },
      {
        key: 'teams',
        icon: <UsergroupAddOutlined style={IconStyle} />,
        label: 'Teams',
      },
      {
        key: 'competencies',
        icon: <TrophyOutlined style={IconStyle} />,
        label: 'Competencies',
      },
      {
        key: 'training-courses',
        icon: <BookOutlined style={IconStyle} />,
        label: 'Training Courses',
      },
      {
        key: 'induction-templates',
        icon: <OrderedListOutlined style={IconStyle} />,
        label: 'Induction Templates',
      },
      {
        key: 'audit-checklists',
        icon: <UnorderedListOutlined style={IconStyle} />,
        label: 'Audit Checklists',
      },
    ],
  },
  {
    key: 'administration',
    icon: <ToolOutlined style={IconStyle} />,
    label: 'Administration',
    children: [
      {
        key: 'audit-logs',
        icon: <AuditOutlined style={IconStyle} />,
        label: 'Audit Logs',
      },
      {
        key: 'permissions',
        icon: <SafetyCertificateOutlined style={IconStyle} />,
        label: 'Permissions',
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
    key: 'karkuns',
    openKeys: [],
    subModuleName: SubModuleNames.karkuns,
    matches: pathname => isPath(pathname, paths.karkunsPath),
  },
  {
    key: 'ai-assistant',
    openKeys: [],
    subModuleName: SubModuleNames.aiAssistant,
    matches: pathname => isPath(pathname, paths.aiAssistantPath),
  },
  {
    key: 'attendance-report',
    openKeys: [],
    subModuleName: SubModuleNames.attendanceReport,
    matches: pathname => isPath(pathname, paths.attendanceReportPath),
  },
  {
    key: 'duty-roster',
    openKeys: [],
    subModuleName: SubModuleNames.dutyRoster,
    matches: pathname => isPath(pathname, paths.dutyRosterPath),
  },
  {
    key: 'quality-dashboard',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.qmsDashboard,
    matches: pathname => isPath(pathname, paths.qmsDashboardPath),
  },
  {
    key: 'skills-matrix',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.skillsMatrix,
    matches: pathname => isPath(pathname, paths.skillsMatrixPath),
  },
  {
    key: 'expiring-competences',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.expiringCompetences,
    matches: pathname => isPath(pathname, paths.expiringCompetencesPath),
  },
  {
    key: 'training',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.training,
    matches: pathname => isPath(pathname, paths.trainingPath),
  },
  {
    key: 'documents',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.documents,
    matches: pathname => isPath(pathname, paths.documentsPath),
  },
  {
    key: 'corrective-actions',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.ncrs,
    matches: pathname => isPath(pathname, paths.ncrsPath),
  },
  {
    key: 'audits',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.audits,
    matches: pathname => isPath(pathname, paths.auditsPath),
  },
  {
    key: 'sop-rules',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.sopRules,
    matches: pathname => isPath(pathname, paths.sopRulesPath),
  },
  {
    key: 'sop-findings',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.sopFindings,
    matches: pathname => isPath(pathname, paths.sopFindingsPath),
  },
  {
    key: 'ms-duties',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.msDuties,
    matches: pathname => isPath(pathname, paths.msDutiesPath),
  },
  {
    key: 'teams',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.teams,
    matches: pathname => isPath(pathname, paths.teamsPath),
  },
  {
    key: 'competencies',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.competencies,
    matches: pathname => isPath(pathname, paths.competenciesPath),
  },
  {
    key: 'training-courses',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.trainingCourses,
    matches: pathname => isPath(pathname, paths.trainingCoursesPath),
  },
  {
    key: 'induction-templates',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.inductionTemplates,
    matches: pathname => isPath(pathname, paths.inductionTemplatesPath),
  },
  {
    key: 'audit-checklists',
    openKeys: ['setup'],
    subModuleName: SubModuleNames.auditChecklists,
    matches: pathname => isPath(pathname, paths.auditChecklistsPath),
  },
  {
    key: 'audit-logs',
    openKeys: ['administration'],
    subModuleName: SubModuleNames.auditLogs,
    matches: pathname => isPath(pathname, paths.auditLogsPath),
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
      case 'ms-duties':
        history.push(paths.msDutiesPath);
        break;

      case 'attendance-report':
        history.push(paths.attendanceReportPath);
        break;

      case 'duty-roster':
        history.push(paths.dutyRosterPath);
        break;

      case 'teams':
        history.push(paths.teamsPath);
        break;

      case 'competencies':
        history.push(paths.competenciesPath);
        break;

      case 'training-courses':
        history.push(paths.trainingCoursesPath);
        break;

      case 'quality-dashboard':
        history.push(paths.qmsDashboardPath);
        break;

      case 'corrective-actions':
        history.push(paths.ncrsPath);
        break;

      case 'audits':
        history.push(paths.auditsPath);
        break;

      case 'sop-rules':
        history.push(paths.sopRulesPath);
        break;

      case 'sop-findings':
        history.push(paths.sopFindingsPath);
        break;

      case 'audit-checklists':
        history.push(paths.auditChecklistsPath);
        break;

      case 'skills-matrix':
        history.push(paths.skillsMatrixPath);
        break;

      case 'expiring-competences':
        history.push(paths.expiringCompetencesPath);
        break;

      case 'training':
        history.push(paths.trainingPath);
        break;

      case 'documents':
        history.push(paths.documentsPath);
        break;

      case 'induction-templates':
        history.push(paths.inductionTemplatesPath);
        break;

      case 'karkuns':
        history.push(paths.karkunsPath);
        break;

      case 'ai-assistant':
        history.push(paths.aiAssistantPath);
        break;

      case 'audit-logs':
        history.push(paths.auditLogsPath);
        break;

      case 'permissions':
        history.push(paths.permissionsPath);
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
