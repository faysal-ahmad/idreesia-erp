import React, { useState } from 'react';
import { Button, Checkbox, Flex } from 'antd';
import { DeleteOutlined, UserAddOutlined } from '@ant-design/icons';

import {
  PersonPickerDrawer,
  type PersonPickerTab,
} from '/imports/ui/modules/helpers/controls';

import { visitKarkunSource } from './gql';

export interface VisitPersonValue {
  _id: string;
  name?: string | null;
  isLead?: boolean;
}

interface Props {
  value?: VisitPersonValue[];
  onChange?(people: VisitPersonValue[]): void;
  addLabel: string;
  drawerTitle: string;
  /** Lists shown before all karkuns, e.g. the location's own. */
  tabs?: PersonPickerTab[];
  /** Shows a checkbox to mark who leads the visit. */
  withLead?: boolean;
  disabled?: boolean;
}

/** A form input holding a list of karkuns. */
const VisitPeopleInput = ({
  value = [],
  onChange,
  addLabel,
  drawerTitle,
  tabs,
  withLead,
  disabled,
}: Props) => {
  const [picking, setPicking] = useState(false);

  return (
    <>
      {value.map(person => (
        <Flex key={person._id} align="center" justify="space-between" gap={12}>
          <span>{person.name || 'Unknown person'}</span>
          <Flex align="center">
            {withLead ? (
              <Checkbox
                checked={!!person.isLead}
                disabled={disabled}
                onChange={event =>
                  onChange?.(
                    value.map(item =>
                      item._id === person._id ? { ...item, isLead: event.target.checked } : item
                    )
                  )
                }
              >
                Lead
              </Checkbox>
            ) : null}
            <Button
              type="text"
              icon={<DeleteOutlined />}
              title="Remove"
              disabled={disabled}
              onClick={() => onChange?.(value.filter(item => item._id !== person._id))}
            />
          </Flex>
        </Flex>
      ))}
      <Button icon={<UserAddOutlined />} disabled={disabled} onClick={() => setPicking(true)}>
        {addLabel}
      </Button>
      <PersonPickerDrawer
        mode="multi"
        title={drawerTitle}
        open={picking}
        source={visitKarkunSource}
        tabs={tabs}
        sourceLabel="All karkuns"
        selectedIds={value.map(person => person._id)}
        selectedLabel="Added"
        onPick={person => onChange?.([...value, { _id: person._id, name: person.name }])}
        onClose={() => setPicking(false)}
      />
    </>
  );
};

export default VisitPeopleInput;
