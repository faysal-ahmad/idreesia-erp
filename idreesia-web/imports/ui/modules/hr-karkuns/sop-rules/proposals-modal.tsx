import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { Alert, Checkbox, Empty, Modal, Tag, Typography } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import type { ExtractHrKarkunSopRulesMutation } from 'meteor/idreesia-common/types/client-operations';
import type { HrKarkunSopRuleInput } from 'meteor/idreesia-common/types/graphql';

import { CREATE_HR_KARKUN_SOP_RULES, SOP_REFETCH_QUERIES } from './gql';
import { describeRuleCheck } from './sop-tags';
import { useNameLookups } from './use-name-lookups';

type Proposal = NonNullable<
  NonNullable<NonNullable<ExtractHrKarkunSopRulesMutation['extractHrKarkunSopRules']>['proposals']>[number]
>;

interface Props {
  documentId: string;
  /** Null while closed. */
  proposals: Proposal[] | null;
  onClose(): void;
}

const toInput = (proposal: Proposal): HrKarkunSopRuleInput => {
  const params = proposal.params;
  return {
    title: proposal.title ?? '',
    clause: proposal.clause ?? null,
    description: proposal.description ?? null,
    kind: proposal.kind ?? '',
    checkType: proposal.checkType ?? null,
    params: params
      ? {
          dutyIds: params.dutyIds ?? null,
          documentId: params.documentId ?? null,
          courseId: params.courseId ?? null,
          months: params.months ?? null,
          days: params.days ?? null,
          severity: params.severity ?? null,
        }
      : null,
    collection: proposal.collection ?? null,
    pipeline: proposal.pipeline ?? null,
  };
};

/** The rules the AI proposed from an SOP: the user picks which to add as drafts. */
const ProposalsModal = ({ documentId, proposals, onClose }: Props) => {
  const { names } = useNameLookups();
  const [selected, setSelected] = useState<number[]>([]);
  const [createRules, { loading }] = useMutation(CREATE_HR_KARKUN_SOP_RULES, {
    refetchQueries: SOP_REFETCH_QUERIES,
  });

  useEffect(() => {
    // Every rule that can be added starts ticked.
    setSelected((proposals ?? []).map((item, index) => (item.error ? -1 : index)).filter(index => index >= 0));
  }, [proposals]);

  const handleAdd = async () => {
    const rules = selected.map(index => toInput((proposals ?? [])[index]));
    try {
      await createRules({ variables: { documentId, rules, fromAi: true } });
      message.success(`${rules.length} ${rules.length === 1 ? 'rule' : 'rules'} added as drafts`, 3);
      onClose();
    } catch (error) {
      message.error((error as Error).message, 6);
    }
  };

  const toggle = (index: number, checked: boolean) =>
    setSelected(current => (checked ? [...current, index] : current.filter(item => item !== index)));

  return (
    <Modal
      title="Rules Proposed by AI"
      open={!!proposals}
      width={820}
      okText="Add as Drafts"
      okButtonProps={{ disabled: !selected.length }}
      confirmLoading={loading}
      onOk={handleAdd}
      onCancel={onClose}
    >
      {proposals?.length ? (
        <>
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 12 }}
            message="Check each rule against the SOP. They are added as drafts, and are only checked once approved."
          />
          <ul className="karkun-sop-rule-proposals">
            {proposals.map((proposal, index) => (
              <li key={`${proposal.title}-${index}`}>
                <Checkbox
                  checked={selected.includes(index)}
                  disabled={!!proposal.error}
                  onChange={event => toggle(index, event.target.checked)}
                />
                <div className="karkun-sop-rule-proposal-body">
                  <div className="karkun-sop-rule-proposal-title">
                    <Typography.Text strong>{proposal.title}</Typography.Text>
                    {proposal.testCount !== null && proposal.testCount !== undefined ? (
                      <Tag color={proposal.testCount ? 'orange' : 'green'}>
                        Finds {proposal.testCount} today
                      </Tag>
                    ) : null}
                  </div>
                  <div className="karkun-sop-rule-proposal-check">{describeRuleCheck(proposal, names)}</div>
                  {proposal.description ? <div>{proposal.description}</div> : null}
                  {proposal.clause ? (
                    <blockquote className="karkun-sop-rule-clause">{proposal.clause}</blockquote>
                  ) : null}
                  {proposal.error ? (
                    <Typography.Text type="danger">Can't be added: {proposal.error}</Typography.Text>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Empty description="The AI found nothing in this SOP that the ERP can check from its data." />
      )}
    </Modal>
  );
};

export default ProposalsModal;
