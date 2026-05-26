import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

import { ClientDetailsControlName } from '../../form/client-form.validators';
import { ClientForm } from '../../form/client-form.types';
import { ClientType } from '../../models/client-type.model';

interface ClientTypeOption {
  label: string;
  value: ClientType;
}

@Component({
  selector: 'app-client-details-step',
  imports: [InputTextModule, ReactiveFormsModule, SelectModule],
  templateUrl: './client-details-step.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientDetailsStepComponent {
  readonly form = input.required<ClientForm>();

  readonly clientTypeOptions: ClientTypeOption[] = [
    { label: 'Osoba fizyczna', value: 'PERSON' },
    { label: 'Firma', value: 'COMPANY' },
  ];

  isInvalid(controlName: ClientDetailsControlName): boolean {
    const control = this.form().controls.details.controls[controlName];

    return control.invalid && (control.dirty || control.touched);
  }

  validationMessage(controlName: ClientDetailsControlName): string | null {
    if (!this.isInvalid(controlName)) {
      return null;
    }

    const errors = this.form().controls.details.controls[controlName].errors;

    if (!errors) {
      return null;
    }

    if (errors['required']) {
      return this.requiredMessage(controlName);
    }

    if (errors['minlength']) {
      return this.minLengthMessage(controlName);
    }

    if (errors['email']) {
      return 'Podaj poprawny adres email.';
    }

    if (errors['pattern']) {
      return this.patternMessage(controlName);
    }

    return null;
  }

  private requiredMessage(controlName: ClientDetailsControlName): string {
    switch (controlName) {
      case 'firstName':
        return 'Imię jest wymagane.';
      case 'lastName':
        return 'Nazwisko jest wymagane.';
      case 'companyName':
        return 'Nazwa firmy jest wymagana.';
      case 'nip':
        return 'NIP jest wymagany.';
      case 'email':
        return 'Email jest wymagany.';
      case 'clientType':
        return 'Typ klienta jest wymagany.';
    }
  }

  private minLengthMessage(controlName: ClientDetailsControlName): string {
    switch (controlName) {
      case 'firstName':
        return 'Imię musi mieć co najmniej 2 znaki.';
      case 'lastName':
        return 'Nazwisko musi mieć co najmniej 2 znaki.';
      case 'companyName':
        return 'Nazwa firmy musi mieć co najmniej 2 znaki.';
      case 'nip':
      case 'email':
      case 'clientType':
        return 'Wartość jest za krótka.';
    }
  }

  private patternMessage(controlName: ClientDetailsControlName): string {
    switch (controlName) {
      case 'nip':
        return 'NIP musi składać się z 10 cyfr.';
      case 'firstName':
      case 'lastName':
      case 'companyName':
      case 'email':
      case 'clientType':
        return 'Wartość ma niepoprawny format.';
    }
  }
}
