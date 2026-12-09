import React, { useMemo, useState, type CSSProperties } from 'react';
import {
  Badge,
  Button,
  Flex,
  Form,
  Popover,
  Space,
  Tag,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';
import { FilterOutlined, SyncOutlined } from '@ant-design/icons';

import {
  InputCnicField,
  InputTextField,
  SelectField,
} from '/imports/ui/modules/helpers/fields';
import {
  CITY_MEHFIL_TYPES,
  LocationPickerField,
  useReferenceLocations,
} from '/imports/ui/modules/helpers/controls';


interface LabelValue {
  label: string;
  value: string;
}

export interface PageParams {
  pageIndex?: number | string;
  pageSize?: number | string;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  bloodGroup?: string | null;
  locationId?: string | null;
}

interface FilterFormValues {
  name?: string;
  cnicNumber?: string;
  phoneNumber?: string;
  bloodGroup?: string;
  locationId?: string;
}

export interface KarkunsListFilterProps {
  setPageParams(params: PageParams): void;
  refreshData?: () => Promise<unknown>;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  bloodGroup?: string | null;
  locationId?: string | null;
}

type FilterChipKey =
  | 'name'
  | 'cnicNumber'
  | 'phoneNumber'
  | 'bloodGroup'
  | 'locationId';

interface FilterChip {
  key: FilterChipKey;
  label: string;
  value: string;
}

const FilterPanelStyle: CSSProperties = {
  width: 640,
  paddingTop: 4,
  overflow: 'visible',
};

const FilterFormStyle: CSSProperties = {
  width: '100%',
};

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const BLOOD_GROUP_OPTIONS: LabelValue[] = [
  { label: 'A-', value: 'A-' },
  { label: 'A+', value: 'Aplus' },
  { label: 'B-', value: 'B-' },
  { label: 'B+', value: 'Bplus' },
  { label: 'AB-', value: 'AB-' },
  { label: 'AB+', value: 'ABplus' },
  { label: 'O-', value: 'O-' },
  { label: 'O+', value: 'Oplus' },
];

const BLOOD_GROUP_LABELS = Object.fromEntries(
  BLOOD_GROUP_OPTIONS.map(({ value, label }) => [value, label])
) as Record<string, string>;

const hasFilterValue = (value?: string | null) =>
  value != null && String(value).trim() !== '';

export const getKarkunsFilterChips = ({
  name,
  cnicNumber,
  phoneNumber,
  bloodGroup,
  locationId,
  locationLabel,
}: Pick<
  KarkunsListFilterProps,
  'name' | 'cnicNumber' | 'phoneNumber' | 'bloodGroup' | 'locationId'
> & {
  locationLabel?: string;
}): FilterChip[] => {
  const chips: FilterChip[] = [];

  if (hasFilterValue(name)) {
    chips.push({ key: 'name', label: 'Name', value: String(name) });
  }
  if (hasFilterValue(cnicNumber)) {
    chips.push({
      key: 'cnicNumber',
      label: 'CNIC',
      value: String(cnicNumber),
    });
  }
  if (hasFilterValue(phoneNumber)) {
    chips.push({
      key: 'phoneNumber',
      label: 'Phone',
      value: String(phoneNumber),
    });
  }
  if (hasFilterValue(bloodGroup)) {
    chips.push({
      key: 'bloodGroup',
      label: 'Blood Group',
      value: BLOOD_GROUP_LABELS[String(bloodGroup)] || String(bloodGroup),
    });
  }
  if (hasFilterValue(locationId)) {
    chips.push({
      key: 'locationId',
      label: 'City/Mehfil',
      value: locationLabel || String(locationId),
    });
  }

  return chips;
};

export const KarkunsFilterChips = ({
  setPageParams,
  name,
  cnicNumber,
  phoneNumber,
  bloodGroup,
  locationId,
}: KarkunsListFilterProps) => {
  const { locations } = useReferenceLocations(CITY_MEHFIL_TYPES);

  const locationLabel = useMemo(() => {
    if (!hasFilterValue(locationId)) return undefined;
    return locations.find(location => location._id === locationId)?.name ?? undefined;
  }, [locations, locationId]);

  const chips = useMemo(
    () =>
      getKarkunsFilterChips({
        name,
        cnicNumber,
        phoneNumber,
        bloodGroup,
        locationId,
        locationLabel,
      }),
    [name, cnicNumber, phoneNumber, bloodGroup, locationId, locationLabel]
  );

  if (chips.length === 0) return null;

  const clearChip = (key: FilterChipKey) => {
    setPageParams({
      pageIndex: 0,
      [key]: '',
    });
  };

  const clearAll = () => {
    setPageParams({
      pageIndex: 0,
      name: '',
      cnicNumber: '',
      phoneNumber: '',
      bloodGroup: '',
      locationId: '',
    });
  };

  return (
    <Flex
      wrap="wrap"
      gap={8}
      align="center"
      justify="flex-end"
      className="list-filter-chips"
    >
      {chips.map(chip => (
        <Tag
          key={chip.key}
          closable
          onClose={event => {
            event.preventDefault();
            clearChip(chip.key);
          }}
        >
          <span>
            {chip.label}: {chip.value}
          </span>
        </Tag>
      ))}
      <Button type="link" size="small" onClick={clearAll}>
        Clear all
      </Button>
    </Flex>
  );
};

const ListFilter = ({
  setPageParams,
  refreshData,
  name,
  cnicNumber = '',
  phoneNumber,
  bloodGroup,
  locationId,
}: KarkunsListFilterProps) => {
  const [form] = Form.useForm();
  const [open, setOpen] = useState(false);

  const activeFilterCount = getKarkunsFilterChips({
    name,
    cnicNumber,
    phoneNumber,
    bloodGroup,
    locationId,
  }).length;

  const syncFormValues = () => {
    form.setFieldsValue({
      name,
      cnicNumber,
      phoneNumber,
      bloodGroup,
      locationId: locationId || undefined,
    });
  };

  const handleFinish = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      name: values.name,
      cnicNumber: values.cnicNumber,
      phoneNumber: values.phoneNumber,
      bloodGroup: values.bloodGroup,
      locationId: values.locationId,
    });
    setOpen(false);
  };

  const handleRefresh = () => {
    if (!refreshData) return;
    refreshData().then(() => {
      message.success('Data Reloaded', 2);
    });
  };

  const filterForm = (
    <div className="list-filter-panel" style={FilterPanelStyle}>
      <Form
        form={form}
        layout="horizontal"
        style={FilterFormStyle}
        onFinish={handleFinish}
      >
        <InputTextField
          fieldName="name"
          fieldLabel="Name"
          required={false}
          fieldLayout={formItemLayout}
          initialValue={name}
        />
        <InputCnicField
          fieldName="cnicNumber"
          fieldLabel="CNIC Number"
          required={false}
          requiredMessage="Please input a valid CNIC number."
          fieldLayout={formItemLayout}
          initialValue={cnicNumber}
        />
        <InputTextField
          fieldName="phoneNumber"
          fieldLabel="Phone Number"
          required={false}
          fieldLayout={formItemLayout}
          initialValue={phoneNumber}
        />
        <SelectField<LabelValue>
          fieldName="bloodGroup"
          fieldLabel="Blood Group"
          required={false}
          data={BLOOD_GROUP_OPTIONS}
          getDataValue={({ value }) => value}
          getDataText={({ label }) => label}
          fieldLayout={formItemLayout}
          initialValue={bloodGroup}
        />
        <LocationPickerField
          types={CITY_MEHFIL_TYPES}
          fieldName="locationId"
          fieldLabel="City/Mehfil"
          fieldLayout={formItemLayout}
          initialValue={locationId || undefined}
          placeholder="Any city or mehfil"
          allowClear
        />
        <Form.Item style={{ marginBottom: 0 }}>
          <Flex justify="flex-end">
            <Button type="primary" htmlType="submit">
              Search
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </div>
  );

  return (
    <Space size={8}>
      <Popover
        trigger="click"
        placement="bottomRight"
        open={open}
        onOpenChange={nextOpen => {
          if (nextOpen) syncFormValues();
          setOpen(nextOpen);
        }}
        content={filterForm}
      >
        <Badge count={activeFilterCount} size="small" offset={[-2, 2]}>
          <Button icon={<FilterOutlined />}>Filter</Button>
        </Badge>
      </Popover>
      {refreshData ? (
        <Button
          icon={<SyncOutlined />}
          onClick={handleRefresh}
          title="Reload Data"
        />
      ) : null}
    </Space>
  );
};

export default ListFilter;
