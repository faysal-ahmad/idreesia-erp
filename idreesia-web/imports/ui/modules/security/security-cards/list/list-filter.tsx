import React, { useMemo, useState, type CSSProperties } from 'react';
import { Badge, Button, Flex, Form, Popover, Space, Spin, Tag } from 'antd';
import { FilterOutlined, SyncOutlined } from '@ant-design/icons';

import {
  useReferenceDutyShifts,
  useReferenceJobs,
  useReferenceMsDuties,
} from 'meteor/idreesia-common/hooks/reference-data';
import { message } from '/imports/ui/antd-feedback';
import {
  CascaderField,
  InputTextField,
  SelectField,
} from '/imports/ui/modules/helpers/fields';
import { getDutyShiftCascaderData } from '/imports/ui/modules/helpers/duty-shift-data';

import type { SecurityCardKind } from '../common';

interface LabelValue {
  label: string;
  value: string;
}

export interface PageParams {
  pageIndex?: number | string;
  pageSize?: number | string;
  name?: string | null;
  dutyId?: string | null;
  dutyShiftId?: string | null;
  jobId?: string | null;
  card?: string | null;
}

interface FilterFormValues {
  name?: string;
  dutyIdShiftId?: string[];
  jobId?: string;
  card?: string;
}

export interface SecurityCardsFilterProps {
  kind: SecurityCardKind;
  setPageParams(params: PageParams): void;
  refreshData?: () => Promise<unknown>;
  name?: string | null;
  dutyId?: string | null;
  dutyShiftId?: string | null;
  jobId?: string | null;
  card?: string | null;
}

type FilterChipKey = 'name' | 'duty' | 'jobId' | 'card';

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

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

export const CARD_FILTER_OPTIONS: LabelValue[] = [
  { label: 'Has a card', value: 'with' },
  { label: 'No card', value: 'without' },
];

const CARD_LABELS = Object.fromEntries(
  CARD_FILTER_OPTIONS.map(({ value, label }) => [value, label])
) as Record<string, string>;

const hasFilterValue = (value?: string | null) =>
  value != null && String(value).trim() !== '';

interface Named {
  _id?: string | null;
  name?: string | null;
  dutyId?: string | null;
}

const isNamed = <T extends Named>(
  row: T | null | undefined
): row is T & { _id: string; name: string } => row?._id != null && row.name != null;

// The duties, shifts and jobs the filter offers. Duties and shifts are for
// karkuns, jobs for employees.
const useFilterOptions = (kind: SecurityCardKind) => {
  const { referenceMsDuties, referenceMsDutiesLoading } = useReferenceMsDuties();
  const { referenceDutyShifts, referenceDutyShiftsLoading } = useReferenceDutyShifts();
  const { referenceJobs, referenceJobsLoading } = useReferenceJobs();
  return {
    duties: kind === 'karkun' ? (referenceMsDuties ?? []).filter(isNamed) : [],
    shifts: kind === 'karkun' ? (referenceDutyShifts ?? []).filter(isNamed) : [],
    jobs: kind === 'employee' ? (referenceJobs ?? []).filter(isNamed) : [],
    loading:
      referenceMsDutiesLoading || referenceDutyShiftsLoading || referenceJobsLoading,
  };
};

const getFilterChips = (
  { name, dutyId, dutyShiftId, jobId, card }: Omit<SecurityCardsFilterProps, 'kind' | 'setPageParams'>,
  labels: { duty?: string; job?: string } = {}
): FilterChip[] => {
  const chips: FilterChip[] = [];
  if (hasFilterValue(name)) {
    chips.push({ key: 'name', label: 'Name', value: String(name) });
  }
  if (hasFilterValue(dutyId) || hasFilterValue(dutyShiftId)) {
    chips.push({
      key: 'duty',
      label: 'Duty',
      value: labels.duty || [dutyId, dutyShiftId].filter(Boolean).join(' / '),
    });
  }
  if (hasFilterValue(jobId)) {
    chips.push({ key: 'jobId', label: 'Job', value: labels.job || String(jobId) });
  }
  if (hasFilterValue(card)) {
    chips.push({
      key: 'card',
      label: 'Card',
      value: CARD_LABELS[String(card)] || String(card),
    });
  }
  return chips;
};

export const SecurityCardsFilterChips = (props: SecurityCardsFilterProps) => {
  const { kind, setPageParams, dutyId, dutyShiftId, jobId } = props;
  const { duties, shifts, jobs } = useFilterOptions(kind);

  const labels = useMemo(() => {
    const dutyName = duties.find(duty => duty._id === dutyId)?.name;
    const shiftName = shifts.find(shift => shift._id === dutyShiftId)?.name;
    return {
      duty: [dutyName, shiftName].filter(Boolean).join(' / ') || undefined,
      job: jobs.find(job => job._id === jobId)?.name ?? undefined,
    };
  }, [duties, shifts, jobs, dutyId, dutyShiftId, jobId]);

  const chips = getFilterChips(props, labels);
  if (chips.length === 0) return null;

  const clearChip = (key: FilterChipKey) => {
    if (key === 'duty') {
      setPageParams({ pageIndex: 0, dutyId: '', dutyShiftId: '' });
    } else {
      setPageParams({ pageIndex: 0, [key]: '' });
    }
  };

  const clearAll = () => {
    setPageParams({
      pageIndex: 0,
      name: '',
      dutyId: '',
      dutyShiftId: '',
      jobId: '',
      card: '',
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

const ListFilter = (props: SecurityCardsFilterProps) => {
  const { kind, setPageParams, refreshData, name, dutyId, dutyShiftId, jobId, card } =
    props;
  const [form] = Form.useForm();
  const [open, setOpen] = useState(false);
  const { duties, shifts, jobs, loading } = useFilterOptions(kind);

  const activeFilterCount = getFilterChips(props).length;

  const syncFormValues = () => {
    form.setFieldsValue({
      name,
      dutyIdShiftId: [dutyId, dutyShiftId].filter(Boolean),
      jobId,
      card,
    });
  };

  const handleFinish = (values: FilterFormValues) => {
    setPageParams({
      pageIndex: 0,
      name: values.name,
      dutyId: values.dutyIdShiftId?.[0],
      dutyShiftId: values.dutyIdShiftId?.[1],
      jobId: values.jobId,
      card: values.card,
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
      {loading ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <Spin />
        </div>
      ) : (
        <Form
          form={form}
          layout="horizontal"
          style={{ width: '100%' }}
          onFinish={handleFinish}
        >
          <InputTextField
            fieldName="name"
            fieldLabel="Name"
            required={false}
            fieldLayout={formItemLayout}
            initialValue={name}
          />
          {kind === 'karkun' ? (
            <CascaderField
              data={getDutyShiftCascaderData(duties, shifts)}
              fieldName="dutyIdShiftId"
              fieldLabel="Duty/Shift"
              fieldLayout={formItemLayout}
              initialValue={[dutyId, dutyShiftId].filter(Boolean)}
              required={false}
            />
          ) : (
            <SelectField<Named & { _id: string }>
              fieldName="jobId"
              fieldLabel="Job"
              required={false}
              data={jobs}
              getDataValue={({ _id }) => _id}
              getDataText={({ name: jobName }) => jobName ?? ''}
              fieldLayout={formItemLayout}
              initialValue={jobId}
            />
          )}
          <SelectField<LabelValue>
            fieldName="card"
            fieldLabel="Card"
            required={false}
            data={CARD_FILTER_OPTIONS}
            getDataValue={({ value }) => value}
            getDataText={({ label }) => label}
            fieldLayout={formItemLayout}
            initialValue={card}
          />
          <Form.Item style={{ marginBottom: 0 }}>
            <Flex justify="flex-end">
              <Button type="primary" htmlType="submit">
                Search
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      )}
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
        <Button icon={<SyncOutlined />} onClick={handleRefresh} title="Reload Data" />
      ) : null}
    </Space>
  );
};

export default ListFilter;
