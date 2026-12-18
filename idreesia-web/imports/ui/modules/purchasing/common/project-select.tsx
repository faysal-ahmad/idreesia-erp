import React from 'react';
import { useQuery } from '@apollo/client/react';
import { Select } from 'antd';

import { PURCHASING_PROJECT_OPTIONS } from '../projects/gql';

interface ProjectSelectProps {
  value?: string | null;
  onChange?: (projectId: string | undefined) => void;
  disabled?: boolean;
  /** Also offer closed projects (for filters, not for putting a requisition in). */
  includeClosed?: boolean;
  /** The project already chosen, so its name shows even when it is closed. */
  selected?: { _id?: string | null; name?: string | null } | null;
  placeholder?: string;
  style?: React.CSSProperties;
}

/** The project name for an id, from the same list the picker uses. */
export const useProjectName = (projectId: string | null | undefined) => {
  const { data } = useQuery(PURCHASING_PROJECT_OPTIONS, {
    variables: { includeClosed: true },
    skip: !projectId,
    fetchPolicy: 'cache-first',
  });
  return data?.purchasingProjectOptions?.find((p) => p?._id === projectId)?.name ?? null;
};

/** A searchable picker of purchasing projects. */
const ProjectSelect = ({
  value,
  onChange,
  disabled,
  includeClosed = false,
  selected,
  placeholder = 'No project',
  style,
}: ProjectSelectProps) => {
  const { data, loading } = useQuery(PURCHASING_PROJECT_OPTIONS, {
    variables: { includeClosed },
    fetchPolicy: 'cache-and-network',
  });

  const options = (data?.purchasingProjectOptions ?? [])
    .filter((p): p is NonNullable<typeof p> & { _id: string } => p?._id != null)
    .map((p) => ({
      value: p._id,
      label: p.status === 'closed' ? `${p.name} (closed)` : p.name ?? '',
    }));
  if (selected?._id && !options.some((o) => o.value === selected._id)) {
    options.unshift({ value: selected._id, label: selected.name ?? '' });
  }

  return (
    <Select
      showSearch
      allowClear
      optionFilterProp="label"
      value={value ?? undefined}
      options={options}
      loading={loading}
      disabled={disabled}
      placeholder={placeholder}
      style={{ minWidth: 240, ...style }}
      onChange={(next) => onChange?.(next)}
    />
  );
};

export default ProjectSelect;
