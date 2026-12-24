import {
  getChatGroupFilesSize,
  listAllChatGroups,
  type ChatGroupSummary,
} from 'meteor/idreesia-common/server/chat';
import {
  Committees,
  OrgLocations,
} from 'meteor/idreesia-common/server/collections/admin';
import {
  DiscussionsWorkspaces,
  type DiscussionsWorkspaceDocument,
} from 'meteor/idreesia-common/server/collections/discussions';

/**
 * How a chat group relates to this ERP. The chat server is shared by more
 * than one ERP (production and staging), and each only knows its own groups.
 */
export const ChatGroupStatus = {
  /** A committee here has Discussions on and uses this group. */
  ACTIVE: 'ACTIVE',
  /** The group belongs to a workspace here whose Discussions is turned off. */
  DISCUSSIONS_OFF: 'DISCUSSIONS_OFF',
  /** No workspace here uses the group: another ERP's, or left behind. */
  NOT_IN_ENVIRONMENT: 'NOT_IN_ENVIRONMENT',
  /** A workspace here points at a group the chat server no longer has. */
  MISSING_IN_CHAT: 'MISSING_IN_CHAT',
} as const;

export type ChatGroupStatusValue =
  (typeof ChatGroupStatus)[keyof typeof ChatGroupStatus];

export interface ChatGroupUsage {
  chatGroupId: string;
  name: string;
  status: ChatGroupStatusValue;
  archived: boolean;
  committeeId: string | null;
  committeeName: string | null;
  locationName: string | null;
  memberCount: number | null;
  createdAt: string | null;
  /** Total size of the group's files; null when this ERP's chat account can't read them. */
  fileBytes: number | null;
}

// Each group's file size takes one or more chat calls; this many groups at a time.
const FILES_SIZE_CONCURRENCY = 5;

const mapWithConcurrency = async <T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> => {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await fn(items[index]);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  );
  return results;
};

// Groups of the other ERP (or made by hand) are usually not readable by this
// ERP's chat account; their file size is left out rather than failing the page.
const readFilesSize = async (roomId: string): Promise<number | null> => {
  try {
    return await getChatGroupFilesSize(roomId);
  } catch {
    return null;
  }
};

const toIso = (value: unknown): string | null => {
  if (!value) return null;
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

interface CommitteeInfo {
  _id: string;
  name: string;
  locationId?: string;
  discussionsWorkspaceId?: string;
}

/**
 * Every private group on the chat server, matched to the committee in this
 * ERP that uses it, with how much data it holds. Also lists workspaces here
 * whose group is gone from the chat server. Changes nothing.
 */
export const getChatGroupsUsage = async (): Promise<ChatGroupUsage[]> => {
  const groups = await listAllChatGroups();

  const workspaces = (await DiscussionsWorkspaces.find(
    {},
    { fields: { name: 1, chatGroupId: 1, metadata: 1, deletedAt: 1 } }
  ).fetchAsync()) as DiscussionsWorkspaceDocument[];
  const workspaceByGroupId = new Map(
    workspaces.map(workspace => [workspace.chatGroupId, workspace])
  );

  const committees = (await Committees.find(
    {},
    { fields: { name: 1, locationId: 1, discussionsWorkspaceId: 1 } }
  ).fetchAsync()) as unknown as CommitteeInfo[];
  const committeeById = new Map(
    committees.map(committee => [committee._id, committee])
  );
  const committeeByWorkspaceId = new Map(
    committees
      .filter(committee => committee.discussionsWorkspaceId)
      .map(committee => [committee.discussionsWorkspaceId as string, committee])
  );

  const locationIds = [
    ...new Set(
      committees.map(committee => committee.locationId).filter(Boolean)
    ),
  ] as string[];
  const locations = (await OrgLocations.find(
    { _id: { $in: locationIds } },
    { fields: { name: 1 } }
  ).fetchAsync()) as Array<{ _id: string; name: string }>;
  const locationNameById = new Map(
    locations.map(location => [location._id, location.name])
  );

  // The committee that turned Discussions on keeps the workspace id; the
  // workspace also remembers its committee, which covers a committee that
  // has since moved on to another workspace.
  const committeeOf = (workspace: DiscussionsWorkspaceDocument) =>
    committeeByWorkspaceId.get(workspace._id) ??
    committeeById.get(workspace.metadata?.committeeId as string) ??
    null;

  const committeeFields = (workspace?: DiscussionsWorkspaceDocument) => {
    const committee = workspace ? committeeOf(workspace) : null;
    return {
      committeeId: committee?._id ?? null,
      committeeName: committee?.name ?? null,
      locationName: committee?.locationId
        ? locationNameById.get(committee.locationId) ?? null
        : null,
    };
  };

  const statusOf = (
    group: ChatGroupSummary,
    workspace?: DiscussionsWorkspaceDocument
  ): ChatGroupStatusValue => {
    if (!workspace) return ChatGroupStatus.NOT_IN_ENVIRONMENT;
    if (workspace.deletedAt || group.archived) {
      return ChatGroupStatus.DISCUSSIONS_OFF;
    }
    return ChatGroupStatus.ACTIVE;
  };

  const filesSizes = await mapWithConcurrency(
    groups,
    FILES_SIZE_CONCURRENCY,
    group => readFilesSize(group._id)
  );

  const rows: ChatGroupUsage[] = groups.map((group, index) => {
    const workspace = workspaceByGroupId.get(group._id);
    return {
      chatGroupId: group._id,
      name: group.fname || group.name || group._id,
      status: statusOf(group, workspace),
      archived: !!group.archived,
      ...committeeFields(workspace),
      memberCount: group.usersCount ?? null,
      createdAt: toIso(group.ts),
      fileBytes: filesSizes[index],
    };
  });

  const groupIds = new Set(groups.map(group => group._id));
  workspaces
    .filter(workspace => !groupIds.has(workspace.chatGroupId))
    .forEach(workspace => {
      rows.push({
        chatGroupId: workspace.chatGroupId,
        name: workspace.name,
        status: ChatGroupStatus.MISSING_IN_CHAT,
        archived: false,
        ...committeeFields(workspace),
        memberCount: null,
        createdAt: null,
        fileBytes: null,
      });
    });

  return rows;
};
