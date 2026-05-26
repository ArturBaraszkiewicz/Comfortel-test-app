import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { map, shareReplay, tap } from 'rxjs';

import { ThemeService } from '../../core/theme.service';
import { ConsentsApiService } from './data-access/consents-api.service';
import { ClientFormService } from './form/client-form.service';
import { mapCreateClientPayload } from './mappers/create-client-payload.mapper';
import { ConsentDto } from './models/consent.model';
import { CreateClientPayload } from './models/create-client-payload.model';
import { ClientConsentsStepComponent } from './ui/client-consents-step/client-consents-step.component';
import { ClientDetailsStepComponent } from './ui/client-details-step/client-details-step.component';
import { PayloadPreviewComponent } from './ui/payload-preview/payload-preview.component';

type ClientCreateStep = 1 | 2;

@Component({
  selector: 'app-client-create-page',
  imports: [
    AsyncPipe,
    ButtonModule,
    CardModule,
    ClientConsentsStepComponent,
    ClientDetailsStepComponent,
    PayloadPreviewComponent,
    ProgressSpinnerModule,
    ReactiveFormsModule,
  ],
  templateUrl: './client-create.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientCreatePage {
  private readonly clientFormService = inject(ClientFormService);
  private readonly consentsApi = inject(ConsentsApiService);
  private readonly destroyRef = inject(DestroyRef);
  readonly themeService = inject(ThemeService);

  readonly form = this.clientFormService.createForm();
  readonly currentStep = signal<ClientCreateStep>(1);
  readonly payload = signal<CreateClientPayload | null>(null);

  readonly activeConsents$ = this.consentsApi.getConsents().pipe(
    map((consents) => consents.filter((consent) => consent.inUse)),
    tap((consents) => {
      this.clientFormService.buildConsentControls(this.form, consents);
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  constructor() {
    this.form.controls.details.controls.clientType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((clientType) => {
        this.clientFormService.setClientTypeValidators(this.form, clientType);
        this.payload.set(null);
      });
  }

  showDetailsStep(): void {
    this.currentStep.set(1);
  }

  showConsentsStep(): void {
    this.clientFormService.markDetailsStepTouched(this.form);

    if (this.form.controls.details.invalid) {
      return;
    }

    this.currentStep.set(2);
    this.payload.set(null);
  }

  save(activeConsents: ConsentDto[]): void {
    this.clientFormService.markDetailsStepTouched(this.form);
    this.clientFormService.markConsentsStepTouched(this.form);

    if (this.form.controls.details.invalid) {
      this.currentStep.set(1);
      return;
    }

    if (this.form.controls.consents.invalid) {
      this.currentStep.set(2);
      return;
    }

    const payload = mapCreateClientPayload(this.form, activeConsents);

    console.log('Create client payload', payload);
    this.payload.set(payload);
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }
}
