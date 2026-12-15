import React, { useContext } from 'react';
import { useMutation } from '@apollo/client/react';
import { Form } from 'antd';
import { message } from '/imports/ui/antd-feedback';
import { useDistinctStayAllowedBy } from 'meteor/idreesia-common/hooks/security';
import {
  useReferenceMsDuties,
  useReferenceDutyShifts,
} from 'meteor/idreesia-common/hooks/reference-data';
import type {
  ReferenceDutyShiftsQuery,
  ReferenceMsDutiesQuery,
  CreateVisitorStayMutation,
} from 'meteor/idreesia-common/types/client-operations';
import {
  AutoCompleteField,
  CascaderField,
  InputNumberField,
  SelectField,
  FormButtonsSubmit,
} from '/imports/ui/modules/helpers/fields';

import { StayReasons } from 'meteor/idreesia-common/constants/security';
import { getDutyShiftCascaderData } from '/imports/ui/modules/helpers/duty-shift-data';

import { IssuingBoothContext } from '/imports/ui/modules/security/visitor-cards';
import { CREATE_VISITOR_STAY } from './gql';

type MSDuty = NonNullable<NonNullable<ReferenceMsDutiesQuery['referenceMsDuties']>[number]>;
type DutyShift = NonNullable<NonNullable<ReferenceDutyShiftsQuery['referenceDutyShifts']>[number]>;
type VisitorStay = NonNullable<CreateVisitorStayMutation['createVisitorStay']>;

interface NewFormValues {
  numOfDays: number;
  stayReason?: string;
  stayAllowedBy?: string;
  dutyIdShiftId?: string[];
}

interface NewFormProps {
  visitorId: string;
  handleAddItem?(visitorStay: VisitorStay): void;
}

const NewForm = ({ visitorId, handleAddItem }: NewFormProps) => {
  const boothId = useContext(IssuingBoothContext);
  const { referenceMsDuties: allMSDuties, referenceMsDutiesLoading: allMSDutiesLoading } =
    useReferenceMsDuties();
  const { referenceDutyShifts: allDutyShifts, referenceDutyShiftsLoading: allDutyShiftsLoading } =
    useReferenceDutyShifts();
  const { distinctStayAllowedBy, distinctStayAllowedByLoading } =
    useDistinctStayAllowedBy();
  const [createVisitorStay, { loading: creating }] = useMutation(
    CREATE_VISITOR_STAY,
    {
      refetchQueries: ['visitorStaysPagedVisitorStays', 'recentVisitorStaysByBoothId'],
      awaitRefetchQueries: true,
    }
  );

  const handleFinish = ({
    numOfDays,
    stayReason,
    stayAllowedBy,
    dutyIdShiftId,
  }: NewFormValues) => {
    // Stays are only added on a booth's page.
    if (creating || !boothId) return;

    createVisitorStay({
      variables: {
        visitorId,
        boothId,
        numOfDays,
        stayReason,
        stayAllowedBy,
        dutyId: dutyIdShiftId ? dutyIdShiftId[0] : null,
        shiftId: dutyIdShiftId ? dutyIdShiftId[1] : null,
      },
    })
      .then(({ data }) => {
        const newVisitorStay = data?.createVisitorStay;
        if (newVisitorStay) {
          handleAddItem?.(newVisitorStay);
        }
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  if (
    allMSDutiesLoading ||
    allDutyShiftsLoading ||
    distinctStayAllowedByLoading
  ) {
    return null;
  }

  const duties = (allMSDuties ?? []).filter((duty): duty is MSDuty => duty != null);
  const shifts = (allDutyShifts ?? []).filter((shift): shift is DutyShift => shift != null);
  const dutyShiftCascaderData = getDutyShiftCascaderData(duties, shifts);

  return (
    <Form layout="horizontal" onFinish={handleFinish}>
      <InputNumberField
        fieldName="numOfDays"
        fieldLabel="Num of Days"
        initialValue={1}
        minValue={1}
      />
      <AutoCompleteField
        fieldName="stayAllowedBy"
        fieldLabel="Stay Allowed By"
        options={distinctStayAllowedBy ?? undefined}
      />
      <SelectField
        data={StayReasons}
        getDataValue={({ _id }) => _id}
        getDataText={({ name }) => name}
        fieldName="stayReason"
        fieldLabel="Stay Reason"
      />
      <CascaderField
        data={dutyShiftCascaderData}
        changeOnSelect={false}
        fieldName="dutyIdShiftId"
        fieldLabel="Duty Participation"
      />

      <FormButtonsSubmit
        text="Add Stay"
        isFieldsTouched
        loading={creating}
      />
    </Form>
  );
};

export default NewForm;
