import type { ProjectStatusValue } from 'meteor/idreesia-common/constants/purchasing';
import { PurchasingProjects } from 'meteor/idreesia-common/server/collections/purchasing';
import {
  createProject,
  deleteProject,
  listProjectOptions,
  listProjects,
  parseDateInput,
  projectDashboard,
  projectSummary,
  setProjectStatus,
  setRequisitionProject,
  updateProject,
} from 'meteor/idreesia-common/server/business-logic/purchasing';

type Loader = { load(id: string): Promise<unknown> };
interface ResolverContext {
  user: { _id: string };
  loaders: { purchasing: { vendors: Loader } };
}

interface ProjectArgs {
  name: string;
  description?: string;
  budget?: number;
  startDate?: string;
  endDate?: string;
}

const toValues = ({ startDate, endDate, ...rest }: ProjectArgs) => ({
  ...rest,
  startDate: parseDateInput(startDate) ?? null,
  endDate: parseDateInput(endDate) ?? null,
});

export default {
  PurchasingProject: {
    summary: async (project: { _id: string }) => projectSummary(project._id),
  },

  PurchasingProjectVendorSpending: {
    vendor: async (row: { vendorId: string }, _args: unknown, { loaders }: ResolverContext) =>
      loaders.purchasing.vendors.load(row.vendorId),
  },

  Query: {
    purchasingProjectById: async (_obj: unknown, { _id }: { _id: string }) =>
      PurchasingProjects.findOneAsync({ _id: { $eq: _id } }),

    pagedPurchasingProjects: async (
      _obj: unknown,
      args: { search?: string; status?: ProjectStatusValue; pageIndex?: number; pageSize?: number }
    ) => listProjects(args),

    purchasingProjectOptions: async (_obj: unknown, { includeClosed }: { includeClosed?: boolean }) =>
      listProjectOptions({ includeClosed: !!includeClosed }),

    purchasingProjectDashboard: async (_obj: unknown, { _id }: { _id: string }) =>
      projectDashboard(_id),
  },

  Mutation: {
    createPurchasingProject: async (_obj: unknown, args: ProjectArgs, { user }: ResolverContext) =>
      createProject(toValues(args), user),

    updatePurchasingProject: async (
      _obj: unknown,
      { _id, version, ...rest }: ProjectArgs & { _id: string; version: number },
      { user }: ResolverContext
    ) => updateProject(_id, version, toValues(rest), user),

    setPurchasingProjectStatus: async (
      _obj: unknown,
      { _id, status }: { _id: string; status: ProjectStatusValue },
      { user }: ResolverContext
    ) => setProjectStatus(_id, status, user),

    deletePurchasingProject: async (_obj: unknown, { _id }: { _id: string }, { user }: ResolverContext) => {
      await deleteProject(_id, user);
      return true;
    },

    setPurchasingRequisitionProject: async (
      _obj: unknown,
      { _id, projectId }: { _id: string; projectId?: string | null },
      { user }: ResolverContext
    ) => setRequisitionProject(_id, projectId ?? null, user),
  },
};
