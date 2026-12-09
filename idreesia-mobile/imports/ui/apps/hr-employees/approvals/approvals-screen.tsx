import React, { useState } from 'react';
import { List, Tabs, Tag } from 'antd-mobile';
import { CloseOutline } from 'antd-mobile-icons';
import { ModulePaths } from 'meteor/idreesia-common/constants';

import { PagedList } from '../../../components';
import { usePagedQuery } from '../../../hooks';
import { Page } from '../../../layout';
import { useHistory } from '../../../router';
import { useQueryParams } from '../../purchasing/components/use-query-params';
import {
  documentCategoryLabel,
  formatDate,
  formatDateRange,
  formatDays,
  formatMoney,
  formatPayrollMonth,
  loanTypeLabel,
} from '../format';
import {
  MOBILE_HR_PAGED_BONUS_RUNS,
  MOBILE_HR_PAGED_LEAVE_REQUESTS,
  MOBILE_HR_PAGED_LOANS,
  MOBILE_HR_PAGED_PENDING_DOCUMENT_REVISIONS,
  MOBILE_HR_PAGED_WRITE_OFFS,
} from '../gql';
import { HrApprovalTabs, HrEmployeesPaths } from '../paths';
import { useHrAccess } from '../use-hr-access';

const toVariables = <T extends object>(filter: T, paging: { pageIndex: string; pageSize: string }) => ({
  ...filter,
  ...paging,
});

/** "Name · Job" for a person on an HR record. */
const personLine = (person?: {
  sharedData?: { name?: string | null } | null;
  employeeData?: { job?: { name?: string | null } | null } | null;
} | null) => [person?.sharedData?.name, person?.employeeData?.job?.name].filter(Boolean).join(' · ');

const LeaveApprovals = () => {
  const history = useHistory();
  const paged = usePagedQuery(MOBILE_HR_PAGED_LEAVE_REQUESTS, {
    filter: { statuses: ['submitted'] },
    toVariables,
    getPage: data => data.pagedLeaveRequests,
    getKey: request => request._id,
  });

  return (
    <PagedList
      emptyDescription="Leave requests waiting for approval appear here."
      emptyTitle="Nothing to approve"
      getKey={request => request._id ?? ''}
      itemsLabel="leave requests waiting"
      paged={paged}
      renderItem={request => (
        <List.Item
          arrowIcon
          description={[
            request.leaveType?.name,
            formatDateRange(request.fromDate, request.toDate),
            formatDays(request.days),
          ]
            .filter(Boolean)
            .join(' · ')}
          onClick={() => request._id && history.push(HrEmployeesPaths.leaveApproval(request._id))}
        >
          {personLine(request.person)}
        </List.Item>
      )}
    />
  );
};

const LoanApprovals = () => {
  const history = useHistory();
  const paged = usePagedQuery(MOBILE_HR_PAGED_LOANS, {
    filter: { statuses: ['requested'] },
    toVariables,
    getPage: data => data.pagedHrLoans,
    getKey: loan => loan._id,
  });

  return (
    <PagedList
      emptyDescription="Loans and salary advances waiting for approval appear here."
      emptyTitle="Nothing to approve"
      getKey={loan => loan._id ?? ''}
      itemsLabel="loans waiting"
      paged={paged}
      renderItem={loan => (
        <List.Item
          arrowIcon
          description={[loanTypeLabel(loan.loanType), formatMoney(loan.amount), formatDate(loan.createdAt)]
            .filter(Boolean)
            .join(' · ')}
          onClick={() => loan._id && history.push(HrEmployeesPaths.loanApproval(loan._id))}
        >
          {personLine(loan.person)}
        </List.Item>
      )}
    />
  );
};

const WriteOffApprovals = () => {
  const history = useHistory();
  const paged = usePagedQuery(MOBILE_HR_PAGED_WRITE_OFFS, {
    filter: { statuses: ['requested'] },
    toVariables,
    getPage: data => data.pagedHrLoanWriteOffs,
    getKey: writeOff => writeOff._id,
  });

  return (
    <PagedList
      emptyDescription="Loan write-offs waiting for approval appear here."
      emptyTitle="Nothing to approve"
      getKey={writeOff => writeOff._id ?? ''}
      itemsLabel="write-offs waiting"
      paged={paged}
      renderItem={writeOff => (
        <List.Item
          arrowIcon
          description={[
            loanTypeLabel(writeOff.loan?.loanType),
            formatMoney(writeOff.amount),
            formatDate(writeOff.createdAt),
          ]
            .filter(Boolean)
            .join(' · ')}
          onClick={() => writeOff._id && history.push(HrEmployeesPaths.writeOffApproval(writeOff._id))}
        >
          {personLine(writeOff.person)}
        </List.Item>
      )}
    />
  );
};

const BonusApprovals = () => {
  const history = useHistory();
  const paged = usePagedQuery(MOBILE_HR_PAGED_BONUS_RUNS, {
    filter: { statuses: ['submitted'] },
    toVariables,
    getPage: data => data.pagedBonusRuns,
    getKey: run => run._id,
  });

  return (
    <PagedList
      emptyDescription="Bonus runs submitted for approval appear here."
      emptyTitle="Nothing to approve"
      getKey={run => run._id ?? ''}
      itemsLabel="bonus runs waiting"
      paged={paged}
      renderItem={run => (
        <List.Item
          arrowIcon
          description={[formatPayrollMonth(run.month), `${run.employees ?? 0} employees`, formatMoney(run.total)]
            .filter(Boolean)
            .join(' · ')}
          onClick={() => run._id && history.push(HrEmployeesPaths.bonusApproval(run._id))}
        >
          {run.name}
        </List.Item>
      )}
    />
  );
};

const DocumentApprovals = ({ initialCategory }: { initialCategory?: string }) => {
  const history = useHistory();
  const [category, setCategory] = useState(initialCategory);
  const paged = usePagedQuery(MOBILE_HR_PAGED_PENDING_DOCUMENT_REVISIONS, {
    filter: { category },
    toVariables,
    getPage: data => data.pagedPendingHrDocumentRevisions,
    getKey: revision => revision._id,
  });

  return (
    <>
      {category && (
        <div className="list-toolbar">
          <div className="purchasing-chips">
            <Tag color="primary" fill="outline" round onClick={() => setCategory(undefined)}>
              {documentCategoryLabel(category)} <CloseOutline />
            </Tag>
          </div>
        </div>
      )}
      <PagedList
        emptyDescription="Document revisions submitted for approval appear here."
        emptyTitle="Nothing to approve"
        getKey={revision => revision._id ?? ''}
        itemsLabel="revisions waiting"
        paged={paged}
        renderItem={revision => (
          <List.Item
            arrowIcon
            description={[
              revision.document?.documentNo,
              documentCategoryLabel(revision.document?.category),
              `Revision ${revision.revisionNo ?? ''}`,
              formatDate(revision.submittedAt),
            ]
              .filter(Boolean)
              .join(' · ')}
            onClick={() => revision._id && history.push(HrEmployeesPaths.documentApproval(revision._id))}
          >
            {revision.document?.title}
          </List.Item>
        )}
      />
    </>
  );
};

/** HR - Employees → Approvals: what is waiting for this user's decision, one tab per kind. */
export const ApprovalsScreen = () => {
  const params = useQueryParams();
  const access = useHrAccess();

  const tabs = [
    ...(access.canApproveLeaves ? [{ key: HrApprovalTabs.leave, title: 'Leave', content: <LeaveApprovals /> }] : []),
    ...(access.canApproveLoans ? [{ key: HrApprovalTabs.loans, title: 'Loans', content: <LoanApprovals /> }] : []),
    ...(access.canApproveWriteOffs
      ? [{ key: HrApprovalTabs.writeOffs, title: 'Write-offs', content: <WriteOffApprovals /> }]
      : []),
    ...(access.canApproveBonuses
      ? [{ key: HrApprovalTabs.bonuses, title: 'Bonuses', content: <BonusApprovals /> }]
      : []),
    ...(access.canApproveDocuments
      ? [
          {
            key: HrApprovalTabs.documents,
            title: 'Documents',
            content: <DocumentApprovals initialCategory={params.get('category') ?? undefined} />,
          },
        ]
      : []),
  ];
  const requested = params.get('tab');
  const [active, setActive] = useState(
    tabs.some(tab => tab.key === requested) ? requested : (tabs[0]?.key ?? HrApprovalTabs.leave)
  );

  return (
    <Page backTo={ModulePaths.hrEmployees} title="Approvals">
      <Tabs activeKey={active ?? undefined} onChange={setActive}>
        {tabs.map(tab => (
          <Tabs.Tab key={tab.key} title={tab.title}>
            {tab.content}
          </Tabs.Tab>
        ))}
      </Tabs>
    </Page>
  );
};
