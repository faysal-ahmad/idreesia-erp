import { useMemo } from 'react';

import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import type { PickerLocation } from '/imports/ui/modules/helpers/controls';

/**
 * Karkuns of this module belong to Multan (the server refuses any other city),
 * so their City/Mehfil field offers Multan and its mehfils only.
 */
export const useMultanCityMehfil = (locations: PickerLocation[]) => {
  const multanCityId = locations.find(
    location => location.type === OrgLocationTypes.CITY && location.name === 'Multan'
  )?._id;
  const isMultanCityOrMehfil = useMemo(
    () => (location: PickerLocation) =>
      !!multanCityId &&
      (location._id === multanCityId ||
        (location.type === OrgLocationTypes.MEHFIL && location.parentId === multanCityId)),
    [multanCityId]
  );
  return { multanCityId, isMultanCityOrMehfil };
};
