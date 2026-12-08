import { ModulePaths } from 'meteor/idreesia-common/constants';

const base = ModulePaths.mehfilCoordination;

export default class SubModulePaths {
  // ******************************************************************************
  // Karkuns
  // ******************************************************************************
  static karkunsPath = `${base}/karkuns`;
  static karkunsNewFormPath = `${SubModulePaths.karkunsPath}/new`;
  static karkunsEditFormPath = (karkunId = ':karkunId') =>
    `${SubModulePaths.karkunsPath}/${karkunId}`;

  // ******************************************************************************
  // Administration
  // ******************************************************************************
  static permissionsPath = `${base}/permissions`;
}
