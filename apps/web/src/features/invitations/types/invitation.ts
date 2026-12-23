export interface Invitation {
  readonly code: string;
  readonly maxUses: number;
  readonly useCount: number;
}

export interface InvitationRepository {
  readonly canInvite: () => Promise<boolean>;
  readonly create: () => Promise<void>;
  readonly list: () => Promise<readonly Invitation[]>;
  readonly remove: (code: string) => Promise<void>;
}
