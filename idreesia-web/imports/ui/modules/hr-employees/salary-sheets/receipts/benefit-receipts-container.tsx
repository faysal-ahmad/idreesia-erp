import React, { useRef } from 'react';
import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import ReactToPrint from 'react-to-print';
import { Button, Divider } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { type History } from 'history';

import {
  useBreadcrumbs,
  useQueryParams,
} from 'meteor/idreesia-common/hooks/common';
import type {
  BenefitReceiptSalariesByIdsQuery,
  BenefitReceiptSalariesByIdsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';
import { useBenefitTypes } from '../../benefits';
import BenefitReceipts from './benefit-receipts';

const BENEFIT_RECEIPT_SALARIES_BY_IDS: TypedDocumentNode<
  BenefitReceiptSalariesByIdsQuery,
  BenefitReceiptSalariesByIdsQueryVariables
> = gql`
  query benefitReceiptSalariesByIds($ids: String!) {
    salariesByIds(ids: $ids) {
      _id
      karkunId
      month
      jobId
      benefits {
        benefitTypeId
        amount
      }
      karkun {
        _id
        sharedData {
          name
          parentName
          cnicNumber
          contactNumber1
          imageUrl
        }
      }
      job {
        _id
        name
      }
    }
  }
`;

interface ContainerProps {
  history: History;
}

/** Receipts for a benefit paid separately (Rashan Madad, ...). */
const BenefitReceiptsContainer = ({ history }: ContainerProps) => {
  const { queryParams } = useQueryParams({
    history,
    location: history.location,
    paramNames: ['ids', 'benefitTypeId'],
  });
  const ids = queryParams.ids as string;
  const benefitTypeId = queryParams.benefitTypeId as string;
  const { nameOf, loading: benefitTypesLoading } = useBenefitTypes();
  const benefitName = nameOf(benefitTypeId);
  useBreadcrumbs(['HR - Employees', 'Salary Sheets', `${benefitName} Receipts`]);

  const { data, loading: salariesLoading } = useQuery(BENEFIT_RECEIPT_SALARIES_BY_IDS, {
    variables: { ids },
  });
  const benefitReceiptsRef = useRef<any>(null);
  if (salariesLoading || benefitTypesLoading) return null;

  const salariesByIds = (data?.salariesByIds ?? []).filter(row => row != null);

  return (
    <>
      <ReactToPrint
        content={() => benefitReceiptsRef.current}
        trigger={() => (
          <Button size="large" type="primary" icon={<PrinterOutlined />}>
            Print Receipts
          </Button>
        )}
      />
      &nbsp;
      <Button
        size="large"
        type="primary"
        onClick={() => {
          history.goBack();
        }}
      >
        Back
      </Button>
      <Divider />
      <BenefitReceipts
        ref={benefitReceiptsRef}
        salariesByIds={salariesByIds}
        benefitTypeId={benefitTypeId}
        benefitName={benefitName}
      />
    </>
  );
};

export default BenefitReceiptsContainer;
