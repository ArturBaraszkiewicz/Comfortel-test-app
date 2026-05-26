import { ConsentDto } from '../models/consent.model';
import { CreateClientPayload } from '../models/create-client-payload.model';
import { ClientForm } from '../form/client-form.types';

export type ClientFormRawValue = ReturnType<ClientForm['getRawValue']>;

export function mapCreateClientPayload(
  formOrRawValue: ClientForm | ClientFormRawValue,
  consents: ConsentDto[],
): CreateClientPayload {
  const rawValue = isClientForm(formOrRawValue)
    ? formOrRawValue.getRawValue()
    : formOrRawValue;
  const { details } = rawValue;
  const activeConsents = consents.filter((consent) => consent.inUse);
  const selectedConsents = activeConsents
    .filter((consent) => rawValue.consents[consent.id])
    .map((consent) => consent.id);

  const commonPayload = {
    clientType: details.clientType,
    email: details.email,
    selectedConsents,
  };

  if (details.clientType === 'PERSON') {
    return {
      ...commonPayload,
      firstName: details.firstName,
      lastName: details.lastName,
    };
  }

  return {
    ...commonPayload,
    companyName: details.companyName,
    nip: details.nip,
  };
}

function isClientForm(
  formOrRawValue: ClientForm | ClientFormRawValue,
): formOrRawValue is ClientForm {
  return 'getRawValue' in formOrRawValue;
}
