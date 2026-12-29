export type {
  IClient,
  IProject,
  IProjectManager,
  IClientWithProject,
  IClientListItem,
  ICreateClientInput,
  IClientListFilters,
  IClientCardDetails,
  IUpdateClientCardInput,
  IClientInviteInfo,
} from './types';
export { validateCreateClient, validateUpdateClientCard } from './validation';
export { getProjectStatusLabel } from './helpers/getProjectStatusLabel';

import type {
  IClientListFilters,
  IClientListItem,
  IClientWithProject,
  ICreateClientInput,
  IClientCardDetails,
  IUpdateClientCardInput,
  IClientInviteInfo,
} from './types';

export interface IClientRepository {
  list(filters: IClientListFilters, managerId: number): Promise<IClientListItem[]>;
  isManager(userId: number, scope: { projectId?: number; clientId?: number }): Promise<boolean>;
  getById(id: number): Promise<IClientWithProject | null>;
  getCabinetByUserId(userId: number): Promise<IClientCardDetails | null>;
  getCardDetails(id: number): Promise<IClientCardDetails | null>;
  updateCard(clientId: number, projectId: number, input: IUpdateClientCardInput): Promise<void>;
  create(input: ICreateClientInput, managerId: number): Promise<IClientWithProject>;
  generateInviteToken(clientId: number, token: string): Promise<void>;
  getByInviteToken(token: string): Promise<IClientInviteInfo | null>;
  getClientIdByUserId(userId: number): Promise<number | null>;
  acceptInvite(token: string, userId: number): Promise<boolean>;
  disconnectLinkedUser(clientId: number): Promise<boolean>;
  getClientProjectId(userId: number): Promise<number | null>;
}
