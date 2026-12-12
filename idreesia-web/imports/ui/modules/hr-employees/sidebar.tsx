import React, {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react';
import { type History } from 'history';
import {
  AlertOutlined,
  AuditOutlined,
  RobotOutlined,
  DashboardOutlined,
  FileSearchOutlined,
  UnorderedListOutlined,
  AppstoreOutlined,
  BookOutlined,
  CheckSquareOutlined,
  FileProtectOutlined,
  FormOutlined,
  ProfileOutlined,
  OrderedListOutlined,
  HourglassOutlined,
  IssuesCloseOutlined,
  ReadOutlined,
  TrophyOutlined,
  BankOutlined,
  CalendarOutlined,
  GiftOutlined,
  StopOutlined,
  DollarOutlined,
  FieldTimeOutlined,
  LaptopOutlined,
  SafetyCertificateOutlined,
  ScheduleOutlined,
  SolutionOutlined,
  TagOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
  WalletOutlined,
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
    key: 'employees',
    icon: <TeamOutlined style={IconStyle} />,
    label: 'Employees',
  },
  {
    key: 'ai-assistant',
    icon: <RobotOutlined style={IconStyle} />,
    label: 'AI Assistant',
  },
  {
    key: 'time-attendance',
    icon: <FieldTimeOutlined style={IconStyle} />,
    label: 'Time & Attendance',
    children: [
      {
        key: 'roster',
        icon: <CalendarOutlined style={IconStyle} />,
        label: "Job Roster",
      },
      {
        key: 'attendance-report',
        icon: <SolutionOutlined style={IconStyle} />,
        label: 'Attendance Report',
      },
      {
        key: 'leaves',
        icon: <ScheduleOutlined style={IconStyle} />,
        label: 'Leaves',
      },
    ],
  },
  {
    key: 'payroll',
    icon: <WalletOutlined style={IconStyle} />,
    label: 'Payroll',
    children: [
      {
        key: 'loans',
        icon: <BankOutlined style={IconStyle} />,
        label: 'Loans',
      },
      {
        key: 'loan-write-offs',
        icon: <StopOutlined style={IconStyle} />,
        label: 'Write-offs',
      },
      {
        key: 'bonuses',
        icon: <GiftOutlined style={IconStyle} />,
        label: 'Bonuses',
      },
      {
        key: 'salary-sheets',
        icon: <DollarOutlined style={IconStyle} />,
        label: 'Salary Sheets',
      },
    ],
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
        key: 'hr-documents',
        icon: <FileProtectOutlined style={IconStyle} />,
        label: 'Documents',
      },
      {
        key: 'appraisals',
        icon: <FormOutlined style={IconStyle} />,
        label: 'Appraisals',
      },
      {
        key: 'corrective-actions',
        icon: <AlertOutlined style={IconStyle} />,
        label: 'Corrective Actions',
      },
      {
        key: 'hr-audits',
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
    key: 'employee-setup',
    icon: <LaptopOutlined style={IconStyle} />,
    label: 'Setup',
    children: [
      {
        key: 'jobs',
        icon: <TagOutlined style={IconStyle} />,
        label: 'Jobs',
      },
      {
        key: 'leave-types',
        icon: <TagsOutlined style={IconStyle} />,
        label: 'Leave Types',
      },
      {
        key: 'bonus-types',
        icon: <TagsOutlined style={IconStyle} />,
        label: 'Bonus Types',
      },
      {
        key: 'benefit-types',
        icon: <TagsOutlined style={IconStyle} />,
        label: 'Benefit Types',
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
        key: 'appraisal-templates',
        icon: <ProfileOutlined style={IconStyle} />,
        label: 'Appraisal Templates',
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
    key: 'employees',
    openKeys: [],
    subModuleName: SubModuleNames.employees,
    matches: pathname => isPath(pathname, paths.employeesPath),
  },
  {
    key: 'roster',
    openKeys: ['time-attendance'],
    subModuleName: SubModuleNames.roster,
    matches: pathname => isPath(pathname, paths.rosterPath),
  },
  {
    key: 'attendance-report',
    openKeys: ['time-attendance'],
    subModuleName: SubModuleNames.attendanceReport,
    matches: pathname => isPath(pathname, paths.attendanceReportPath),
  },
  {
    key: 'leaves',
    openKeys: ['time-attendance'],
    subModuleName: SubModuleNames.leaves,
    matches: pathname => isPath(pathname, paths.leavesPath),
  },
  {
    key: 'loans',
    openKeys: ['payroll'],
    subModuleName: SubModuleNames.loans,
    matches: pathname => isPath(pathname, paths.loansPath),
  },
  {
    key: 'loan-write-offs',
    openKeys: ['payroll'],
    subModuleName: SubModuleNames.loanWriteOffs,
    matches: pathname => isPath(pathname, paths.loanWriteOffsPath),
  },
  {
    key: 'bonuses',
    openKeys: ['payroll'],
    subModuleName: SubModuleNames.bonuses,
    matches: pathname => isPath(pathname, paths.bonusesPath),
  },
  {
    key: 'benefit-types',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.benefitTypes,
    matches: pathname => isPath(pathname, paths.benefitTypesPath),
  },
  {
    key: 'bonus-types',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.bonusTypes,
    matches: pathname => isPath(pathname, paths.bonusTypesPath),
  },
  {
    key: 'leave-types',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.leaveTypes,
    matches: pathname => isPath(pathname, paths.leaveTypesPath),
  },
  {
    key: 'salary-sheets',
    openKeys: ['payroll'],
    subModuleName: SubModuleNames.salarySheets,
    matches: pathname => isPath(pathname, paths.salarySheetsPath),
  },
  {
    key: 'jobs',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.jobs,
    matches: pathname => isPath(pathname, paths.jobsPath),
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
    key: 'hr-documents',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.hrDocuments,
    matches: pathname => isPath(pathname, paths.hrDocumentsPath),
  },
  {
    key: 'appraisals',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.appraisals,
    matches: pathname => isPath(pathname, paths.appraisalsPath),
  },
  {
    key: 'quality-dashboard',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.qmsDashboard,
    matches: pathname => isPath(pathname, paths.qmsDashboardPath),
  },
  {
    key: 'corrective-actions',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.ncrs,
    matches: pathname => isPath(pathname, paths.ncrsPath),
  },
  {
    key: 'hr-audits',
    openKeys: ['quality'],
    subModuleName: SubModuleNames.hrAudits,
    matches: pathname => isPath(pathname, paths.hrAuditsPath),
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
    key: 'audit-checklists',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.auditChecklists,
    matches: pathname => isPath(pathname, paths.auditChecklistsPath),
  },
  {
    key: 'appraisal-templates',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.appraisalTemplates,
    matches: pathname => isPath(pathname, paths.appraisalTemplatesPath),
  },
  {
    key: 'induction-templates',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.inductionTemplates,
    matches: pathname => isPath(pathname, paths.inductionTemplatesPath),
  },
  {
    key: 'competencies',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.competencies,
    matches: pathname => isPath(pathname, paths.competenciesPath),
  },
  {
    key: 'training-courses',
    openKeys: ['employee-setup'],
    subModuleName: SubModuleNames.trainingCourses,
    matches: pathname => isPath(pathname, paths.trainingCoursesPath),
  },
  {
    key: 'ai-assistant',
    openKeys: [],
    subModuleName: SubModuleNames.aiAssistant,
    matches: pathname => isPath(pathname, paths.aiAssistantPath),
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
      case 'jobs':
        history.push(paths.jobsPath);
        break;

      case 'salary-sheets':
        history.push(paths.salarySheetsPath);
        break;

      case 'employees':
        history.push(paths.employeesPath);
        break;

      case 'roster':
        history.push(paths.rosterPath);
        break;

      case 'attendance-report':
        history.push(paths.attendanceReportPath);
        break;

      case 'leaves':
        history.push(paths.leavesPath);
        break;

      case 'leave-types':
        history.push(paths.leaveTypesPath);
        break;

      case 'bonus-types':
        history.push(paths.bonusTypesPath);
        break;

      case 'benefit-types':
        history.push(paths.benefitTypesPath);
        break;

      case 'loans':
        history.push(paths.loansPath);
        break;

      case 'loan-write-offs':
        history.push(paths.loanWriteOffsPath);
        break;

      case 'bonuses':
        history.push(paths.bonusesPath);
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

      case 'hr-documents':
        history.push(paths.hrDocumentsPath);
        break;

      case 'induction-templates':
        history.push(paths.inductionTemplatesPath);
        break;

      case 'appraisals':
        history.push(paths.appraisalsPath);
        break;

      case 'appraisal-templates':
        history.push(paths.appraisalTemplatesPath);
        break;

      case 'quality-dashboard':
        history.push(paths.qmsDashboardPath);
        break;

      case 'corrective-actions':
        history.push(paths.ncrsPath);
        break;

      case 'hr-audits':
        history.push(paths.hrAuditsPath);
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

      case 'competencies':
        history.push(paths.competenciesPath);
        break;

      case 'training-courses':
        history.push(paths.trainingCoursesPath);
        break;

      case 'audit-logs':
        history.push(paths.auditLogsPath);
        break;

      case 'permissions':
        history.push(paths.permissionsPath);
        break;

      case 'ai-assistant':
        history.push(paths.aiAssistantPath);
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
