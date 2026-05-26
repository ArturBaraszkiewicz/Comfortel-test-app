import { FormControl, ValidatorFn, Validators } from '@angular/forms';

import { ClientType } from '../models/client-type.model';
import { ConsentDto } from '../models/consent.model';
import { ClientDetailsControls } from './client-form.types';

export type ClientDetailsControlName = keyof ClientDetailsControls;

export const CLIENT_NAME_MIN_LENGTH = 2;
export const NIP_PATTERN = /^\d{10}$/;

export const CLIENT_NAME_MIN_LENGTH_VALIDATOR = Validators.minLength(CLIENT_NAME_MIN_LENGTH);

export const NIP_PATTERN_VALIDATOR = Validators.pattern(NIP_PATTERN);

export const PERSON_REQUIRED_DETAIL_CONTROLS = [
  'firstName',
  'lastName',
  'email',
] as const satisfies readonly ClientDetailsControlName[];

export const COMPANY_REQUIRED_DETAIL_CONTROLS = [
  'companyName',
  'nip',
  'email',
] as const satisfies readonly ClientDetailsControlName[];

export const PERSON_ONLY_DETAIL_CONTROLS = [
  'firstName',
  'lastName',
] as const satisfies readonly ClientDetailsControlName[];

export const COMPANY_ONLY_DETAIL_CONTROLS = [
  'companyName',
  'nip',
] as const satisfies readonly ClientDetailsControlName[];

export function getRequiredDetailControls(
  clientType: ClientType,
): readonly ClientDetailsControlName[] {
  return clientType === 'PERSON'
    ? PERSON_REQUIRED_DETAIL_CONTROLS
    : COMPANY_REQUIRED_DETAIL_CONTROLS;
}

export function getInactiveDetailControls(
  clientType: ClientType,
): readonly ClientDetailsControlName[] {
  return clientType === 'PERSON' ? COMPANY_ONLY_DETAIL_CONTROLS : PERSON_ONLY_DETAIL_CONTROLS;
}

export function applyDetailValidators(
  controlName: ClientDetailsControlName,
  control: FormControl<unknown>,
): void {
  control.setValidators(getDetailValidators(controlName));
  control.updateValueAndValidity({ emitEvent: false });
}

export function clearStringControl(control: FormControl<string>): void {
  control.clearValidators();
  control.setValue('', { emitEvent: false });
  control.updateValueAndValidity({ emitEvent: false });
}

export function getConsentValidators(consent: ConsentDto): ValidatorFn[] {
  return consent.required ? [Validators.requiredTrue] : [];
}

function getDetailValidators(controlName: ClientDetailsControlName): ValidatorFn[] {
  switch (controlName) {
    case 'firstName':
    case 'lastName':
    case 'companyName':
      return [Validators.required, CLIENT_NAME_MIN_LENGTH_VALIDATOR];
    case 'nip':
      return [Validators.required, NIP_PATTERN_VALIDATOR];
    case 'email':
      return [Validators.required, Validators.email];
    case 'clientType':
      return [];
  }
}
