import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  HrAiSettingsQuery,
  HrAiSettingsQueryVariables,
  HrAiUsageSummaryQuery,
  HrAiUsageSummaryQueryVariables,
  HrAiUsageUserNamesQuery,
  HrAiUsageUserNamesQueryVariables,
  UpdateHrAiSettingsMutation,
  UpdateHrAiSettingsMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const HR_AI_MODULE_SETTINGS_FRAGMENT = gql`
  fragment HrAiModuleSettingsFields on HrAiModuleSettingsType {
    assistantModel
    draftingModel
    sopRulesModel
    maxToolCallsPerTurn
    queryTimeoutMs
    queryRowLimit
    maxConcurrentQueries
    assistantMaxTokens
    draftingMaxTokens
    sopRulesMaxTokens
  }
  fragment AiAssistantModuleSettingsFields on AiAssistantModuleSettingsType {
    assistantModel
    maxToolCallsPerTurn
    queryTimeoutMs
    queryRowLimit
    maxConcurrentQueries
    assistantMaxTokens
  }
`;

export const HR_AI_SETTINGS: TypedDocumentNode<HrAiSettingsQuery, HrAiSettingsQueryVariables> = gql`
  query hrAiSettings {
    hrAiSettings {
      models {
        id
        name
        inputPricePerMillion
        outputPricePerMillion
      }
      monthlyBudgetUsd
      userMonthlyBudgetUsd
      budgetWarningPercent
      employees {
        ...HrAiModuleSettingsFields
      }
      karkuns {
        ...HrAiModuleSettingsFields
      }
      correspondence {
        ...AiAssistantModuleSettingsFields
      }
      security {
        ...AiAssistantModuleSettingsFields
      }
      updatedAt
      updatedBy
    }
  }
  ${HR_AI_MODULE_SETTINGS_FRAGMENT}
`;

export const UPDATE_HR_AI_SETTINGS: TypedDocumentNode<
  UpdateHrAiSettingsMutation,
  UpdateHrAiSettingsMutationVariables
> = gql`
  mutation updateHrAiSettings($values: HrAiSettingsInput!) {
    updateHrAiSettings(values: $values) {
      models {
        id
        name
        inputPricePerMillion
        outputPricePerMillion
      }
      monthlyBudgetUsd
      userMonthlyBudgetUsd
      budgetWarningPercent
      employees {
        ...HrAiModuleSettingsFields
      }
      karkuns {
        ...HrAiModuleSettingsFields
      }
      correspondence {
        ...AiAssistantModuleSettingsFields
      }
      security {
        ...AiAssistantModuleSettingsFields
      }
      updatedAt
      updatedBy
    }
  }
  ${HR_AI_MODULE_SETTINGS_FRAGMENT}
`;

export const HR_AI_USAGE_SUMMARY: TypedDocumentNode<
  HrAiUsageSummaryQuery,
  HrAiUsageSummaryQueryVariables
> = gql`
  query hrAiUsageSummary($month: String!) {
    hrAiUsageSummary(month: $month) {
      month
      totalCostUsd
      totalRequests
      byUser {
        key
        requests
        inputTokens
        outputTokens
        costUsd
      }
      byFeature {
        key
        requests
        inputTokens
        outputTokens
        costUsd
      }
    }
  }
`;

export const HR_AI_USAGE_USER_NAMES: TypedDocumentNode<
  HrAiUsageUserNamesQuery,
  HrAiUsageUserNamesQueryVariables
> = gql`
  query hrAiUsageUserNames($ids: [String]) {
    userNames(ids: $ids)
  }
`;
