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
  // Visits
  // ******************************************************************************
  static visitsPath = `${base}/visits`;
  static visitPath = (visitId = ':visitId') =>
    `${SubModulePaths.visitsPath}/${visitId}`;
  static visitActionItemsPath = `${base}/visit-action-items`;

  // ******************************************************************************
  // Setup
  // ******************************************************************************
  static locationsPath = `${base}/locations`;
  static locationsEditFormPath = (locationId = ':locationId') =>
    `${SubModulePaths.locationsPath}/${locationId}`;
  static teamMembersPath = `${base}/team-members`;

  // ******************************************************************************
  // Administration
  // ******************************************************************************
  static permissionsPath = `${base}/permissions`;
}
