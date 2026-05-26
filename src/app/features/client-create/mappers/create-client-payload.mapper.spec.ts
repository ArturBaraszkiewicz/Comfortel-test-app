import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { ClientFormService } from '../form/client-form.service';
import { ConsentDto } from '../models/consent.model';
import { mapCreateClientPayload } from './create-client-payload.mapper';

describe('mapCreateClientPayload', () => {
  it('should map PERSON raw value', () => {
    expect(
      mapCreateClientPayload(
        {
          details: {
            clientType: 'PERSON',
            firstName: 'Jan',
            lastName: 'Kowalski',
            companyName: '',
            nip: '',
            email: 'jan@example.com',
          },
          consents: {
            legal: true,
            marketing: false,
          },
        },
        [
          createConsent({ id: 'legal', required: true, inUse: true }),
          createConsent({ id: 'marketing', required: false, inUse: true }),
        ],
      ),
    ).toEqual({
      clientType: 'PERSON',
      firstName: 'Jan',
      lastName: 'Kowalski',
      email: 'jan@example.com',
      selectedConsents: ['legal'],
    });
  });

  it('should map only active client type data and selected active consents', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ClientFormService);
    const form = service.createForm();
    const consents: ConsentDto[] = [
      createConsent({ id: 'legal', required: true, inUse: true }),
      createConsent({ id: 'marketing', required: false, inUse: true }),
      createConsent({ id: 'inactive', required: false, inUse: false }),
    ];

    service.setClientTypeValidators(form, 'COMPANY');
    service.buildConsentControls(form, consents);
    form.controls.details.patchValue({
      firstName: 'Jan',
      lastName: 'Kowalski',
      companyName: 'Comfortel',
      nip: '1234567890',
      email: 'firma@example.com',
    });
    form.controls.consents.controls['legal'].setValue(true);
    form.controls.consents.addControl('inactive', new FormControl(true, { nonNullable: true }));

    expect(mapCreateClientPayload(form, consents)).toEqual({
      clientType: 'COMPANY',
      companyName: 'Comfortel',
      nip: '1234567890',
      email: 'firma@example.com',
      selectedConsents: ['legal'],
    });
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
