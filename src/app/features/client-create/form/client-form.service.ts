import { Injectable } from '@angular/core';
import { NonNullableFormBuilder, FormControl } from '@angular/forms';

import { ClientType } from '../models/client-type.model';
import { ConsentDto } from '../models/consent.model';
import {
  ClientDetailsControlName,
  applyDetailValidators,
  clearStringControl,
  getConsentValidators,
  getInactiveDetailControls,
  getRequiredDetailControls,
} from './client-form.validators';
import { ClientForm } from './client-form.types';

@Injectable({ providedIn: 'root' })
export class ClientFormService {
  constructor(private readonly formBuilder: NonNullableFormBuilder) {}

  createForm(): ClientForm {
    const form = this.formBuilder.group({
      details: this.formBuilder.group({
        clientType: this.formBuilder.control<ClientType>('PERSON'),
        firstName: this.formBuilder.control(''),
        lastName: this.formBuilder.control(''),
        companyName: this.formBuilder.control(''),
        nip: this.formBuilder.control(''),
        email: this.formBuilder.control(''),
      }),
      consents: this.formBuilder.record<boolean>({}),
    });

    this.setClientTypeValidators(form, 'PERSON');

    return form;
  }

  setClientTypeValidators(form: ClientForm, clientType: ClientType): void {
    const details = form.controls.details.controls;

    details.clientType.setValue(clientType, { emitEvent: false });

    const detailControlNames: ClientDetailsControlName[] = [
      'firstName',
      'lastName',
      'companyName',
      'nip',
      'email',
    ];

    for (const controlName of detailControlNames) {
      details[controlName].clearValidators();
    }

    for (const controlName of getRequiredDetailControls(clientType)) {
      applyDetailValidators(
        controlName,
        details[controlName] as FormControl<unknown>,
      );
    }

    for (const controlName of getInactiveDetailControls(clientType)) {
      clearStringControl(details[controlName]);
    }

    for (const controlName of detailControlNames) {
      details[controlName].updateValueAndValidity({ emitEvent: false });
    }

    form.controls.details.updateValueAndValidity({ emitEvent: false });
  }

  buildConsentControls(form: ClientForm, consents: ConsentDto[]): void {
    const activeConsents = consents.filter((consent) => consent.inUse);
    const activeConsentIds = new Set(
      activeConsents.map((consent) => consent.id),
    );
    const consentControls = form.controls.consents;

    for (const controlName of Object.keys(consentControls.controls)) {
      if (!activeConsentIds.has(controlName)) {
        consentControls.removeControl(controlName);
      }
    }

    for (const consent of activeConsents) {
      const existingControl = consentControls.controls[consent.id];
      const validators = getConsentValidators(consent);

      if (existingControl) {
        existingControl.setValidators(validators);
        existingControl.updateValueAndValidity({ emitEvent: false });
        continue;
      }

      consentControls.addControl(
        consent.id,
        new FormControl(false, {
          nonNullable: true,
          validators,
        }),
      );
    }

    consentControls.updateValueAndValidity({ emitEvent: false });
  }

  markDetailsStepTouched(form: ClientForm): void {
    form.controls.details.markAllAsTouched();
  }

  markConsentsStepTouched(form: ClientForm): void {
    form.controls.consents.markAllAsTouched();
  }
}
