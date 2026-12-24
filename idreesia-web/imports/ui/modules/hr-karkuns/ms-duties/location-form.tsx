import React, { useState } from 'react';
import { EnvironmentOutlined } from '@ant-design/icons';
import { Button, Form, Input, Select, Space, Tooltip, type FormInstance } from 'antd';

import { ATTENDANCE_GEOFENCE_METERS } from 'meteor/idreesia-common/constants/duties-attendance';
import LocationPinModal from '/imports/ui/modules/admin/org-locations/location-pin-modal';

export interface LocationFormValues {
  name: string;
  latitude?: number | null;
  longitude?: number | null;
  /** 0 for no geofence. */
  attendanceGeofenceMeters?: number;
}

interface LocationFormProps {
  form: FormInstance<LocationFormValues>;
}

const formItemLayout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

const GEOFENCE_OPTIONS = [
  { value: 0, label: 'None' },
  ...ATTENDANCE_GEOFENCE_METERS.map(meters => ({
    value: meters,
    label: `${meters} meters`,
  })),
];

const LocationForm = ({ form }: LocationFormProps) => {
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const latitude = Form.useWatch('latitude', form);
  const longitude = Form.useWatch('longitude', form);
  const hasPin = latitude != null && longitude != null;

  // Takes the location chosen in the modal into the form; Save stores it.
  const handlePinOk = (lat: number | null, lng: number | null) => {
    form.setFieldsValue({
      latitude: lat,
      longitude: lng,
      // Geofencing checks against the location, so it goes off with it.
      ...(lat == null || lng == null ? { attendanceGeofenceMeters: 0 } : {}),
    });
  };

  return (
    <Form
      form={form}
      layout="horizontal"
      style={{ width: '100%', maxWidth: '100%' }}
      preserve={false}
      initialValues={{ attendanceGeofenceMeters: 0 }}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[
          {
            required: true,
            message: 'Please input a name for the duty location.',
          },
        ]}
        {...formItemLayout}
      >
        <Input />
      </Form.Item>
      {/* Set from the modal, not typed in. */}
      <Form.Item name="latitude" hidden>
        <Input />
      </Form.Item>
      <Form.Item name="longitude" hidden>
        <Input />
      </Form.Item>
      <Form.Item label="Coordinates" {...formItemLayout}>
        <Space.Compact style={{ width: '100%' }}>
          <Input
            readOnly
            value={hasPin ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : ''}
          />
          <Tooltip title="Set location">
            <Button
              icon={<EnvironmentOutlined />}
              onClick={() => setIsPinModalOpen(true)}
            />
          </Tooltip>
        </Space.Compact>
      </Form.Item>
      <Form.Item
        name="attendanceGeofenceMeters"
        label="Attendance Geofencing"
        {...formItemLayout}
      >
        <Select options={GEOFENCE_OPTIONS} disabled={!hasPin} />
      </Form.Item>
      <LocationPinModal
        open={isPinModalOpen}
        latitude={latitude}
        longitude={longitude}
        onOk={handlePinOk}
        onClose={() => setIsPinModalOpen(false)}
      />
    </Form>
  );
};

export default LocationForm;
