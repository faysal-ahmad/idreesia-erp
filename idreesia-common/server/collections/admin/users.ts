import type { Mongo } from 'meteor/mongo';

type LooseRecord = Record<string, any>;

export interface AppUser extends LooseRecord {
  _id: string;
  username?: string;
  emails?: Array<{ address?: string; verified?: boolean }>;
  profile?: { name?: string };
  personId?: string;
  locked?: boolean;
  lastLoggedInAt?: Date;
  lastActiveAt?: Date;
  permissions?: string[];
  groups?: string[];
  chatUserId?: string;
  isSuperAdmin?: boolean;
  /** A non-human account (an integration); it can never log in. */
  isServiceAccount?: boolean;
  /**
   * The environment the mobile app switches this user to after login
   * (constants/app-environment.ts). Not set: production.
   */
  appEnvironment?: string;
}

interface UsersCollection extends Mongo.Collection<AppUser> {
  aggregate<TResult = AppUser>(
    pipelines: LooseRecord[],
    options?: unknown
  ): Promise<TResult[]>;
}

const Users = (Meteor as unknown as { users: UsersCollection }).users;

Users.aggregate = <TResult = AppUser>(
  pipelines: LooseRecord[],
  options?: unknown
) => {
  const rawCollection = Users.rawCollection();
  return rawCollection.aggregate<TResult>(pipelines, options).toArray();
};

export default Users;
