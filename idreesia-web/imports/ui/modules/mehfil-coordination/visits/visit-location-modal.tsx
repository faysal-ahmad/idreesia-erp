import React, { useEffect, useMemo } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { useMutation } from '@apollo/client/react';
import { DatePicker, Form, Input, Modal, TimePicker } from 'antd';

import { message } from '/imports/ui/antd-feedback';
import { CITY_MEHFIL_TYPES, LocationPickerField } from '/imports/ui/modules/helpers/controls';

import {
  ADD_VISIT_LOCATION,
  UPDATE_VISIT_LOCATION,
  VISIT_REFETCH_QUERIES,
  visitLocationKarkunSource,
} from './gql';
import {
  API_DATE_FORMAT,
  API_TIME_FORMAT,
  personLabel,
  timeToDayjs,
  VISIT_DATE_FORMAT,
  type Visit,
  type VisitLocation,
} from './visit-display';
import VisitPeopleInput, { type VisitPersonValue } from './visit-people-input';

interface FormValues {
  locationId: string;
  visitDate: Dayjs;
  visitTime?: Dayjs | null;
  people?: VisitPersonValue[];
  othersMet?: string;
  remarks?: string;
}

interface Props {
  open: boolean;
  visit: Visit;
  /** Empty to add a location. */
  visitLocation?: VisitLocation | null;
  onClose(): void;
}

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

/** Adds a city or mehfil to a visit, or changes when it is visited and who is met. */
const VisitLocationModal = ({ open, visit, visitLocation, onClose }: Props) => {
  const [form] = Form.useForm<FormValues>();
  const options = { refetchQueries: VISIT_REFETCH_QUERIES, awaitRefetchQueries: true };
  const [addLocation, { loading: adding }] = useMutation(ADD_VISIT_LOCATION, options);
  const [updateLocation, { loading: updating }] = useMutation(UPDATE_VISIT_LOCATION, options);
  // After the visit is completed only the people and remarks can change.
  const planLocked = visit.status !== 'planned';
  const locationId = Form.useWatch('locationId', form);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (visitLocation) {
      form.setFieldsValue({
        locationId: visitLocation.locationId,
        visitDate: dayjs(visitLocation.visitDate),
        visitTime: timeToDayjs(visitLocation.visitTime),
        people: visitLocation.people.map(({ personId, person }) => ({
          _id: personId,
          name: personLabel(person),
        })),
        othersMet: visitLocation.othersMet ?? undefined,
        remarks: visitLocation.remarks ?? undefined,
      });
    } else {
      // Continue from the last location added.
      const last = visit.locations[visit.locations.length - 1];
      form.setFieldsValue({ visitDate: dayjs(last?.visitDate ?? visit.startDate) });
    }
    // Filled in when it opens; a refetch must not undo what was typed.
  }, [open, form]);

  const tabs = useMemo(
    () =>
      locationId
        ? [
            {
              key: `location-${locationId}`,
              label: 'From this location',
              source: visitLocationKarkunSource(locationId),
            },
          ]
        : undefined,
    [locationId]
  );

  const handleSave = async () => {
    let formValues: FormValues;
    try {
      formValues = await form.validateFields();
    } catch {
      return;
    }
    const values = {
      locationId: formValues.locationId,
      visitDate: formValues.visitDate.format(API_DATE_FORMAT),
      visitTime: formValues.visitTime?.format(API_TIME_FORMAT) ?? null,
      personIds: (formValues.people ?? []).map(person => person._id),
      othersMet: formValues.othersMet || null,
      remarks: formValues.remarks || null,
    };
    try {
      if (visitLocation) {
        await updateLocation({
          variables: { _id: visitLocation._id, version: visitLocation.version, values },
        });
        message.success('Location saved', 2);
      } else {
        await addLocation({ variables: { visitId: visit._id, values } });
        message.success('Location added', 2);
      }
      onClose();
    } catch (error) {
      message.error((error as Error).message, 5);
    }
  };

  return (
    <Modal
      title={visitLocation ? 'Edit Location' : 'Add Location'}
      open={open}
      width={680}
      okText="Save"
      confirmLoading={adding || updating}
      onOk={handleSave}
      onCancel={onClose}
      forceRender
    >
      <Form name="visitLocation" form={form} layout="horizontal" style={{ width: '100%' }}>
        <LocationPickerField
          fieldName="locationId"
          fieldLabel="City / Mehfil"
          types={CITY_MEHFIL_TYPES}
          fieldLayout={formItemLayout}
          required
          requiredMessage="Please select a city or a mehfil."
          disabled={planLocked}
        />
        <Form.Item
          name="visitDate"
          label="Date"
          rules={[{ required: true, message: 'Please choose the date.' }]}
          {...formItemLayout}
        >
          <DatePicker
            format={VISIT_DATE_FORMAT}
            disabled={planLocked}
            style={{ width: '100%' }}
            disabledDate={date => {
              const day = date.format(API_DATE_FORMAT);
              return day < visit.startDate || day > visit.endDate;
            }}
          />
        </Form.Item>
        <Form.Item name="visitTime" label="Time" {...formItemLayout}>
          <TimePicker
            format="h:mm A"
            use12Hours
            minuteStep={5}
            disabled={planLocked}
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item name="people" label="People to Meet" {...formItemLayout}>
          <VisitPeopleInput addLabel="Add People" drawerTitle="Add People to Meet" tabs={tabs} />
        </Form.Item>
        <Form.Item
          name="othersMet"
          label="Others Met"
          extra="People who are not registered as karkuns."
          {...formItemLayout}
        >
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="remarks" label="Remarks" {...formItemLayout}>
          <Input.TextArea rows={2} placeholder="What to discuss or prepare" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default VisitLocationModal;
