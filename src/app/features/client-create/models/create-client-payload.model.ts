import { ClientType } from './client-type.model';

export interface CreateClientPayload {
  clientType: ClientType;
  email: string;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  nip?: string;
  selectedConsents: string[];
}
