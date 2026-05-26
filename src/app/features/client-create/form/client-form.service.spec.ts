import { TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';

import { ClientFormService } from './client-form.service';
import { ConsentDto } from '../models/consent.model';
import { CLIENT_NAME_MIN_LENGTH_VALIDATOR, NIP_PATTERN_VALIDATOR } from './client-form.validators';

describe('ClientFormService', () => {
  let service: ClientFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClientFormService);
  });

  it('should create a default PERSON form with empty consents', () => {
    const form = service.createForm();

    expect(form.controls.details.controls.clientType.value).toBe('PERSON');
    expect(Object.keys(form.controls.consents.controls)).toEqual([]);
    expect(form.controls.details.controls.firstName.hasValidator(Validators.required)).toBe(true);
    expect(
      form.controls.details.controls.firstName.hasValidator(CLIENT_NAME_MIN_LENGTH_VALIDATOR),
    ).toBe(true);
    expect(form.controls.details.controls.email.hasValidator(Validators.email)).toBe(true);
    expect(form.controls.details.controls.companyName.hasValidator(Validators.required)).toBe(
      false,
    );
    expect(form.controls.details.controls.nip.hasValidator(Validators.required)).toBe(false);
    expect(form.controls.details.controls.firstName.valid).toBe(false);
  });

  it('should require firstName, lastName and email for PERSON', () => {
    const form = service.createForm();

    form.controls.details.patchValue({
      companyName: '',
      nip: '',
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
    });

    expect(form.controls.details.valid).toBe(true);
  });

  it('should validate minimum person field lengths and email format', () => {
    const form = service.createForm();

    form.controls.details.patchValue({
      firstName: 'J',
      lastName: 'K',
      email: 'invalid-email',
    });

    expect(form.controls.details.valid).toBe(false);
    expect(form.controls.details.controls.firstName.errors?.['minlength']).toBeTruthy();
    expect(form.controls.details.controls.lastName.errors?.['minlength']).toBeTruthy();
    expect(form.controls.details.controls.email.errors?.['email']).toBe(true);
  });

  it('should require companyName, nip and email for COMPANY and clear person fields', () => {
    const form = service.createForm();

    form.controls.details.patchValue({
      firstName: 'Jan',
      lastName: 'Kowalski',
    });

    service.setClientTypeValidators(form, 'COMPANY');

    expect(form.controls.details.controls.firstName.value).toBe('');
    expect(form.controls.details.controls.lastName.value).toBe('');
    expect(form.controls.details.controls.firstName.hasValidator(Validators.required)).toBe(false);
    expect(form.controls.details.controls.lastName.hasValidator(Validators.required)).toBe(false);
    expect(form.controls.details.controls.companyName.hasValidator(Validators.required)).toBe(true);
    expect(form.controls.details.controls.nip.hasValidator(Validators.required)).toBe(true);
    expect(form.controls.details.controls.nip.hasValidator(NIP_PATTERN_VALIDATOR)).toBe(true);
    expect(
      form.controls.details.controls.companyName.hasValidator(CLIENT_NAME_MIN_LENGTH_VALIDATOR),
    ).toBe(true);

    form.controls.details.patchValue({
      companyName: 'Comfortel',
      nip: '1234567890',
      email: 'firma@example.com',
    });

    expect(form.controls.details.valid).toBe(true);
  });

  it('should validate company name length and require NIP for COMPANY', () => {
    const form = service.createForm();

    service.setClientTypeValidators(form, 'COMPANY');
    form.controls.details.patchValue({
      companyName: 'C',
      nip: '',
      email: 'firma@example.com',
    });

    expect(form.controls.details.valid).toBe(false);
    expect(form.controls.details.controls.companyName.errors?.['minlength']).toBeTruthy();
    expect(form.controls.details.controls.nip.errors?.['required']).toBe(true);

    form.controls.details.patchValue({
      companyName: 'Comfortel',
      nip: 'dowolny-nip',
    });

    expect(form.controls.details.valid).toBe(false);
    expect(form.controls.details.controls.nip.errors?.['pattern']).toBeTruthy();

    form.controls.details.controls.nip.setValue('1234567890');

    expect(form.controls.details.valid).toBe(true);
  });

  it('should build required consent controls only for inUse consents', () => {
    const form = service.createForm();
    const consents: ConsentDto[] = [
      createConsent({ id: 'legal', required: true, inUse: true }),
      createConsent({ id: 'marketing', required: false, inUse: true }),
      createConsent({ id: 'stale', required: true, inUse: false }),
    ];

    form.controls.consents.addControl('legacy', createConsentControl());

    service.buildConsentControls(form, consents);

    expect(Object.keys(form.controls.consents.controls)).toEqual(['legal', 'marketing']);
    expect(form.controls.consents.controls['legal'].valid).toBe(false);
    expect(form.controls.consents.controls['marketing'].valid).toBe(true);

    form.controls.consents.controls['legal'].setValue(true);

    expect(form.controls.consents.controls['legal'].valid).toBe(true);
  });
});

function createConsent(overrides: Partial<ConsentDto>): ConsentDto {
  return {
    id: 'consent',
    code: 'CONSENT',
    title: 'Consent',
    scope: 'LEGAL',
    required: false,
    inUse: true,
    ...overrides,
  };
}

function createConsentControl() {
  return new FormControl(false, { nonNullable: true });
}
