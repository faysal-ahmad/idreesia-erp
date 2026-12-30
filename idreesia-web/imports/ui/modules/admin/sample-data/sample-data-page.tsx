import React, { type ReactNode } from 'react';
import { useQuery } from '@apollo/client/react';
import { Alert, Collapse, Spin } from 'antd';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import { ADMIN_SAMPLE_DATA_STATUS } from './gql';

interface Props {
  moduleName: string;
  /** What the module's sample data is for, and the order to run it in. */
  intro: ReactNode;
  base: (allowed: boolean) => ReactNode;
  transactional: (allowed: boolean) => ReactNode;
}

/**
 * Admin → Sample Data → a module: base data (made once) and transactional
 * data (made for a date range, as often as needed). Super-admins only, and
 * never in production: the server refuses, and the page says so.
 */
const SampleDataPage = ({ moduleName, intro, base, transactional }: Props) => {
  useBreadcrumbs(['Admin', 'Sample Data', moduleName]);
  const { data, loading } = useQuery(ADMIN_SAMPLE_DATA_STATUS);
  const status = data?.adminSampleDataStatus;
  const allowed = !!status?.allowed;

  if (loading) {
    return (
      <div className="sample-data-spin">
        <Spin />
      </div>
    );
  }

  return (
    <div className="sample-data">
      {!allowed && (
        <Alert
          type="warning"
          showIcon
          className="sample-data-alert"
          message="Sample data cannot be added in the production environment."
        />
      )}
      <div className="sample-data-intro">
        {intro}
        {status?.environment && (
          <span className="sample-data-environment"> Environment: {status.environment}.</span>
        )}
      </div>
      <Collapse
        className="visitor-form-sections"
        defaultActiveKey={['base', 'transactional']}
        items={[
          { key: 'base', label: 'Base data', forceRender: true, children: base(allowed) },
          { key: 'transactional', label: 'Transactional data', forceRender: true, children: transactional(allowed) },
        ]}
      />
    </div>
  );
};

export default SampleDataPage;
