import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { combineLatest, map, shareReplay, startWith, switchMap } from 'rxjs';

import { ClientForm } from '../../form/client-form.types';
import { ConsentDto, ConsentScope } from '../../models/consent.model';
import { ConsentScopeSectionComponent } from '../consent-scope-section/consent-scope-section.component';

type ConsentsByScope = Record<ConsentScope, ConsentDto[]>;

interface ClientConsentsViewModel {
  activeConsentsCount: number;
  requiredMissingCount: number;
  consentsByScope: ConsentsByScope;
}

@Component({
  selector: 'app-client-consents-step',
  imports: [AsyncPipe, ConsentScopeSectionComponent],
  templateUrl: './client-consents-step.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientConsentsStepComponent {
  readonly form = input.required<ClientForm>();
  readonly consents = input.required<ConsentDto[]>();

  readonly scopes: ConsentScope[] = ['LEGAL', 'MARKETING', 'TECH'];
  readonly consents$ = toObservable(this.consents);
  readonly consentValues$ = toObservable(this.form).pipe(
    switchMap((form) => form.valueChanges.pipe(startWith(form.getRawValue()))),
    map((value) => value.consents ?? {}),
  );

  readonly viewModel$ = combineLatest([this.consents$, this.consentValues$]).pipe(
    map(([consents, consentValues]): ClientConsentsViewModel => {
      const consentsByScope = groupConsentsByScope(consents);
      const requiredMissingCount = consents.filter(
        (consent) => consent.required && !consentValues[consent.id],
      ).length;

      return {
        activeConsentsCount: consents.length,
        requiredMissingCount,
        consentsByScope,
      };
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}

function groupConsentsByScope(consents: ConsentDto[]): ConsentsByScope {
  return consents.reduce<ConsentsByScope>(
    (groupedConsents, consent) => {
      groupedConsents[consent.scope].push(consent);
      return groupedConsents;
    },
    {
      LEGAL: [],
      MARKETING: [],
      TECH: [],
    },
  );
}
