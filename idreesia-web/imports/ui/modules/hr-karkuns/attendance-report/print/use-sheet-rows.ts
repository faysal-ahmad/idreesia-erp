import { useQuery } from '@apollo/client/react';
import type { DutyAttendanceSheetQuery } from 'meteor/idreesia-common/types/client-operations';

import { DUTY_ATTENDANCE_SHEET } from '../gql';

export type SheetRow = NonNullable<
  NonNullable<DutyAttendanceSheetQuery['dutyAttendanceSheet']>[number]
> & { _id: string; karkunId: string };

export interface SheetParams {
  selectedMonth?: string;
  dutyId?: string;
  locationId?: string;
  shiftId?: string;
}

export const SHEET_PARAM_NAMES = ['selectedMonth', 'dutyId', 'locationId', 'shiftId'];

// Loads the attendance sheet rows for the print pages' query params.
export const useSheetRows = (params: SheetParams) => {
  const { data, loading, error } = useQuery(DUTY_ATTENDANCE_SHEET, {
    variables: {
      month: params.selectedMonth ?? '',
      dutyId: params.dutyId ?? '',
      locationId: params.locationId || undefined,
      shiftId: params.shiftId || undefined,
    },
    skip: !params.selectedMonth || !params.dutyId,
  });

  const rows = (data?.dutyAttendanceSheet ?? []).filter(
    (row): row is SheetRow => row?._id != null && row.karkunId != null
  );
  return { rows, loading, error };
};
