import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientFormService } from '../../form/client-form.service';
import { ClientForm } from '../../form/client-form.types';
import { ClientDetailsStepComponent } from './client-details-step.component';

describe('ClientDetailsStepComponent', () => {
  let fixture: ComponentFixture<ClientDetailsStepComponent>;
  let form: ClientForm;
  let clientFormService: ClientFormService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientDetailsStepComponent],
    }).compileComponents();

    clientFormService = TestBed.inject(ClientFormService);
    form = clientFormService.createForm();
    fixture = TestBed.createComponent(ClientDetailsStepComponent);
    fixture.componentRef.setInput('form', form);
    fixture.detectChanges();
  });

  it('should render person fields by default', () => {
    expect(fixture.nativeElement.textContent).toContain('Imię');
    expect(fixture.nativeElement.textContent).toContain('Nazwisko');
    expect(fixture.nativeElement.textContent).toContain('Email');
  });

  it('should render company fields for COMPANY client type', () => {
    clientFormService.setClientTypeValidators(form, 'COMPANY');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nazwa firmy');
    expect(fixture.nativeElement.textContent).toContain('NIP');
  });

  it('should render validation messages for touched invalid fields', () => {
    form.controls.details.controls.firstName.markAsTouched();
    form.controls.details.controls.lastName.markAsTouched();
    form.controls.details.controls.email.markAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Imię jest wymagane.');
    expect(fixture.nativeElement.textContent).toContain('Nazwisko jest wymagane.');
    expect(fixture.nativeElement.textContent).toContain('Email jest wymagany.');
  });

  it('should render validation messages for length and email errors', () => {
    form.controls.details.controls.firstName.setValue('J');
    form.controls.details.controls.email.setValue('invalid-email');
    form.controls.details.controls.firstName.markAsTouched();
    form.controls.details.controls.email.markAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Imię musi mieć co najmniej 2 znaki.');
    expect(fixture.nativeElement.textContent).toContain('Podaj poprawny adres email.');
  });

  it('should render validation message for invalid NIP pattern', () => {
    clientFormService.setClientTypeValidators(form, 'COMPANY');
    form.controls.details.controls.nip.setValue('abc');
    form.controls.details.controls.nip.markAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('NIP musi składać się z 10 cyfr.');
  });
});
