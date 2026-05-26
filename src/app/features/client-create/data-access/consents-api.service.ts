import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import { ConsentDto } from '../models/consent.model';
import { CONSENTS_MOCK } from './consents.mock';

const CONSENTS_RESPONSE_DELAY_MS = 1500;

@Injectable({
  providedIn: 'root',
})
export class ConsentsApiService {
  getConsents(): Observable<ConsentDto[]> {
    return of(CONSENTS_MOCK).pipe(delay(CONSENTS_RESPONSE_DELAY_MS));
  }
}
