import { FormControl, FormGroup, FormRecord } from '@angular/forms';

import { ClientType } from '../models/client-type.model';

export interface ClientDetailsControls {
  clientType: FormControl<ClientType>;
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  companyName: FormControl<string>;
  nip: FormControl<string>;
  email: FormControl<string>;
}

export type ClientDetailsForm = FormGroup<ClientDetailsControls>;

export type ConsentControls = FormRecord<FormControl<boolean>>;

export interface ClientFormControls {
  details: ClientDetailsForm;
  consents: ConsentControls;
}

export type ClientForm = FormGroup<ClientFormControls>;
