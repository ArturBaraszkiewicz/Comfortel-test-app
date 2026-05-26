import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';

import { ConsentControls } from '../../form/client-form.types';
import { ConsentDto, ConsentScope } from '../../models/consent.model';

const SCOPE_LABELS: Record<ConsentScope, string> = {
  LEGAL: 'Formalne',
  MARKETING: 'Marketing',
  TECH: 'Techniczne',
};

@Component({
  selector: 'app-consent-scope-section',
  imports: [CheckboxModule, ReactiveFormsModule, TagModule],
  templateUrl: './consent-scope-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsentScopeSectionComponent {
  readonly scope = input.required<ConsentScope>();
  readonly consents = input.required<ConsentDto[]>();
  readonly form = input.required<ConsentControls>();

  scopeLabel(): string {
    return SCOPE_LABELS[this.scope()];
  }

  consentControl(consentId: string): FormControl<boolean> {
    const control = this.form().controls[consentId];

    if (!control) {
      throw new Error(`Missing consent control: ${consentId}`);
    }

    return control;
  }

  isInvalid(consentId: string): boolean {
    const control = this.form().controls[consentId];

    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
