import React, { type CSSProperties, useEffect } from 'react';
import { ConfigProvider, Layout, Menu } from 'antd';
import type { MenuProps } from 'antd';
import { type History, type Location } from 'history';
import { useDispatch } from 'react-redux';
import { useMutation } from '@apollo/client/react';

import { useHasWorkspacesAccess } from '/imports/ui/modules/workspaces/hooks/use-has-workspaces-access';

import {
  kebabCase,
  keys,
  forEach,
} from 'meteor/idreesia-common/utilities/lodash';
import { ModuleNames, ModulePaths } from 'meteor/idreesia-common/constants';
import { setActiveModuleName } from 'meteor/idreesia-common/action-creators';
import type { CommonCurrentUserQuery } from 'meteor/idreesia-common/types/client-operations';
import UserMenu from './user-menu';
import { UPDATE_LAST_ACTIVE_TIME } from './gql';

type User = NonNullable<CommonCurrentUserQuery['currentUser']>;

interface Props {
  history: History;
  location: Location;
  user?: User | null;
}

interface MenuSelectInfo {
  key: string;
}

const ContainerStyle: CSSProperties = {
  display: 'flex',
  flexFlow: 'row nowrap',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
};

const HEADER_BG = '#0f1a12';

const HeaderStyle: CSSProperties = {
  paddingLeft: 16,
  paddingRight: 16,
  background: HEADER_BG,
};

const HeaderTheme = {
  components: {
    Menu: {
      fontSize: 16,
      darkItemBg: HEADER_BG,
      darkSubMenuItemBg: '#16261a',
      darkItemSelectedBg: '#2a4d29',
      darkItemHoverBg: '#1f3a20',
      darkPopupBg: '#16261a',
    },
  },
};

const LogoStyle: CSSProperties = {
  height: 44,
  marginRight: 24,
  flexShrink: 0,
};

const modulePathsMapping: Record<string, string> = {
  [ModuleNames.admin]: ModulePaths.admin,
  [ModuleNames.workspaces]: ModulePaths.workspaces,
  // ***********************************************
  // Items within this section would be grouped under
  // the node '381-A Operations'
  [ModuleNames.hrKarkuns]: ModulePaths.hrKarkuns,
  [ModuleNames.hrEmployees]: ModulePaths.hrEmployees,
  [ModuleNames.mehfilCoordination]: ModulePaths.mehfilCoordination,
  [ModuleNames.stores]: ModulePaths.stores,
  [ModuleNames.security]: ModulePaths.security,
  [ModuleNames.correspondence]: ModulePaths.correspondence,
  [ModuleNames.purchasing]: ModulePaths.purchasing,
  // ***********************************************
};

const isModuleAccessible = (user: User, moduleName: string) => {
  // Store permissions are held on a store, not globally: the Stores module is
  // open to anyone with a permission on at least one store.
  if (moduleName === ModuleNames.stores) return !!user.hasStoreAccess;

  // For any other module to be accessible to the user, the user needs to have
  // at least one permission for that module.
  const { permissions = [] } = user;
  const lcModuleName = kebabCase(moduleName);
  let isAccessible = false;
  forEach(permissions, (permission) => {
    if (permission?.startsWith(lcModuleName)) {
      isAccessible = true;
    }
  });

  return isAccessible;
};

const HeaderContent = ({ history, location, user }: Props) => {
  const dispatch = useDispatch();
  const [updateLastActiveTime] = useMutation(UPDATE_LAST_ACTIVE_TIME);
  const { hasAccess: hasWorkspacesAccess } = useHasWorkspacesAccess();

  useEffect(() => {
    const timer = setTimeout(() => {
      updateLastActiveTime();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const { pathname } = location;
    if (pathname !== '/') {
      const moduleNames = keys(modulePathsMapping);
      forEach(moduleNames, (moduleName: string) => {
        const modulePath = modulePathsMapping[moduleName];
        if (pathname.startsWith(modulePath)) {
          dispatch(setActiveModuleName(moduleName));
        }
      });
    }
  }, [user]);

  const handleMenuItemSelected = ({ key }: MenuSelectInfo) => {
    const modulePath = modulePathsMapping[key];
    history.push(modulePath);
    dispatch(setActiveModuleName(key));
  };

  const menuItems: MenuProps['items'] = [];
  const childMenuItems: MenuProps['items'] = [];
  const selectedMenuItemKey: string[] = [];

  if (user) {
    const { pathname } = location;

    // Add the admin node if it is accessible to the user
    if (isModuleAccessible(user, ModuleNames.admin)) {
      if (isModuleAccessible(user, ModuleNames.admin)) {
        menuItems.push({ key: ModuleNames.admin, label: ModuleNames.admin });
        if (pathname.startsWith(ModulePaths.admin)) {
          selectedMenuItemKey.push(ModuleNames.admin);
        }
      }
    }

    // Add the 381-a operations node if any child of it are
    // accessible to the user
    const moduleNames = keys(modulePathsMapping);
    moduleNames.forEach((moduleName: string) => {
      if (
        moduleName !== ModuleNames.admin &&
        moduleName !== ModuleNames.workspaces
      ) {
        if (isModuleAccessible(user, moduleName)) {
          childMenuItems.push({ key: moduleName, label: moduleName });
          const modulePath = modulePathsMapping[moduleName];
          if (pathname.startsWith(modulePath)) {
            selectedMenuItemKey.push(moduleName);
          }
        }
      }
    });

    if (childMenuItems.length > 0) {
      menuItems.push({
        key: '381-a-group',
        label: '381-A Operations',
        children: childMenuItems,
      });
    }

    // Add the workspaces node for super-admins (access to everything), or
    // if the user can open at least one workspace. Access is based on
    // committee membership / location assignments, not permissions.
    if (user.isSuperAdmin || hasWorkspacesAccess) {
      menuItems.push({
        key: ModuleNames.workspaces,
        label: ModuleNames.workspaces,
      });
      if (pathname.startsWith(ModulePaths.workspaces)) {
        selectedMenuItemKey.push(ModuleNames.workspaces);
      }
    }
  }

  return (
    <ConfigProvider theme={HeaderTheme}>
      <Layout.Header style={HeaderStyle}>
        <div style={ContainerStyle}>
          <img
            src="/images/eb-logo-emblem.png"
            alt="Eastern Breeze"
            style={LogoStyle}
          />
          <Menu
            theme="dark"
            mode="horizontal"
            defaultSelectedKeys={selectedMenuItemKey}
            onSelect={handleMenuItemSelected}
            items={menuItems}
            style={{ flex: 1 }}
          />
          <UserMenu history={history} location={location} />
        </div>
      </Layout.Header>
    </ConfigProvider>
  );
};

export default HeaderContent;
